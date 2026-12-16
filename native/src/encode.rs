//! Owner: export. The export encoder: VideoToolbox H.264 or HEVC with frame reordering on, fed from the export
//! window's GPU surface. Electron paints the hidden export window offscreen into an IOSurface of this process, and
//! main hands each paint here (electron/encode.ts). The browser's own encoder reads every frame back to the CPU
//! and keeps reordering off, which cost 6 VMAF on H.264 and 13 on HEVC at one bitrate.
//! The surface is the window: the frame at the top, under it a strip of STRIP px whose 32 cells carry the frame's
//! index plus one, all black for none (src/lib/encode.ts draws them), so main knows which frame a paint shows and
//! encodes each once, in order.
//! A GPU color conversion crops the strip off through the clean aperture and writes NV12 into a buffer the session
//! owns; the packets wait in `packets()` for main, in decode order, each with its avcC or hvcC when that changes.
//! The export engine (src/engine/export) muxes them.

use std::ffi::c_void;
use std::ptr::{NonNull, null_mut};
use std::sync::{Arc, Mutex};

use napi::bindgen_prelude::Buffer;
use napi::{Error, Result};
use napi_derive::napi;
use objc2::runtime::AnyObject;
use objc2_core_foundation::{CFArray, CFBoolean, CFDictionary, CFNumber, CFRetained, CFString, CFType};
use objc2_core_media::{
    CMSampleBuffer, CMTime, kCMFormatDescriptionExtension_SampleDescriptionExtensionAtoms, kCMSampleAttachmentKey_NotSync, kCMTimeInvalid,
    kCMVideoCodecType_H264, kCMVideoCodecType_HEVC,
};
use objc2_core_video::{
    CVAttachmentMode, CVPixelBuffer, CVPixelBufferCreateWithIOSurface, kCVImageBufferCleanApertureHeightKey,
    kCVImageBufferCleanApertureHorizontalOffsetKey, kCVImageBufferCleanApertureKey, kCVImageBufferCleanApertureVerticalOffsetKey,
    kCVImageBufferCleanApertureWidthKey, kCVImageBufferColorPrimaries_ITU_R_709_2, kCVImageBufferColorPrimariesKey,
    kCVImageBufferTransferFunction_ITU_R_709_2, kCVImageBufferTransferFunctionKey, kCVImageBufferYCbCrMatrix_ITU_R_709_2,
};
use objc2_foundation::{NSArray, NSData, NSDictionary, NSNumber, NSString};
use objc2_io_surface::{IOSurfaceLockOptions, IOSurfaceRef};
use objc2_video_toolbox::{
    VTCompressionSession, VTEncodeInfoFlags, VTPixelTransferSession, VTSessionCopyProperty, VTSessionSetProperty, kVTCompressionPropertyKey_AllowFrameReordering,
    kVTCompressionPropertyKey_AllowOpenGOP, kVTCompressionPropertyKey_AverageBitRate, kVTCompressionPropertyKey_ColorPrimaries,
    kVTCompressionPropertyKey_EncoderID, kVTCompressionPropertyKey_ExpectedFrameRate, kVTCompressionPropertyKey_MaximizePowerEfficiency,
    kVTCompressionPropertyKey_MaxKeyFrameInterval, kVTCompressionPropertyKey_PrioritizeEncodingSpeedOverQuality,
    kVTCompressionPropertyKey_ProfileLevel, kVTCompressionPropertyKey_RealTime, kVTCompressionPropertyKey_SuggestedLookAheadFrameCount,
    kVTCompressionPropertyKey_TransferFunction,
    kVTCompressionPropertyKey_YCbCrMatrix, kVTEncodeFrameOptionKey_ForceKeyFrame, kVTPixelTransferPropertyKey_DestinationColorPrimaries,
    kVTPixelTransferPropertyKey_DestinationTransferFunction, kVTPixelTransferPropertyKey_DestinationYCbCrMatrix,
    kVTPixelTransferPropertyKey_ScalingMode, kVTProfileLevel_H264_High_AutoLevel, kVTProfileLevel_HEVC_Main_AutoLevel,
    kVTScalingMode_CropSourceToCleanAperture, kVTVideoEncoderSpecification_EnableHardwareAcceleratedVideoEncoder,
    kVTVideoEncoderSpecification_RequireHardwareAcceleratedVideoEncoder,
};

use crate::camera::pixel_buffer;
use crate::lock;
use crate::writer::nv12_attributes;

/// Height of the index strip under the frame, in px. Its 32 cells are `width / 32` px wide each.
pub const STRIP: u32 = 8;
const CELLS: u32 = 32;
/// Seconds per keyframe at most (src/engine/export/chunks.ts CHUNK_SECONDS); the engine forces one at each chunk's start.
const KEY_SECONDS: f64 = 2.0;
/// Frames the encoder looks ahead. Left to itself, the hardware encoder looks as far ahead as frames happen to wait
/// at each decision, so the same frames fed at another pace came out as other bytes, and a cached chunk matched no
/// fresh one. Fixed, its output repeats however frames arrive, and measured on screen and camera footage it is
/// sharper (+0.5 VMAF, +0.7 dB) than left to itself. It stays under the 4 frames electron/encode.ts lets the encoder
/// hold at the largest sizes: at 8 the encoder waits for frames that never come. A VM's paravirtualized encoder gets
/// none: its bytes part with the pace whatever the look-ahead, and with one set, an export there stalls for good.
const LOOK_AHEAD: i64 = 4;

#[napi(object)]
pub struct EncoderConfig {
    /// 'avc' or 'hevc'.
    pub codec: String,
    pub width: u32,
    pub height: u32,
    pub fps: f64,
    /// Average bits per second.
    pub bitrate: f64,
    /// The hardware encoder, else Apple's software one.
    pub hardware: bool,
}

/// One encoded frame, as the engine muxes it.
#[napi(object)]
pub struct Packet {
    pub data: Buffer,
    /// Presentation time, output seconds.
    pub pts: f64,
    /// Decode time: packets come in decode order, and a frame held for reordering has a pts past its dts.
    pub dts: f64,
    pub key: bool,
    /// The stream's avcC or hvcC, with the first packet and again whenever it changes.
    pub config: Option<Buffer>,
}

struct Raw {
    data: Vec<u8>,
    pts: f64,
    dts: f64,
    key: bool,
    config: Option<Vec<u8>>,
}

#[derive(Default)]
struct Out {
    packets: Vec<Raw>,
    config: Vec<u8>, // the last avcC or hvcC sent
    error: Option<i32>,
}

/// Whether this Mac has an encoder for `cfg`: the hardware one stops at 4096 px a side for H.264 and 8192 for HEVC.
#[napi]
pub fn probe_encoder(cfg: EncoderConfig) -> bool {
    probe(&cfg).is_ok()
}

fn probe(cfg: &EncoderConfig) -> std::result::Result<(), String> {
    let out = Mutex::new(Out::default());
    session(cfg, &out as *const _ as *mut c_void).map(drop)
}

#[napi]
pub struct ExportEncoder {
    session: CFRetained<VTCompressionSession>,
    transfer: CFRetained<VTPixelTransferSession>,
    out: Arc<Mutex<Out>>,
    width: u32,
    height: u32,
    fps: f64,
    done: bool,
}

#[napi]
impl ExportEncoder {
    #[napi(constructor)]
    pub fn new(cfg: EncoderConfig) -> Result<Self> {
        let out = Arc::new(Mutex::new(Out::default()));
        let session = session(&cfg, Arc::as_ptr(&out) as *mut c_void).map_err(Error::from_reason)?;
        let transfer = transfer().map_err(Error::from_reason)?;
        Ok(Self { session, transfer, out, width: cfg.width, height: cfg.height, fps: cfg.fps, done: false })
    }

    /// The frame index in the strip under the frame of `handle` (an IOSurfaceRef), or null for a surface of another size.
    #[napi]
    pub fn tag(&self, handle: Buffer) -> Option<u32> {
        let s = surface(&handle)?;
        if s.width() != self.width as usize || s.height() != (self.height + STRIP) as usize || s.bytes_per_element() != 4 {
            return None;
        }
        let cell = (self.width / CELLS) as usize;
        if unsafe { s.lock(IOSurfaceLockOptions::ReadOnly, null_mut()) } != 0 {
            return None;
        }
        // SAFETY: locked, and every cell center is inside the strip's middle row.
        let row = unsafe { s.base_address().cast::<u8>().as_ptr().add((self.height + STRIP / 2) as usize * s.bytes_per_row()) };
        let bits = (0..CELLS).fold(0u32, |bits, c| bits | ((unsafe { *row.add((c as usize * cell + cell / 2) * 4 + 1) } > 127) as u32) << c);
        unsafe { s.unlock(IOSurfaceLockOptions::ReadOnly, null_mut()) };
        Some(bits)
    }

    /// Encode the frame of `handle` as output frame `index`, a keyframe when `key`. The surface is free once this returns.
    #[napi]
    pub fn encode(&self, handle: Buffer, index: u32, key: bool) -> Result<()> {
        let s = surface(&handle).ok_or_else(|| Error::from_reason("Not a surface."))?;
        let dst = self.convert(s)?;
        // Exact rationals: frame `index` at index/fps, which the engine's timestamps repeat bit for bit.
        let scale = (self.fps * 1000.0).round() as i32;
        let (pts, duration) = unsafe { (CMTime::new(index as i64 * 1000, scale), CMTime::new(1000, scale)) };
        let force = key.then(|| unsafe { cf_dict(&[(kVTEncodeFrameOptionKey_ForceKeyFrame, CFBoolean::new(true))]) });
        let r = unsafe { self.session.encode_frame(&dst, pts, duration, force.as_deref().map(opaque), null_mut(), null_mut()) };
        if r != 0 {
            return Err(Error::from_reason(format!("VTCompressionSessionEncodeFrame failed ({r})")));
        }
        self.failed()
    }

    /// The frame of surface `s`, without its strip, as one of the encoder's own NV12 buffers.
    fn convert(&self, s: &IOSurfaceRef) -> Result<CFRetained<CVPixelBuffer>> {
        let mut src: *mut CVPixelBuffer = null_mut();
        let r = unsafe { CVPixelBufferCreateWithIOSurface(None, s, None, NonNull::from(&mut src)) };
        let src = retained(src, r, "CVPixelBufferCreateWithIOSurface").map_err(Error::from_reason)?;
        // The frame without the strip, as an aperture from the surface's center. Its pixels are sRGB, tagged BT.709 like the
        // NV12 they become, so only the matrix applies and nothing converts gamma (the stream says 709: see the export skill).
        let (w, h) = (s.width() as f64, s.height() as f64);
        let (fw, fh) = (self.width as f64, self.height as f64);
        let aperture = unsafe {
            cf_dict(&[
                (kCVImageBufferCleanApertureWidthKey, &CFNumber::new_f64(fw)),
                (kCVImageBufferCleanApertureHeightKey, &CFNumber::new_f64(fh)),
                (kCVImageBufferCleanApertureHorizontalOffsetKey, &CFNumber::new_f64((fw - w) / 2.0)),
                (kCVImageBufferCleanApertureVerticalOffsetKey, &CFNumber::new_f64((fh - h) / 2.0)),
            ])
        };
        unsafe {
            src.set_attachment(kCVImageBufferCleanApertureKey, &aperture, CVAttachmentMode::ShouldPropagate);
            src.set_attachment(kCVImageBufferColorPrimariesKey, kCVImageBufferColorPrimaries_ITU_R_709_2, CVAttachmentMode::ShouldPropagate);
            src.set_attachment(kCVImageBufferTransferFunctionKey, kCVImageBufferTransferFunction_ITU_R_709_2, CVAttachmentMode::ShouldPropagate);
        }
        let pool = unsafe { self.session.pixel_buffer_pool() }.ok_or_else(|| Error::from_reason("The encoder has no pixel buffer pool."))?;
        let dst = pixel_buffer(&pool).ok_or_else(|| Error::from_reason("Could not allocate a frame for the encoder."))?;
        let r = unsafe { self.transfer.transfer_image(&src, &dst) };
        if r != 0 {
            return Err(Error::from_reason(format!("VTPixelTransferSessionTransferImage failed ({r})")));
        }
        Ok(dst)
    }

    /// The packets encoded so far, in decode order.
    #[napi]
    pub fn packets(&self) -> Result<Vec<Packet>> {
        self.failed()?;
        let packets = std::mem::take(&mut lock(&self.out).packets);
        Ok(packets.into_iter().map(|p| Packet { data: p.data.into(), pts: p.pts, dts: p.dts, key: p.key, config: p.config.map(Into::into) }).collect())
    }

    /// Encode what the session still holds and return every packet left. The encoder is spent after.
    #[napi]
    pub fn close(&mut self) -> Result<Vec<Packet>> {
        let r = unsafe { self.session.complete_frames(kCMTimeInvalid) };
        self.done = true;
        unsafe {
            self.session.invalidate();
            self.transfer.invalidate();
        }
        if r != 0 {
            return Err(Error::from_reason(format!("VTCompressionSessionCompleteFrames failed ({r})")));
        }
        self.packets()
    }

    fn failed(&self) -> Result<()> {
        match lock(&self.out).error {
            Some(code) => Err(Error::from_reason(format!("The video encoder failed ({code})."))),
            None => Ok(()),
        }
    }
}

impl Drop for ExportEncoder {
    fn drop(&mut self) {
        if !self.done {
            // Nothing calls back after this, so `out` may go with us.
            unsafe {
                self.session.invalidate();
                self.transfer.invalidate();
            }
        }
    }
}

/// The ID of the encoder `s` runs on, such as `com.apple.videotoolbox.videoencoder.ave.avc`, or `paravirtualized:` and
/// the host's in a VM.
fn encoder_id(s: &VTCompressionSession) -> String {
    let mut v: *mut CFType = null_mut();
    unsafe { VTSessionCopyProperty(s, kVTCompressionPropertyKey_EncoderID, None, (&raw mut v).cast()) };
    let v = NonNull::new(v).map(|v| unsafe { CFRetained::from_raw(v) });
    v.as_deref().and_then(|v| v.downcast_ref::<CFString>()).map_or_else(String::new, |s| s.to_string())
}

/// A compression session for `cfg` that calls `on_frame` with `out`, a `*const Mutex<Out>` that outlives the session.
fn session(cfg: &EncoderConfig, out: *mut c_void) -> std::result::Result<CFRetained<VTCompressionSession>, String> {
    let hevc = cfg.codec == "hevc";
    let codec = if hevc { kCMVideoCodecType_HEVC } else { kCMVideoCodecType_H264 };
    let spec = unsafe {
        if cfg.hardware {
            cf_dict(&[(kVTVideoEncoderSpecification_RequireHardwareAcceleratedVideoEncoder, CFBoolean::new(true))])
        } else {
            cf_dict(&[(kVTVideoEncoderSpecification_EnableHardwareAcceleratedVideoEncoder, CFBoolean::new(false))])
        }
    };
    let attributes = nv12_attributes(Some((cfg.width as usize, cfg.height as usize)));
    // SAFETY: NSDictionary is toll-free bridged to CFDictionary.
    let attributes: &CFDictionary = unsafe { &*(&*attributes as *const NSDictionary<NSString, AnyObject>).cast() };
    let mut s: *mut VTCompressionSession = null_mut();
    let r = unsafe {
        VTCompressionSession::create(None, cfg.width as i32, cfg.height as i32, codec, Some(opaque(&spec)), Some(attributes), None, Some(on_frame), out, NonNull::from(&mut s))
    };
    let s = retained(s, r, "VTCompressionSessionCreate")?;
    let bitrate = CFNumber::new_i64(cfg.bitrate.round() as i64);
    let fps = CFNumber::new_f64(cfg.fps);
    // Keyframes come forced, one every KEY_SECONDS, and each resets the encoder's own count. Its interval is only a
    // net under that, at twice the distance: set to the distance, in frames or seconds, the hardware encoder adds a
    // keyframe of its own one frame before each forced one.
    let gop = CFNumber::new_i64(2 * (KEY_SECONDS * cfg.fps).round() as i64);
    let (yes, no) = (CFBoolean::new(true), CFBoolean::new(false));
    // Offline settings: reordering on (B-frames), closed GOPs so each chunk decodes alone, quality over speed and power.
    let props: [(&CFString, &CFType); 11] = unsafe {
        [
            (kVTCompressionPropertyKey_AverageBitRate, &bitrate),
            (kVTCompressionPropertyKey_ExpectedFrameRate, &fps),
            (kVTCompressionPropertyKey_MaxKeyFrameInterval, &gop),
            (kVTCompressionPropertyKey_RealTime, no),
            (kVTCompressionPropertyKey_AllowFrameReordering, yes),
            (kVTCompressionPropertyKey_AllowOpenGOP, no),
            (kVTCompressionPropertyKey_ProfileLevel, if hevc { kVTProfileLevel_HEVC_Main_AutoLevel } else { kVTProfileLevel_H264_High_AutoLevel }),
            (kVTCompressionPropertyKey_ColorPrimaries, kCVImageBufferColorPrimaries_ITU_R_709_2),
            (kVTCompressionPropertyKey_TransferFunction, kCVImageBufferTransferFunction_ITU_R_709_2),
            (kVTCompressionPropertyKey_YCbCrMatrix, kCVImageBufferYCbCrMatrix_ITU_R_709_2),
            (kVTCompressionPropertyKey_PrioritizeEncodingSpeedOverQuality, no),
        ]
    };
    for (key, value) in props {
        let r = unsafe { VTSessionSetProperty(&s, key, Some(value)) };
        // -12900: the encoder has no such property. The software ones know no open GOP, and the speed and power trades are the hardware's.
        if r != 0 && r != -12900 {
            return Err(format!("The video encoder refused {key} ({r})"));
        }
    }
    unsafe { VTSessionSetProperty(&s, kVTCompressionPropertyKey_MaximizePowerEfficiency, Some(no)) };
    if !encoder_id(&s).starts_with("paravirtualized:") {
        unsafe { VTSessionSetProperty(&s, kVTCompressionPropertyKey_SuggestedLookAheadFrameCount, Some(&CFNumber::new_i64(LOOK_AHEAD))) };
    }
    let r = unsafe { s.prepare_to_encode_frames() };
    if r != 0 {
        return Err(format!("VTCompressionSessionPrepareToEncodeFrames failed ({r})"));
    }
    Ok(s)
}

/// The GPU conversion from the window's BGRA to the encoder's NV12: the clean aperture, BT.709 on both sides.
fn transfer() -> std::result::Result<CFRetained<VTPixelTransferSession>, String> {
    let mut t: *mut VTPixelTransferSession = null_mut();
    let r = unsafe { VTPixelTransferSession::create(None, NonNull::from(&mut t)) };
    let t = retained(t, r, "VTPixelTransferSessionCreate")?;
    let props: [(&CFString, &CFString); 4] = unsafe {
        [
            (kVTPixelTransferPropertyKey_ScalingMode, kVTScalingMode_CropSourceToCleanAperture),
            (kVTPixelTransferPropertyKey_DestinationColorPrimaries, kCVImageBufferColorPrimaries_ITU_R_709_2),
            (kVTPixelTransferPropertyKey_DestinationTransferFunction, kCVImageBufferTransferFunction_ITU_R_709_2),
            (kVTPixelTransferPropertyKey_DestinationYCbCrMatrix, kCVImageBufferYCbCrMatrix_ITU_R_709_2),
        ]
    };
    for (key, value) in props {
        let r = unsafe { VTSessionSetProperty(&t, key, Some(value)) };
        if r != 0 {
            return Err(format!("The pixel transfer refused {key} ({r})"));
        }
    }
    Ok(t)
}

/// VideoToolbox's output, in decode order, on its own thread.
unsafe extern "C-unwind" fn on_frame(refcon: *mut c_void, _frame: *mut c_void, status: i32, _flags: VTEncodeInfoFlags, sb: *mut CMSampleBuffer) {
    // SAFETY: refcon is the Mutex<Out> the session was made with; it lives until the session is invalidated.
    let out = unsafe { &*(refcon as *const Mutex<Out>) };
    let mut out = lock(out);
    if status != 0 {
        out.error.get_or_insert(status);
        return;
    }
    // A null buffer is a dropped frame, which only real-time sessions do.
    let Some(sb) = (unsafe { sb.as_ref() }) else { return };
    match packet(sb, &mut out.config) {
        Some(p) => out.packets.push(p),
        None => {
            out.error.get_or_insert(-1);
        }
    }
}

fn packet(sb: &CMSampleBuffer, last: &mut Vec<u8>) -> Option<Raw> {
    let block = unsafe { sb.data_buffer() }?;
    let len = unsafe { block.data_length() };
    let mut data = vec![0u8; len];
    if len > 0 && unsafe { block.copy_data_bytes(0, len, NonNull::new(data.as_mut_ptr().cast())?) } != 0 {
        return None;
    }
    let pts = unsafe { sb.presentation_time_stamp().seconds() };
    let dts = unsafe { sb.decode_time_stamp().seconds() };
    let not_sync = unsafe { sb.sample_attachments_array(false) }.is_some_and(|a| {
        // SAFETY: CFArray of CFDictionary is toll-free bridged to NSArray of NSDictionary.
        let a: &NSArray<NSDictionary<NSString, AnyObject>> = unsafe { &*(&*a as *const CFArray).cast() };
        let key: &NSString = unsafe { &*(kCMSampleAttachmentKey_NotSync as *const CFString).cast() };
        a.firstObject().and_then(|d| d.objectForKey(key)).and_then(|v| v.downcast::<NSNumber>().ok()).is_some_and(|n| n.as_bool())
    });
    let config = unsafe { sb.format_description() }
        .and_then(|fd| unsafe { fd.extension(kCMFormatDescriptionExtension_SampleDescriptionExtensionAtoms) })
        .and_then(|atoms| {
            // SAFETY: the atoms are a CFDictionary of CFData, toll-free bridged.
            let atoms: &NSDictionary<NSString, AnyObject> = unsafe { &*(&*atoms as *const CFType).cast() };
            ["avcC", "hvcC"].into_iter().find_map(|k| atoms.objectForKey(&NSString::from_str(k))).and_then(|d| d.downcast::<NSData>().ok()).map(|d| d.to_vec())
        })
        .filter(|c| c != last);
    if let Some(c) = &config {
        *last = c.clone();
    }
    Some(Raw { data, pts, dts: if dts.is_nan() { pts } else { dts }, key: !not_sync, config })
}

/// The IOSurfaceRef in `handle`: Electron's texture handle, held until the paint is released (electron/encode.ts).
fn surface(handle: &[u8]) -> Option<&IOSurfaceRef> {
    let bytes = <[u8; 8]>::try_from(handle).ok()?;
    // SAFETY: Electron hands out the pointer of a surface it holds for the length of the call.
    unsafe { (usize::from_ne_bytes(bytes) as *const IOSurfaceRef).as_ref() }
}

fn retained<T: objc2_core_foundation::Type>(p: *mut T, status: i32, what: &str) -> std::result::Result<CFRetained<T>, String> {
    // SAFETY: a Create function hands over one retain.
    NonNull::new(p).filter(|_| status == 0).map(|p| unsafe { CFRetained::from_raw(p) }).ok_or_else(|| format!("{what} failed ({status})"))
}

fn cf_dict(pairs: &[(&CFString, &CFType)]) -> CFRetained<CFDictionary<CFString, CFType>> {
    let keys: Vec<&CFString> = pairs.iter().map(|p| p.0).collect();
    let values: Vec<&CFType> = pairs.iter().map(|p| p.1).collect();
    CFDictionary::from_slices(&keys, &values)
}

/// A typed dictionary as the untyped one the C functions take.
fn opaque<K, V>(d: &CFDictionary<K, V>) -> &CFDictionary {
    // SAFETY: the type parameters only describe the contents.
    unsafe { &*(d as *const CFDictionary<K, V>).cast() }
}

#[cfg(test)]
mod tests {
    use super::*;
    use objc2_io_surface::{kIOSurfaceBytesPerElement, kIOSurfaceHeight, kIOSurfacePixelFormat, kIOSurfaceWidth};

    const W: u32 = 320;
    const H: u32 = 240;
    const FPS: f64 = 30.0;
    const GOP: u32 = (KEY_SECONDS * FPS) as u32;

    /// A window's surface: a frame that moves with `index`, and the index in the strip under it.
    fn painted(index: u32) -> CFRetained<IOSurfaceRef> {
        let props = unsafe {
            cf_dict(&[
                (kIOSurfaceWidth, &CFNumber::new_i64(W as i64)),
                (kIOSurfaceHeight, &CFNumber::new_i64((H + STRIP) as i64)),
                (kIOSurfaceBytesPerElement, &CFNumber::new_i64(4)),
                (kIOSurfacePixelFormat, &CFNumber::new_i64(u32::from_be_bytes(*b"BGRA") as i64)),
            ])
        };
        let s = unsafe { IOSurfaceRef::new(opaque(&props)) }.expect("an IOSurface");
        assert_eq!(unsafe { s.lock(IOSurfaceLockOptions::empty(), null_mut()) }, 0);
        let (base, stride, cell) = (s.base_address().cast::<u8>().as_ptr(), s.bytes_per_row(), (W / CELLS) as usize);
        for y in 0..(H + STRIP) as usize {
            for x in 0..W as usize {
                let v = if y < H as usize {
                    (((x + index as usize * 3) / 20 + y / 20) % 2 * 160 + 40) as u8
                } else {
                    (index >> (x / cell) & 1) as u8 * 255
                };
                // SAFETY: inside the locked surface.
                unsafe { base.add(y * stride + x * 4).copy_from([v, v, v, 255].as_ptr(), 4) };
            }
        }
        unsafe { s.unlock(IOSurfaceLockOptions::empty(), null_mut()) };
        s
    }

    /// `painted`, but a hard cut at frame `cut`: from there on, another picture with nothing in common with the one
    /// before, as a recording that switches apps or windows shows.
    fn painted_cut(index: u32, cut: u32) -> CFRetained<IOSurfaceRef> {
        let s = painted(index);
        if index < cut {
            return s;
        }
        assert_eq!(unsafe { s.lock(IOSurfaceLockOptions::empty(), null_mut()) }, 0);
        let (base, stride) = (s.base_address().cast::<u8>().as_ptr(), s.bytes_per_row());
        for y in 0..H as usize {
            for x in 0..W as usize {
                let v = (((x * 7 + y * 3 + index as usize * 5) / 13) % 3 * 90 + 20) as u8;
                // SAFETY: inside the locked surface, above the strip.
                unsafe { base.add(y * stride + x * 4).copy_from([v, 255 - v, v / 2, 255].as_ptr(), 4) };
            }
        }
        unsafe { s.unlock(IOSurfaceLockOptions::empty(), null_mut()) };
        s
    }

    /// A hard cut in the middle of a chunk gets a keyframe of the encoder's own (the hardware H.264 encoder's once it
    /// looks ahead, the software encoders' always), which the engine accepts: what it needs holds across the cut, one
    /// packet a frame, the forced keyframe opening the next chunk at packet GOP, and no frame crossing into it.
    #[test]
    fn keeps_chunks_whole_across_a_hard_cut() {
        for (codec, hardware) in [("avc", true), ("hevc", true), ("avc", false), ("hevc", false)] {
            let cfg = || EncoderConfig { codec: codec.into(), width: W, height: H, fps: FPS, bitrate: 2e6, hardware };
            if probe(&cfg()).is_err() {
                continue; // a VM has no hardware encoder
            }
            let mut e = ExportEncoder::new(cfg()).unwrap();
            let mut packets = vec![];
            for i in 0..2 * GOP {
                e.encode(handle(&painted_cut(i, GOP / 2 + 9)), i, i % GOP == 0).unwrap();
                packets.extend(e.packets().unwrap());
            }
            packets.extend(e.close().unwrap());
            assert_eq!(packets.len() as u32, 2 * GOP, "{codec} hardware {hardware}: one packet a frame");
            let second = &packets[GOP as usize];
            assert!(second.key && (second.pts - KEY_SECONDS).abs() < 1e-9, "{codec} hardware {hardware}: the forced keyframe opens the chunk after the cut");
            assert!(packets[..GOP as usize].iter().all(|p| p.pts < KEY_SECONDS), "{codec} hardware {hardware}: no frame crosses into the next chunk");
            assert!(packets.windows(2).all(|w| w[0].dts < w[1].dts), "{codec} hardware {hardware}: decode times climb");
        }
    }

    /// A surface of `w` by H plus the strip, black with a white column at x `at`.
    fn column(w: u32, at: usize) -> CFRetained<IOSurfaceRef> {
        let props = unsafe {
            cf_dict(&[
                (kIOSurfaceWidth, &CFNumber::new_i64(w as i64)),
                (kIOSurfaceHeight, &CFNumber::new_i64((H + STRIP) as i64)),
                (kIOSurfaceBytesPerElement, &CFNumber::new_i64(4)),
                (kIOSurfacePixelFormat, &CFNumber::new_i64(u32::from_be_bytes(*b"BGRA") as i64)),
            ])
        };
        let s = unsafe { IOSurfaceRef::new(opaque(&props)) }.expect("an IOSurface");
        assert_eq!(unsafe { s.lock(IOSurfaceLockOptions::empty(), null_mut()) }, 0);
        let (base, stride) = (s.base_address().cast::<u8>().as_ptr(), s.bytes_per_row());
        for y in 0..(H + STRIP) as usize {
            for x in 0..w as usize {
                let v = if x == at { 255 } else { 0 };
                unsafe { base.add(y * stride + x * 4).copy_from([v, v, v, 255].as_ptr(), 4) };
            }
        }
        unsafe { s.unlock(IOSurfaceLockOptions::empty(), null_mut()) };
        s
    }

    /// The conversion crops the strip and nothing else: a column stays where it was, at a width off a multiple of 4
    /// too, which the browser's encoder cut to the multiple under and stretched back.
    #[test]
    fn converts_each_column_in_place() {
        use objc2_core_video::{CVPixelBufferGetBaseAddressOfPlane, CVPixelBufferGetBytesPerRowOfPlane, CVPixelBufferGetHeight, CVPixelBufferGetWidth, CVPixelBufferLockBaseAddress, CVPixelBufferLockFlags, CVPixelBufferUnlockBaseAddress};
        for w in [1688u32, 1690] {
            let e = ExportEncoder::new(EncoderConfig { codec: "avc".into(), width: w, height: H, fps: FPS, bitrate: 2e6, hardware: false }).unwrap();
            for at in [10usize, w as usize - 10] {
                let dst = e.convert(&column(w, at)).unwrap();
                assert_eq!((CVPixelBufferGetWidth(&dst), CVPixelBufferGetHeight(&dst)), (w as usize, H as usize), "width {w}: the frame without the strip");
                assert_eq!(unsafe { CVPixelBufferLockBaseAddress(&dst, CVPixelBufferLockFlags::ReadOnly) }, 0);
                let (base, stride) = (CVPixelBufferGetBaseAddressOfPlane(&dst, 0).cast::<u8>(), CVPixelBufferGetBytesPerRowOfPlane(&dst, 0));
                // SAFETY: locked, row 100 of the luma plane.
                let lit: Vec<usize> = (0..w as usize).filter(|&x| unsafe { *base.add(100 * stride + x) } > 24).collect();
                unsafe { CVPixelBufferUnlockBaseAddress(&dst, CVPixelBufferLockFlags::ReadOnly) };
                assert_eq!(lit, [at], "width {w}: the column at {at} stays one column at {at}");
            }
        }
    }

    fn handle(s: &CFRetained<IOSurfaceRef>) -> Buffer {
        (CFRetained::as_ptr(s).as_ptr() as usize).to_ne_bytes().to_vec().into()
    }

    /// The same frames make the same bytes whether they come in a burst or one by one, as a window paints them: a
    /// chunk encoded now must equal the cached one it stands for. Each keyframe opens with an SEI of the encoder's own
    /// metadata that differs between sessions, so the pictures after it compare.
    #[test]
    fn repeats_itself_however_frames_arrive() {
        // At a real export's bitrate: a tiny frame at a generous one left the encoder little to decide.
        let (w, h) = (640u32, 360u32);
        let cfg = || EncoderConfig { codec: "avc".into(), width: w, height: h, fps: FPS, bitrate: 0.15 * (w * h) as f64 * 30.0, hardware: true };
        if probe(&cfg()).is_err() {
            return; // no hardware encoder on this Mac
        }
        // Which encoder ran, and the look-ahead it holds, for a failure on a Mac this one is not.
        let encoder = {
            let e = ExportEncoder::new(cfg()).unwrap();
            let mut v: *mut CFType = null_mut();
            unsafe { VTSessionCopyProperty(&e.session, kVTCompressionPropertyKey_SuggestedLookAheadFrameCount, None, (&raw mut v).cast()) };
            let look = NonNull::new(v).map(|v| unsafe { CFRetained::from_raw(v) });
            format!("{} looking {:?} frames ahead", encoder_id(&e.session), look.as_deref().and_then(|v| v.downcast_ref::<CFNumber>()?.as_i64()))
        };
        if encoder.starts_with("paravirtualized:") {
            // A VM, such as the CI runner, hands frames to its host's encoder, whose bytes part with the pace whatever
            // the look-ahead (at packets 28 and 55 in runs of this test). Grip exports on a Mac's own encoder.
            return;
        }
        // A moving pattern under grain, which the encoder cannot predict from the frames before.
        let frames: Vec<_> = (0..GOP)
            .map(|i| {
                let props = unsafe {
                    cf_dict(&[
                        (kIOSurfaceWidth, &CFNumber::new_i64(w as i64)),
                        (kIOSurfaceHeight, &CFNumber::new_i64((h + STRIP) as i64)),
                        (kIOSurfaceBytesPerElement, &CFNumber::new_i64(4)),
                        (kIOSurfacePixelFormat, &CFNumber::new_i64(u32::from_be_bytes(*b"BGRA") as i64)),
                    ])
                };
                let s = unsafe { IOSurfaceRef::new(opaque(&props)) }.expect("an IOSurface");
                assert_eq!(unsafe { s.lock(IOSurfaceLockOptions::empty(), null_mut()) }, 0);
                let (base, stride) = (s.base_address().cast::<u8>().as_ptr(), s.bytes_per_row());
                let mut r = (i as u64 + 1).wrapping_mul(0x9e3779b97f4a7c15);
                for y in 0..h as usize {
                    for x in 0..w as usize {
                        r ^= r << 13;
                        r ^= r >> 7;
                        r ^= r << 17;
                        let v = (((x + i as usize * 3) / 20 + y / 20) % 2 * 160 + 40 + (r & 31) as usize) as u8;
                        // SAFETY: inside the locked surface, above the strip.
                        unsafe { base.add(y * stride + x * 4).copy_from([v, v, v, 255].as_ptr(), 4) };
                    }
                }
                unsafe { s.unlock(IOSurfaceLockOptions::empty(), null_mut()) };
                s
            })
            .collect();
        let pictures = |pace: u64| {
            let mut e = ExportEncoder::new(cfg()).unwrap();
            let mut packets = vec![];
            for (i, s) in frames.iter().enumerate() {
                e.encode(handle(s), i as u32, (i as u32).is_multiple_of(GOP)).unwrap();
                std::thread::sleep(std::time::Duration::from_millis(pace));
                packets.extend(e.packets().unwrap());
            }
            packets.extend(e.close().unwrap());
            let picture = |d: &[u8]| {
                let mut at = 0;
                while at + 4 < d.len() && d[at + 4] & 0x1f == 6 {
                    at += 4 + u32::from_be_bytes(d[at..at + 4].try_into().unwrap()) as usize;
                }
                d[at..].to_vec()
            };
            packets.iter().map(|p| picture(&p.data)).collect::<Vec<_>>()
        };
        let burst = pictures(0);
        for pace in [1, 8] {
            let paced = pictures(pace);
            assert_eq!(burst.len(), paced.len());
            let at = burst.iter().zip(&paced).position(|(a, b)| a != b);
            assert_eq!(at, None, "{encoder}: frames {pace} ms apart part from a burst at packet {at:?}");
        }
    }

    #[test]
    fn encodes_reordered_closed_gops_from_a_tagged_surface() {
        for (codec, hardware) in [("avc", true), ("hevc", true), ("avc", false), ("hevc", false)] {
            let cfg = || EncoderConfig { codec: codec.into(), width: W, height: H, fps: FPS, bitrate: 2e6, hardware };
            if let Err(e) = probe(&cfg()) {
                assert!(hardware, "{codec}: every Mac has the software encoder: {e}");
                continue; // a VM has no hardware encoder
            }
            let mut e = ExportEncoder::new(cfg()).unwrap();
            let mut packets = vec![];
            for i in 0..3 * GOP + GOP / 2 {
                let s = painted(i);
                assert_eq!(e.tag(handle(&s)), Some(i), "{codec} hardware {hardware}: the strip reads back");
                e.encode(handle(&s), i, i % GOP == 0).unwrap();
                packets.extend(e.packets().unwrap());
            }
            packets.extend(e.close().unwrap());
            assert_eq!(packets.len() as u32, 3 * GOP + GOP / 2, "{codec} hardware {hardware}: one packet a frame");
            let config = packets[0].config.as_ref().expect("the config with the first packet");
            assert_eq!(config[0], 1, "{codec} hardware {hardware}: an avcC or hvcC");
            assert!(packets[0].key && packets[1..].iter().all(|p| p.config.is_none()), "{codec} hardware {hardware}: one config for the session");
            // Decode order keeps each closed GOP whole: the chunk after the keyframe at 2 s starts at packet GOP.
            let second = &packets[GOP as usize];
            assert!(second.key && (second.pts - KEY_SECONDS).abs() < 1e-9, "{codec} hardware {hardware}: the forced keyframe starts its chunk");
            assert!(packets[..GOP as usize].iter().all(|p| p.pts < KEY_SECONDS), "{codec} hardware {hardware}: no frame crosses into the next chunk");
            let keys: Vec<f64> = packets.iter().filter(|p| p.key).map(|p| p.pts).collect();
            assert!(packets.iter().all(|p| p.key == ((p.pts * FPS).round() as u32).is_multiple_of(GOP)), "{codec} hardware {hardware}: keyframes only where forced, not at {keys:?}");
            assert!(packets.iter().any(|p| p.pts > p.dts + 1e-9), "{codec} hardware {hardware}: frames are reordered (B-frames)");
            assert!(packets.windows(2).all(|w| w[0].dts < w[1].dts), "{codec} hardware {hardware}: decode times climb");
        }
    }
}
