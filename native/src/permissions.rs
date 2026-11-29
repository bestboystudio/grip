//! Owner: capture. macOS privacy permissions: status, just-in-time requests, the System Settings
//! pane for each, and the one-line reason shown when one is missing.
#![cfg_attr(test, allow(dead_code))] // napi exports are only referenced from JS

use std::sync::Mutex;
use std::time::Duration;

use block2::RcBlock;
use napi_derive::napi;
use objc2::runtime::Bool;
use objc2_app_kit::{NSRunningApplication, NSWorkspace};
use objc2_av_foundation::{AVAuthorizationStatus, AVCaptureDevice, AVMediaTypeAudio, AVMediaTypeVideo};
use objc2_core_foundation::{CFBoolean, CFDictionary, CFString};
use objc2_core_graphics::{CGPreflightScreenCaptureAccess, CGRequestScreenCaptureAccess};
use objc2_foundation::{NSString, NSURL};

use crate::capture::Rect;

#[napi(string_enum = "camelCase")]
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Permission {
    Screen,
    Accessibility,
    Microphone,
    Camera,
}

#[napi(string_enum = "camelCase")]
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum PermissionStatus {
    Granted,
    Denied,
    NotDetermined,
    Restricted,
}

#[link(name = "ApplicationServices", kind = "framework")]
unsafe extern "C" {
    fn AXIsProcessTrusted() -> u8;
    fn AXIsProcessTrustedWithOptions(options: &CFDictionary) -> u8;
    static kAXTrustedCheckOptionPrompt: &'static CFString;
}

/// The one-line reason shown when `kind` is missing.
pub fn missing(kind: Permission) -> &'static str {
    match kind {
        Permission::Screen => {
            "Grip needs Screen Recording permission. Turn it on in System Settings > Privacy & Security > Screen & System Audio Recording."
        }
        Permission::Accessibility => {
            "Grip needs Accessibility permission. Turn it on in System Settings > Privacy & Security > Accessibility."
        }
        Permission::Microphone => {
            "Grip needs Microphone permission. Turn it on in System Settings > Privacy & Security > Microphone."
        }
        Permission::Camera => {
            "Grip needs Camera permission. Turn it on in System Settings > Privacy & Security > Camera."
        }
    }
}

fn av_status(video: bool) -> PermissionStatus {
    let Some(media) = (unsafe { if video { AVMediaTypeVideo } else { AVMediaTypeAudio } }) else {
        return PermissionStatus::Restricted;
    };
    match unsafe { AVCaptureDevice::authorizationStatusForMediaType(media) } {
        AVAuthorizationStatus::Authorized => PermissionStatus::Granted,
        AVAuthorizationStatus::Denied => PermissionStatus::Denied,
        AVAuthorizationStatus::Restricted => PermissionStatus::Restricted,
        _ => PermissionStatus::NotDetermined,
    }
}

fn granted(yes: bool) -> PermissionStatus {
    if yes { PermissionStatus::Granted } else { PermissionStatus::Denied }
}

/// Current status. Screen Recording and Accessibility cannot tell "never asked" from "denied".
#[napi]
pub fn permission_status(kind: Permission) -> PermissionStatus {
    match kind {
        Permission::Screen => granted(CGPreflightScreenCaptureAccess()),
        Permission::Accessibility => granted(unsafe { AXIsProcessTrusted() } != 0),
        Permission::Microphone => av_status(false),
        Permission::Camera => av_status(true),
    }
}

/// How long a request waits for the user to answer the camera or microphone dialog.
const ANSWER: Duration = Duration::from_secs(60);

/// Ask for `kind` (the system prompt appears only the first time) and return the new status.
/// Screen Recording and Accessibility return at once; the camera and the microphone return with
/// the user's answer, or after a minute still notDetermined, and a later answer shows in
/// `permissionStatus`. No thread waits meanwhile. If it stays denied, send the user to
/// `openPermissionSettings`.
#[napi]
pub async fn request_permission(kind: Permission) -> napi::Result<PermissionStatus> {
    if let Some(answer) = request(kind) {
        let _ = napi::tokio::time::timeout(ANSWER, answer).await;
    }
    Ok(permission_status(kind))
}

/// Show the system prompt for `kind`. For the camera and the microphone, the receiver hears the answer.
fn request(kind: Permission) -> Option<napi::tokio::sync::oneshot::Receiver<()>> {
    match kind {
        Permission::Screen => {
            CGRequestScreenCaptureAccess();
            None
        }
        Permission::Accessibility => {
            let prompt = CFDictionary::from_slices(&[unsafe { kAXTrustedCheckOptionPrompt }], &[CFBoolean::new(true)]);
            unsafe { AXIsProcessTrustedWithOptions(prompt.as_ref()) };
            None
        }
        Permission::Microphone | Permission::Camera => {
            let video = kind == Permission::Camera;
            if av_status(video) != PermissionStatus::NotDetermined {
                return None;
            }
            let media = unsafe { if video { AVMediaTypeVideo } else { AVMediaTypeAudio } }?;
            let (tx, rx) = napi::tokio::sync::oneshot::channel();
            let tx = Mutex::new(Some(tx));
            let done = RcBlock::new(move |_: Bool| {
                if let Some(tx) = crate::lock(&tx).take() {
                    let _ = tx.send(());
                }
            });
            unsafe { AVCaptureDevice::requestAccessForMediaType_completionHandler(media, &done) };
            Some(rx)
        }
    }
}

/// Open the System Settings pane where the user turns `kind` on.
#[napi]
pub fn open_permission_settings(kind: Permission) -> napi::Result<()> {
    let pane = match kind {
        Permission::Screen => "Privacy_ScreenCapture",
        Permission::Accessibility => "Privacy_Accessibility",
        Permission::Microphone => "Privacy_Microphone",
        Permission::Camera => "Privacy_Camera",
    };
    let url = format!("x-apple.systempreferences:com.apple.preference.security?{pane}");
    let url =
        NSURL::URLWithString(&NSString::from_str(&url)).ok_or_else(|| napi::Error::from_reason("Bad settings URL"))?;
    if NSWorkspace::sharedWorkspace().openURL(&url) {
        Ok(())
    } else {
        Err(napi::Error::from_reason("Could not open System Settings"))
    }
}

#[napi(object)]
pub struct SettingsWindow {
    /// Its frontmost window (global points), when one is on screen.
    pub frame: Option<Rect>,
    /// Another app is in front: neither System Settings nor Grip is active.
    pub covered: bool,
}

/// System Settings' window, or nothing when System Settings is not running.
#[napi]
pub fn settings_window() -> Option<SettingsWindow> {
    let id = NSString::from_str("com.apple.systempreferences");
    let app = NSRunningApplication::runningApplicationsWithBundleIdentifier(&id).firstObject()?;
    let frame = crate::capture::sck::front_window(app.processIdentifier())
        .map(|r| Rect { x: r.origin.x, y: r.origin.y, w: r.size.width, h: r.size.height });
    let covered = !app.isActive() && !NSRunningApplication::currentApplication().isActive();
    Some(SettingsWindow { frame, covered })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_status_answers_and_every_reason_is_one_line() {
        for kind in [Permission::Screen, Permission::Accessibility, Permission::Microphone, Permission::Camera] {
            let _ = permission_status(kind); // must not prompt, block, or crash without TCC grants
            let m = missing(kind);
            assert!(!m.contains('\n') && m.ends_with('.') && m.contains("System Settings"), "{m}");
        }
        let _ = settings_window(); // needs no permission
    }
}
