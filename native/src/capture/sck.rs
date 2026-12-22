//! ScreenCaptureKit: display, window, and area capture with system audio, plus the display and
//! window listings for the recorder UI.

use std::ffi::c_void;
use std::ptr::NonNull;
use std::sync::Arc;
use std::sync::atomic::Ordering;
use std::sync::mpsc;
use std::time::Duration;

use block2::RcBlock;
use dispatch2::{DispatchQueue, DispatchRetained};
use napi_derive::napi;
use objc2::rc::Retained;
use objc2::runtime::{AnyObject, NSObject, NSObjectProtocol, ProtocolObject};
use objc2::{AllocAnyThread, DefinedClass, MainThreadMarker, define_class, msg_send};
use objc2_app_kit::{
    NSApplicationActivationOptions, NSBitmapImageFileType, NSBitmapImageRep, NSRunningApplication, NSScreen,
};
use objc2_core_foundation::{CFArray, CFDictionary, CFRetained, CFString, CFType, CGPoint, CGRect, CGSize};
use objc2_core_graphics::{
    CGBitmapContextCreate, CGColorSpace, CGContext, CGDisplayBounds, CGDisplayCopyDisplayMode, CGDisplayIsBuiltin,
    CGDisplayIsMain, CGDisplayIsOnline, CGDisplayMode, CGGetActiveDisplayList, CGMainDisplayID, CGImage, CGImageAlphaInfo, CGImageByteOrderInfo, CGPreflightScreenCaptureAccess, CGRectMakeWithDictionaryRepresentation,
    CGWindowLevelForKey, CGWindowLevelKey, CGWindowListCopyWindowInfo, CGWindowListOption, kCGColorSpaceDisplayP3, kCGColorSpaceSRGB, kCGDisplayStreamYCbCrMatrix_ITU_R_709_2,
    kCGWindowAlpha, kCGWindowBounds, kCGWindowLayer, kCGWindowNumber, kCGWindowOwnerPID,
};
use objc2_core_media::{CMSampleBuffer, CMTime};
use objc2_core_video::kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange;
use objc2_foundation::{NSArray, NSBundle, NSDictionary, NSError, NSNumber, NSString};
use objc2_screen_capture_kit::{
    SCCaptureResolutionType, SCContentFilter, SCDisplay, SCFrameStatus, SCRunningApplication, SCScreenshotManager,
    SCShareableContent, SCStream, SCStreamConfiguration, SCStreamDelegate, SCStreamFrameInfoContentRect,
    SCStreamFrameInfoContentScale, SCStreamFrameInfoScaleFactor, SCStreamFrameInfoScreenRect, SCStreamFrameInfoStatus,
    SCStreamOutput, SCStreamOutputType, SCWindow,
};

use super::{Rect, Target, Tracks};
use crate::lock;
use crate::input::CaptureGeometry;
use crate::permissions::{Permission, PermissionStatus, missing, permission_status};
use crate::writer::{fit_encoder, interleaved_f32, ns_error};

/// What a target records: output size, frame rate, and how global points map to its pixels.
pub struct Plan {
    pub width: usize,
    pub height: usize,
    pub fps: f64,
    pub geometry: CaptureGeometry,
}

#[napi(object)]
pub struct Display {
    pub id: u32,
    pub name: String,
    /// Global points, origin top-left of the main display.
    pub frame: Rect,
    pub pixel_width: u32,
    pub pixel_height: u32,
    pub scale: f64,
    pub refresh_rate: f64,
    pub is_main: bool,
}

#[napi(object)]
#[derive(Debug)]
pub struct Window {
    pub id: u32,
    pub title: String,
    pub app: String,
    pub bundle_id: String,
    /// Global points, origin top-left of the main display.
    pub frame: Rect,
}

fn rect(r: CGRect) -> Rect {
    Rect { x: r.origin.x, y: r.origin.y, w: r.size.width, h: r.size.height }
}

fn refresh_rate(display: u32) -> f64 {
    let hz = CGDisplayCopyDisplayMode(display).map_or(0.0, |m| CGDisplayMode::refresh_rate(Some(&m)));
    if hz > 0.0 { hz } else { 60.0 } // built-in panels report 0
}

fn active_displays() -> Vec<u32> {
    let mut ids = [0u32; 32];
    let mut n = 0u32;
    unsafe { CGGetActiveDisplayList(32, ids.as_mut_ptr(), &mut n) };
    ids[..n as usize].to_vec()
}

/// Displays from CoreGraphics: no Screen Recording permission needed.
pub fn displays() -> Vec<Display> {
    // NSScreen knows the user-facing names; it is main-thread only (napi calls run there).
    let names: Vec<(u32, String)> = MainThreadMarker::new().map_or(vec![], |mtm| {
        NSScreen::screens(mtm)
            .iter()
            .filter_map(|s| {
                let id = s.deviceDescription().objectForKey(&NSString::from_str("NSScreenNumber"))?;
                Some((id.downcast::<NSNumber>().ok()?.as_u32(), s.localizedName().to_string()))
            })
            .collect()
    });
    active_displays()
        .into_iter()
        .enumerate()
        .map(|(i, id)| {
            let frame = rect(CGDisplayBounds(id));
            let mode = CGDisplayCopyDisplayMode(id);
            let pw = mode.as_ref().map_or(frame.w, |m| CGDisplayMode::pixel_width(Some(m)) as f64);
            let ph = mode.as_ref().map_or(frame.h, |m| CGDisplayMode::pixel_height(Some(m)) as f64);
            let fallback =
                if CGDisplayIsBuiltin(id) { "Built-in Display".into() } else { format!("Display {}", i + 1) };
            Display {
                id,
                name: names.iter().find(|(n, _)| *n == id).map_or(fallback, |(_, s)| s.clone()),
                frame,
                pixel_width: pw as u32,
                pixel_height: ph as u32,
                scale: pw / frame.w,
                refresh_rate: refresh_rate(id),
                is_main: CGDisplayIsMain(id),
            }
        })
        .collect()
}

/// Shareable content from ScreenCaptureKit. Without permission: the one-line reason.
fn content(on_screen_only: bool) -> Result<Retained<SCShareableContent>, String> {
    listing(true, on_screen_only)
}

/// `content`, with the desktop's own windows (wallpaper, icons) listed too unless `no_desktop`.
fn listing(no_desktop: bool, on_screen_only: bool) -> Result<Retained<SCShareableContent>, String> {
    if !CGPreflightScreenCaptureAccess() {
        return Err(missing(Permission::Screen).into());
    }
    let (tx, rx) = mpsc::channel();
    let done = RcBlock::new(move |c: *mut SCShareableContent, e: *mut NSError| {
        let r = unsafe { Retained::retain(c) }
            .ok_or_else(|| unsafe { e.as_ref() }.map_or("Screen content is unavailable".to_string(), ns_error));
        let _ = tx.send(r);
    });
    unsafe {
        SCShareableContent::getShareableContentExcludingDesktopWindows_onScreenWindowsOnly_completionHandler(
            no_desktop,
            on_screen_only,
            &done,
        )
    };
    rx.recv_timeout(Duration::from_secs(10)).map_err(|_| "Timed out listing screen content".to_string())?
}

const FINDER: &str = "com.apple.finder";

/// Kept out of every capture, video and audio: our own processes (main app and its helpers,
/// so the widget, camera preview, and area picker never show) and system notification banners.
/// Hiding desktop icons leaves Finder out too, except its windows: the icons are Finder's
/// desktop window, which `content` does not list.
/// ponytail: Finder windows opened after the start stay hidden with the icons; follow them with
/// SCStream.updateContentFilter if that matters.
fn excluded(
    content: &SCShareableContent,
    hide_icons: bool,
) -> (Retained<NSArray<SCRunningApplication>>, Retained<NSArray<SCWindow>>) {
    let pid = std::process::id() as i32;
    let bundle = NSBundle::mainBundle().bundleIdentifier().map(|s| s.to_string());
    let apps: Vec<_> = unsafe { content.applications() }
        .iter()
        .filter(|a| {
            let id = unsafe { a.bundleIdentifier() }.to_string();
            (unsafe { a.processID() }) == pid
                || id == "com.apple.notificationcenterui"
                || (hide_icons && id == FINDER)
                || bundle.as_ref().is_some_and(|b| id == *b || id.starts_with(&format!("{b}.")))
        })
        .collect();
    let finder_windows: Vec<_> = unsafe { content.windows() }
        .iter()
        .filter(|w| hide_icons && unsafe { w.owningApplication() }.is_some_and(|a| unsafe { a.bundleIdentifier() }.to_string() == FINDER))
        .collect();
    (NSArray::from_retained_slice(&apps), NSArray::from_retained_slice(&finder_windows))
}

fn find_window(content: &SCShareableContent, id: u32) -> Option<Retained<SCWindow>> {
    unsafe { content.windows() }.iter().find(|w| unsafe { w.windowID() } == id)
}

fn find_display(content: &SCShareableContent, id: u32) -> Option<Retained<SCDisplay>> {
    unsafe { content.displays() }.iter().find(|d| unsafe { d.displayID() } == id)
}

/// The display containing the center of `r` (global points), else the main one.
fn display_at(r: CGRect) -> u32 {
    let (cx, cy) = (r.origin.x + r.size.width / 2.0, r.origin.y + r.size.height / 2.0);
    let ids = active_displays();
    ids.iter()
        .copied()
        .find(|&id| {
            let b = CGDisplayBounds(id);
            cx >= b.origin.x && cx < b.origin.x + b.size.width && cy >= b.origin.y && cy < b.origin.y + b.size.height
        })
        .or_else(|| ids.iter().copied().find(|&id| CGDisplayIsMain(id)))
        .unwrap_or(0)
}

/// Owner pid and frame (global points) of window `id`, from the window server: no permission needed.
fn window_info(id: u32) -> Option<(i32, CGRect)> {
    let list = CGWindowListCopyWindowInfo(CGWindowListOption::OptionIncludingWindow, id)?;
    // SAFETY: a CFArray of CFDictionary is toll-free bridged to NSArray of NSDictionary.
    let list: &NSArray<NSDictionary<NSString, AnyObject>> = unsafe { &*(&*list as *const CFArray).cast() };
    let info = list.firstObject()?;
    let pid = number(&info, cf_ns(unsafe { kCGWindowOwnerPID }))? as i32;
    Some((pid, cg_rect(&info, cf_ns(unsafe { kCGWindowBounds }))?))
}

/// Frame (global points) of `pid`'s frontmost normal window on screen: no permission needed.
pub fn front_window(pid: i32) -> Option<CGRect> {
    let opts = CGWindowListOption::OptionOnScreenOnly | CGWindowListOption::ExcludeDesktopElements;
    let list = CGWindowListCopyWindowInfo(opts, 0)?;
    // SAFETY: as in window_info.
    let list: &NSArray<NSDictionary<NSString, AnyObject>> = unsafe { &*(&*list as *const CFArray).cast() };
    let (owner, layer) = unsafe { (cf_ns(kCGWindowOwnerPID), cf_ns(kCGWindowLayer)) };
    let info = list.iter().find(|w| number(w, owner) == Some(pid as f64) && number(w, layer) == Some(0.0))?;
    cg_rect(&info, cf_ns(unsafe { kCGWindowBounds }))
}

/// Ids of the windows on screen, front to back, minus fully transparent ones: the window server's
/// stacking order, which ScreenCaptureKit's window list does not keep. No permission needed.
fn stacking() -> Vec<u32> {
    let opts = CGWindowListOption::OptionOnScreenOnly | CGWindowListOption::ExcludeDesktopElements;
    let Some(list) = CGWindowListCopyWindowInfo(opts, 0) else { return Vec::new() };
    // SAFETY: as in window_info.
    let list: &NSArray<NSDictionary<NSString, AnyObject>> = unsafe { &*(&*list as *const CFArray).cast() };
    let (id, alpha) = unsafe { (cf_ns(kCGWindowNumber), cf_ns(kCGWindowAlpha)) };
    list.iter()
        .filter(|w| number(w, alpha).is_some_and(|a| a > 0.0))
        .filter_map(|w| Some(number(&w, id)? as u32))
        .collect()
}

fn cf_ns(s: &CFString) -> &NSString {
    // SAFETY: CFString is toll-free bridged to NSString.
    unsafe { &*(s as *const CFString).cast() }
}

pub fn window_exists(id: u32) -> bool {
    window_info(id).is_some()
}

/// Why the source of `target` is gone, if it is.
pub fn lost(target: &Target) -> Option<&'static str> {
    match target {
        Target::Display { display_id } | Target::Area { display_id, .. } if !CGDisplayIsOnline(*display_id) => {
            Some("The display was disconnected.")
        }
        Target::Window { window_id, .. } if !window_exists(*window_id) => Some("The window was closed."),
        Target::Device { device_id } if !crate::camera::is_connected(device_id) => {
            Some("The iPhone or iPad was disconnected.")
        }
        _ => None,
    }
}

#[link(name = "ApplicationServices", kind = "framework")]
unsafe extern "C" {
    fn AXUIElementCreateApplication(pid: i32) -> *mut CFType;
    fn AXUIElementCopyAttributeValue(element: &CFType, attribute: &CFString, value: *mut *mut CFType) -> i32;
    fn AXUIElementSetAttributeValue(element: &CFType, attribute: &CFString, value: &CFType) -> i32;
    fn AXValueCreate(kind: u32, value: *const c_void) -> *mut CFType;
    fn AXValueGetValue(value: &CFType, kind: u32, out: *mut c_void) -> u8;
}
const AX_POINT: u32 = 1; // kAXValueTypeCGPoint
const AX_SIZE: u32 = 2; // kAXValueTypeCGSize

fn retained(p: *mut CFType) -> Option<CFRetained<CFType>> {
    NonNull::new(p).map(|p| unsafe { CFRetained::from_raw(p) })
}

fn ax_get(element: &CFType, attribute: &str) -> Option<CFRetained<CFType>> {
    let mut out = std::ptr::null_mut();
    let err = unsafe { AXUIElementCopyAttributeValue(element, &CFString::from_str(attribute), &mut out) };
    retained(out).filter(|_| err == 0)
}

fn ax_frame(window: &CFType) -> Option<CGRect> {
    let (mut origin, mut size) = (CGPoint::ZERO, CGSize::ZERO);
    let point = unsafe { AXValueGetValue(&*ax_get(window, "AXPosition")?, AX_POINT, (&mut origin as *mut CGPoint).cast()) };
    let sized = unsafe { AXValueGetValue(&*ax_get(window, "AXSize")?, AX_SIZE, (&mut size as *mut CGSize).cast()) };
    (point != 0 && sized != 0).then(|| CGRect::new(origin, size))
}

fn ax_set<T>(window: &CFType, attribute: &str, kind: u32, value: &T) -> bool {
    retained(unsafe { AXValueCreate(kind, (value as *const T).cast()) }).is_some_and(|v| unsafe {
        AXUIElementSetAttributeValue(window, &CFString::from_str(attribute), &v) == 0
    })
}

fn near(a: CGRect, b: CGRect) -> bool {
    [a.origin.x - b.origin.x, a.origin.y - b.origin.y, a.size.width - b.size.width, a.size.height - b.size.height]
        .iter()
        .all(|d| d.abs() < 1.0)
}

/// Move and resize window `id` to `frame` (global points) with the Accessibility API before it is
/// recorded. Returns where it ended up: an app may hold a minimum size or keep it on screen.
pub fn place_window(id: u32, frame: Rect) -> Result<CGRect, String> {
    if permission_status(Permission::Accessibility) != PermissionStatus::Granted {
        return Err(missing(Permission::Accessibility).into());
    }
    let (pid, now) = window_info(id).ok_or("That window is no longer open.")?;
    let app = retained(unsafe { AXUIElementCreateApplication(pid) }).ok_or("That app cannot be controlled.")?;
    let windows = ax_get(&app, "AXWindows").ok_or("Grip could not move that window.")?;
    // SAFETY: AXWindows is a CFArray of AXUIElements.
    let windows: &CFArray<CFType> = unsafe { &*(&*windows as *const CFType).cast() };
    // ponytail: the public API has no window id, so the window is found by its frame; two windows
    // of one app stacked exactly may swap. _AXUIElementGetWindow (private) if that ever bites.
    let window = (0..windows.len())
        .filter_map(|i| windows.get(i))
        .find(|w| ax_frame(w).is_some_and(|f| near(f, now)))
        .ok_or("Grip could not move that window.")?;
    let target = CGRect::new(CGPoint::new(frame.x, frame.y), CGSize::new(frame.w, frame.h));
    // Size, move, size again: a move can clamp the size and a resize can push the window.
    let moved = ax_set(&window, "AXSize", AX_SIZE, &target.size)
        & ax_set(&window, "AXPosition", AX_POINT, &target.origin)
        & ax_set(&window, "AXSize", AX_SIZE, &target.size);
    if !moved {
        return Err("Grip could not move that window.".into());
    }
    // The window server shows the new frame a moment later; record from there.
    let deadline = std::time::Instant::now() + Duration::from_secs(1);
    loop {
        let r = window_info(id).map(|(_, r)| r).ok_or("That window is no longer open.")?;
        if near(r, target) || std::time::Instant::now() > deadline {
            return Ok(r);
        }
        std::thread::sleep(Duration::from_millis(20));
    }
}

/// What a stream captures, and how.
pub type Setup = (Retained<SCContentFilter>, Retained<SCStreamConfiguration>);

/// Display `id` without what `excluded` keeps out.
fn display_filter(content: &SCShareableContent, id: u32, hide_icons: bool) -> Result<Retained<SCContentFilter>, String> {
    let display = find_display(content, id).ok_or("That display is no longer connected.")?;
    let (apps, keep) = excluded(content, hide_icons);
    Ok(unsafe {
        SCContentFilter::initWithDisplay_excludingApplications_exceptingWindows(SCContentFilter::alloc(), &display, &apps, &keep)
    })
}

/// Take the sound of what the stream's filter covers, except our own.
fn hear(config: &SCStreamConfiguration) {
    unsafe {
        config.setCapturesAudio(true);
        config.setSampleRate(48_000);
        config.setChannelCount(2);
        config.setExcludesCurrentProcessAudio(true);
    }
}

/// The system audio of a window's recording. The window's own stream carries only the sound of the app
/// that owns it, so a second one listens to the main display, whose sound is every app's, as in
/// display and area recordings. Its frames are never taken, so they are tiny and rare.
fn sound(content: &SCShareableContent) -> Result<Setup, String> {
    let config = unsafe { SCStreamConfiguration::new() };
    hear(&config);
    unsafe {
        config.setWidth(2);
        config.setHeight(2);
        config.setMinimumFrameInterval(CMTime::new(1, 1));
    }
    Ok((display_filter(content, CGMainDisplayID(), false)?, config))
}

/// Resolve `target` into its stream's setup, the setup of the stream that brings its sound when its
/// own does not (a window), and the plan.
pub fn prepare(
    target: &Target,
    fps: Option<f64>,
    audio: bool,
    hide_icons: bool,
) -> Result<(Setup, Option<Setup>, Plan), String> {
    let content = content(false)?;
    let apart = matches!(target, Target::Window { .. });
    let sound = (audio && apart).then(|| sound(&content)).transpose()?;
    let config = unsafe { SCStreamConfiguration::new() };
    let (filter, area, display_id) = match *target {
        Target::Display { display_id } | Target::Area { display_id, .. } => {
            let filter = display_filter(&content, display_id, hide_icons)?;
            let b = CGDisplayBounds(display_id);
            let area = match *target {
                Target::Area { rect: r, .. } => {
                    // Clamp to the display; the picker may hand us a rect hanging off an edge.
                    let x = r.x.clamp(0.0, b.size.width);
                    let y = r.y.clamp(0.0, b.size.height);
                    let w = r.w.min(b.size.width - x);
                    let h = r.h.min(b.size.height - y);
                    if w < 16.0 || h < 16.0 {
                        return Err("The selected area is too small to record.".into());
                    }
                    let local = CGRect::new(CGPoint::new(x, y), CGSize::new(w, h));
                    unsafe { config.setSourceRect(local) };
                    CGRect::new(CGPoint::new(b.origin.x + x, b.origin.y + y), CGSize::new(w, h))
                }
                _ => b,
            };
            (filter, area, display_id)
        }
        Target::Window { window_id, frame } => {
            let window = find_window(&content, window_id).ok_or("That window is no longer open.")?;
            let frame = match frame {
                Some(f) => place_window(window_id, f)?,
                None => unsafe { window.frame() },
            };
            let filter =
                unsafe { SCContentFilter::initWithDesktopIndependentWindow(SCContentFilter::alloc(), &window) };
            unsafe {
                config.setIgnoreShadowsSingleWindow(true); // the editor draws its own shadow
                config.setScalesToFit(true); // a window resized larger still fits the file
                config.setPreservesAspectRatio(true);
            }
            // Bring it to the front so the recording starts on it.
            if let Some(app) = unsafe { window.owningApplication() }
                && let Some(app) =
                    NSRunningApplication::runningApplicationWithProcessIdentifier(unsafe { app.processID() })
            {
                app.activateWithOptions(NSApplicationActivationOptions::empty());
            }
            (filter, frame, display_at(frame))
        }
        Target::Synthetic { .. } | Target::Device { .. } => {
            return Err("This target does not use ScreenCaptureKit".into());
        }
    };
    let scale = unsafe { SCShareableContent::infoForFilter(&filter).pointPixelScale() } as f64;
    let scale = if scale > 0.0 { scale } else { 2.0 };
    let (width, height) = fit_encoder(area.size.width * scale, area.size.height * scale);
    let fps = fps.unwrap_or_else(|| refresh_rate(display_id)).clamp(1.0, 60.0);
    unsafe {
        config.setWidth(width);
        config.setHeight(height);
        config.setMinimumFrameInterval(CMTime::new(1000, (fps * 1000.0).round() as i32));
        config.setPixelFormat(kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange);
        config.setColorSpaceName(kCGColorSpaceSRGB);
        config.setColorMatrix(kCGDisplayStreamYCbCrMatrix_ITU_R_709_2);
        config.setShowsCursor(false); // the editor redraws the cursor from events
        config.setQueueDepth(8);
        config.setCaptureResolution(SCCaptureResolutionType::Best);
    }
    if audio && !apart {
        hear(&config);
    }
    let geometry = CaptureGeometry {
        x: area.origin.x,
        y: area.origin.y,
        w: area.size.width,
        h: area.size.height,
        scale: width as f64 / area.size.width,
    };
    Ok(((filter, config), sound, Plan { width, height, fps, geometry }))
}

define_class!(
    // SAFETY: NSObject has no subclassing requirements and Output does not implement Drop.
    #[unsafe(super(NSObject))]
    #[name = "StudioStreamOutput"]
    #[ivars = (Arc<Tracks>, bool)] // whether it is the sound stream of a window
    struct Output;

    unsafe impl NSObjectProtocol for Output {}

    unsafe impl SCStreamOutput for Output {
        #[unsafe(method(stream:didOutputSampleBuffer:ofType:))]
        fn did_output(&self, _stream: &SCStream, sb: &CMSampleBuffer, kind: SCStreamOutputType) {
            on_sample(&self.ivars().0, sb, kind);
        }
    }

    unsafe impl SCStreamDelegate for Output {
        #[unsafe(method(stream:didStopWithError:))]
        fn did_stop(&self, _stream: &SCStream, error: &NSError) {
            let (t, sound) = self.ivars();
            if *sound {
                // Its display went, not the window: the monitor opens another (Stream::reopen_sound).
                return t.sound_lost.store(true, Ordering::SeqCst);
            }
            t.lose(lost(&t.target).map_or_else(|| format!("Screen capture stopped: {}", ns_error(error)), String::from));
        }
    }
);

fn frame_info(sb: &CMSampleBuffer) -> Option<Retained<NSDictionary<NSString, AnyObject>>> {
    let arr = unsafe { sb.sample_attachments_array(false) }?;
    // SAFETY: CFArray of CFDictionary is toll-free bridged to NSArray of NSDictionary.
    let arr: &NSArray<NSDictionary<NSString, AnyObject>> = unsafe { &*(&*arr as *const CFArray).cast() };
    arr.firstObject()
}

fn number(info: &NSDictionary<NSString, AnyObject>, key: &NSString) -> Option<f64> {
    Some(info.objectForKey(key)?.downcast::<NSNumber>().ok()?.as_f64())
}

fn cg_rect(info: &NSDictionary<NSString, AnyObject>, key: &NSString) -> Option<CGRect> {
    let d = info.objectForKey(key)?;
    let mut r = CGRect::default();
    // SAFETY: the value is a CGRect dictionary representation (a CFDictionary).
    let d: &CFDictionary = unsafe { &*(&*d as *const AnyObject).cast() };
    unsafe { CGRectMakeWithDictionaryRepresentation(Some(d), &mut r) }.then_some(r)
}

fn on_sample(t: &Tracks, sb: &CMSampleBuffer, kind: SCStreamOutputType) {
    let Some(host) = crate::clock::cm_ns(unsafe { sb.presentation_time_stamp() }) else { return };
    if kind == SCStreamOutputType::Screen {
        let Some(info) = frame_info(sb) else { return };
        // Idle/blank/suspended frames carry no image: only real content goes into the file.
        if number(&info, unsafe { SCStreamFrameInfoStatus }) != Some(SCFrameStatus::Complete.0 as f64) {
            return;
        }
        let Some(pb) = (unsafe { sb.image_buffer() }) else { return };
        if matches!(t.target, Target::Window { .. }) {
            follow_window(t, &info);
        }
        t.video(pb, host);
    } else if kind == SCStreamOutputType::Audio
        && let Some((samples, ch, rate)) = interleaved_f32(sb)
    {
        t.system_audio(host, &samples, ch, rate);
    }
}

/// Window capture: keep the input geometry on the window as it moves or resizes. The content
/// sits at `contentRect` (points in the frame) scaled by `contentScale`; `scaleFactor` is pixels per point.
fn follow_window(t: &Tracks, info: &NSDictionary<NSString, AnyObject>) {
    let (Some(screen), Some(content), Some(cs), Some(sf)) = (
        cg_rect(info, unsafe { SCStreamFrameInfoScreenRect }),
        cg_rect(info, unsafe { SCStreamFrameInfoContentRect }),
        number(info, unsafe { SCStreamFrameInfoContentScale }),
        number(info, unsafe { SCStreamFrameInfoScaleFactor }),
    ) else {
        return;
    };
    if cs <= 0.0 || sf <= 0.0 {
        return;
    }
    let mut g = lock(&t.geometry);
    let scale = cs * sf;
    g.x = screen.origin.x - content.origin.x / cs;
    g.y = screen.origin.y - content.origin.y / cs;
    g.w = t.size.0 as f64 / scale;
    g.h = t.size.1 as f64 / scale;
    g.scale = scale;
}

/// Run `start` with a completion block and wait for it.
fn wait(start: impl FnOnce(&block2::DynBlock<dyn Fn(*mut NSError)>)) -> Result<(), String> {
    let (tx, rx) = mpsc::channel();
    let done = RcBlock::new(move |e: *mut NSError| {
        let _ = tx.send(unsafe { e.as_ref() }.map(ns_error));
    });
    start(&done);
    match rx.recv_timeout(Duration::from_secs(10)) {
        Ok(None) => Ok(()),
        Ok(Some(e)) => Err(e),
        Err(_) => Err(TIMED_OUT.into()),
    }
}

const TIMED_OUT: &str = "Timed out waiting for screen capture";

/// A running SCStream feeding `Tracks`.
pub struct Stream {
    stream: Retained<SCStream>,
    _output: Retained<Output>,
    _queues: Vec<DispatchRetained<DispatchQueue>>,
}

// SAFETY: ScreenCaptureKit takes calls on a stream from any thread, and `stop` consumes it.
unsafe impl Send for Stream {}

impl Stream {
    /// The screen, with its sound when the setup hears it.
    pub fn start(setup: &Setup, tracks: Arc<Tracks>) -> Result<Self, String> {
        Self::open(setup, tracks, false)
    }

    /// The sound of a window's recording alone, from its setup in `prepare`.
    pub fn start_sound(setup: &Setup, tracks: Arc<Tracks>) -> Result<Self, String> {
        Self::open(setup, tracks, true)
    }

    /// `start_sound` again after its display went, on the display that is the main one now.
    pub fn reopen_sound(tracks: Arc<Tracks>) -> Result<Self, String> {
        Self::open(&sound(&*content(false)?)?, tracks, true)
    }

    fn open((filter, config): &Setup, tracks: Arc<Tracks>, sound: bool) -> Result<Self, String> {
        let output = Output::alloc().set_ivars((tracks, sound));
        let output: Retained<Output> = unsafe { msg_send![super(output), init] };
        let delegate = ProtocolObject::from_ref(&*output);
        let stream = unsafe {
            SCStream::initWithFilter_configuration_delegate(SCStream::alloc(), filter, config, Some(delegate))
        };
        let sink = ProtocolObject::from_ref(&*output);
        let mut queues = vec![];
        for (on, kind, label) in [
            (!sound, SCStreamOutputType::Screen, "studio.capture.screen"),
            (unsafe { config.capturesAudio() }, SCStreamOutputType::Audio, "studio.capture.audio"),
        ] {
            if on {
                let queue = DispatchQueue::new(label, None);
                unsafe { stream.addStreamOutput_type_sampleHandlerQueue_error(sink, kind, Some(&queue)) }
                    .map_err(|e| ns_error(&e))?;
                queues.push(queue);
            }
        }
        let started = wait(|done| unsafe { stream.startCaptureWithCompletionHandler(Some(done)) });
        let this = Self { stream, _output: output, _queues: queues };
        match started {
            Ok(()) => Ok(this),
            Err(e) => {
                if e == TIMED_OUT {
                    this.stop(); // it may start late
                }
                Err(format!("Screen capture did not start: {e}"))
            }
        }
    }

    pub fn stop(self) {
        // Errors here mean it already stopped (display gone, window closed): nothing to undo. A
        // stop that never answers may leave the stream running: keep it and its output alive, so
        // a late frame reaches an output whose writers are gone instead of freed memory.
        // ponytail: leaks one stream per stop ScreenCaptureKit never answers; rare, and gone at quit.
        if wait(|done| unsafe { self.stream.stopCaptureWithCompletionHandler(Some(done)) }).is_err_and(|e| e == TIMED_OUT) {
            std::mem::forget(self);
        }
    }
}

/// On-screen app windows, front to back: the picker takes the first one under the mouse.
pub fn windows() -> Result<Vec<Window>, String> {
    let content = content(true)?;
    let own: Vec<i32> = excluded(&content, false).0.iter().map(|a| unsafe { a.processID() }).collect();
    let order = stacking();
    let mut found: Vec<Window> = unsafe { content.windows() }
        .iter()
        .filter_map(|w| unsafe {
            let app = w.owningApplication()?;
            let frame = w.frame();
            if w.windowLayer() != 0
                || !order.contains(&w.windowID())
                || own.contains(&app.processID())
                || frame.size.width < 64.0
                || frame.size.height < 64.0
            {
                return None;
            }
            let name = app.applicationName().to_string();
            let title = w.title().map(|t| t.to_string()).filter(|t| !t.is_empty()).unwrap_or_else(|| name.clone());
            Some(Window {
                id: w.windowID(),
                title,
                app: name,
                bundle_id: app.bundleIdentifier().to_string(),
                frame: rect(frame),
            })
        })
        .collect();
    found.sort_by_key(|w| order.iter().position(|&id| id == w.id));
    Ok(found)
}

/// A still of `r` (points relative to the display's top-left corner) at the display's pixel
/// density, as a Display P3 PNG like the ones macOS takes (sRGB would dull wide-gamut colors), without
/// the cursor. Kept out like in recordings: our own windows (the picker,
/// its tools, the camera bubble) and notification banners.
pub fn screenshot(display_id: u32, r: Rect) -> Result<Vec<u8>, String> {
    grab(display_id, r, png)
}

/// The whole display as `screenshot` sees it, as raw RGBA the picker paints at once: a PNG to
/// encode here and decode there took longer than the capture. `ours`: windows of ours shown just
/// before (the picker's overlays), left out once the window server has them on screen, 100 ms at most.
/// A window ordered in reaches it only after the main thread's turn, and ScreenCaptureKit leaves out
/// only apps with a window on screen when it lists the content: listed sooner, the overlay showed in its
/// own still.
pub fn still(display_id: u32, ours: &[u32]) -> Result<(u32, u32, Vec<u8>), String> {
    for _ in 0..100 {
        let on = stacking();
        if ours.iter().all(|id| on.contains(id)) {
            break;
        }
        std::thread::sleep(Duration::from_millis(1));
    }
    let b = CGDisplayBounds(display_id);
    grab(display_id, Rect { x: 0.0, y: 0.0, w: b.size.width, h: b.size.height }, rgba)
}

/// The display's wallpaper alone, as raw RGBA like `still`: the windows below the desktop icons'
/// level, with no icons, windows, or menu bar. The picker fills an area past the screen's edge with it.
pub fn wallpaper(display_id: u32) -> Result<(u32, u32, Vec<u8>), String> {
    let content = listing(false, true)?;
    let display = find_display(&content, display_id).ok_or("That display is no longer connected.")?;
    let icons = CGWindowLevelForKey(CGWindowLevelKey::DesktopIconWindowLevelKey) as isize;
    let walls: Vec<_> = unsafe { content.windows() }.iter().filter(|w| unsafe { w.windowLayer() } < icons).collect();
    if walls.is_empty() {
        return Err("No wallpaper is on screen.".into());
    }
    let filter = unsafe {
        SCContentFilter::initWithDisplay_includingWindows(SCContentFilter::alloc(), &display, &NSArray::from_retained_slice(&walls))
    };
    let b = CGDisplayBounds(display_id);
    shoot(&filter, &shot_config(&filter, b.size.width, b.size.height), rgba)
}

/// Window `id` alone, like macOS window screenshots: nothing in front of it, clear rounded corners,
/// no shadow or cursor. A `frame` (global points) moves and resizes it there first, as for recording.
pub fn window_screenshot(id: u32, frame: Option<Rect>) -> Result<Vec<u8>, String> {
    let content = content(true)?;
    let window = find_window(&content, id).ok_or("That window is no longer open.")?;
    let r = match frame {
        Some(f) => place_window(id, f)?,
        None => unsafe { window.frame() },
    };
    let filter = unsafe { SCContentFilter::initWithDesktopIndependentWindow(SCContentFilter::alloc(), &window) };
    let config = shot_config(&filter, r.size.width, r.size.height);
    unsafe { config.setIgnoreShadowsSingleWindow(true) };
    shoot(&filter, &config, png)
}

/// Capture `r` of the display, turned into `T` by `encode` on the capture queue.
fn grab<T: Send + 'static>(display_id: u32, r: Rect, encode: fn(&CGImage) -> Option<T>) -> Result<T, String> {
    // On-screen windows only: listing those on every Space took up to seconds on a busy Mac. What it
    // keeps out is on screen (the picker shows its overlays first), or shows only after the capture: an
    // app with no window on screen is not listed, so nothing of it is left out.
    let content = content(true)?;
    let filter = display_filter(&content, display_id, false)?;
    let b = CGDisplayBounds(display_id);
    let x = r.x.clamp(0.0, b.size.width);
    let y = r.y.clamp(0.0, b.size.height);
    let (w, h) = (r.w.min(b.size.width - x), r.h.min(b.size.height - y));
    if w < 1.0 || h < 1.0 {
        return Err("The selected area is empty.".into());
    }
    let config = shot_config(&filter, w, h);
    unsafe { config.setSourceRect(CGRect::new(CGPoint::new(x, y), CGSize::new(w, h))) };
    shoot(&filter, &config, encode)
}

/// A screenshot of `w` x `h` points at the filter's pixel density, in Display P3, without the cursor.
fn shot_config(filter: &SCContentFilter, w: f64, h: f64) -> Retained<SCStreamConfiguration> {
    let scale = unsafe { SCShareableContent::infoForFilter(filter).pointPixelScale() } as f64;
    let scale = if scale > 0.0 { scale } else { 2.0 };
    let config = unsafe { SCStreamConfiguration::new() };
    unsafe {
        config.setWidth((w * scale).round() as usize);
        config.setHeight((h * scale).round() as usize);
        config.setShowsCursor(false);
        config.setCaptureResolution(SCCaptureResolutionType::Best);
        config.setColorSpaceName(kCGColorSpaceDisplayP3);
    }
    config
}

fn shoot<T: Send + 'static>(
    filter: &SCContentFilter,
    config: &SCStreamConfiguration,
    encode: fn(&CGImage) -> Option<T>,
) -> Result<T, String> {
    let (tx, rx) = mpsc::channel();
    let done = RcBlock::new(move |img: *mut CGImage, e: *mut NSError| {
        let out = match unsafe { img.as_ref() } {
            Some(img) => encode(img).ok_or_else(|| "Could not encode the screenshot.".to_string()),
            None => Err(unsafe { e.as_ref() }.map_or("The screenshot failed.".into(), ns_error)),
        };
        let _ = tx.send(out);
    });
    unsafe { SCScreenshotManager::captureImageWithFilter_configuration_completionHandler(filter, config, Some(&done)) };
    rx.recv_timeout(Duration::from_secs(10)).map_err(|_| "Timed out taking the screenshot.".to_string())?
}

fn png(img: &CGImage) -> Option<Vec<u8>> {
    let rep = NSBitmapImageRep::initWithCGImage(NSBitmapImageRep::alloc(), img);
    let data = unsafe { rep.representationUsingType_properties(NSBitmapImageFileType::PNG, &NSDictionary::new()) }?;
    Some(data.to_vec())
}

/// Width, height, and tightly packed RGBA in Display P3 (premultiplied; a screen is opaque).
fn rgba(img: &CGImage) -> Option<(u32, u32, Vec<u8>)> {
    let (w, h) = (CGImage::width(Some(img)), CGImage::height(Some(img)));
    let mut data = vec![0u8; w * h * 4];
    let space = CGColorSpace::with_name(Some(unsafe { kCGColorSpaceDisplayP3 }))?;
    let info = CGImageAlphaInfo::PremultipliedLast.0 | CGImageByteOrderInfo::Order32Big.0;
    let ctx = unsafe { CGBitmapContextCreate(data.as_mut_ptr().cast(), w, h, 8, w * 4, Some(&space), info) }?;
    CGContext::draw_image(Some(&ctx), CGRect::new(CGPoint::ZERO, CGSize::new(w as f64, h as f64)), Some(img));
    drop(ctx);
    Some((w as u32, h as u32, data))
}

#[cfg(test)]
mod tests {
    use super::*;
    use objc2_core_graphics::CGBitmapContextCreateImage;

    /// The picker takes the first listed window under the mouse: a window behind another must come later.
    #[test]
    fn windows_list_front_to_back() {
        if !CGPreflightScreenCaptureAccess() {
            return; // nothing to list here
        }
        let order = stacking();
        let z: Vec<_> = windows().unwrap().iter().map(|w| order.iter().position(|&id| id == w.id)).collect();
        assert!(z.iter().all(Option::is_some) && z.is_sorted(), "{z:?}");
    }

    #[test]
    fn still_pixels_are_packed_rgba() {
        // Like a ScreenCaptureKit image: BGRA (blue = x, green = y, red 200), Display P3, rows padded.
        let (w, h, stride) = (3, 2, 16);
        let mut bgra = vec![7u8; h * stride];
        for (y, x) in (0..h).flat_map(|y| (0..w).map(move |x| (y, x))) {
            bgra[y * stride + x * 4..][..4].copy_from_slice(&[x as u8, y as u8, 200, 255]);
        }
        let space = CGColorSpace::with_name(Some(unsafe { kCGColorSpaceDisplayP3 })).unwrap();
        let info = CGImageAlphaInfo::PremultipliedFirst.0 | CGImageByteOrderInfo::Order32Little.0;
        let ctx = unsafe { CGBitmapContextCreate(bgra.as_mut_ptr().cast(), w, h, 8, stride, Some(&space), info) };
        let img = CGBitmapContextCreateImage(ctx.as_deref()).unwrap();
        let want: Vec<u8> = (0..h).flat_map(|y| (0..w).flat_map(move |x| [200, y as u8, x as u8, 255])).collect();
        assert_eq!(rgba(&img), Some((3, 2, want)));
    }
}
