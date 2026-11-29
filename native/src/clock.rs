//! The one master clock. Every source (screen, camera, mic, system audio, input events)
//! stamps samples with host time and converts through here, so all tracks share source time.

use std::sync::Mutex;

use objc2_core_media::{CMTime, CMTimeFlags};

unsafe extern "C" {
    fn mach_absolute_time() -> u64;
    fn mach_timebase_info(info: *mut [u32; 2]) -> i32;
}

/// Host time in nanoseconds (same clock as CMClockGetHostTimeClock and CGEvent timestamps).
pub fn now_ns() -> u64 {
    host_to_ns(unsafe { mach_absolute_time() })
}

/// Convert mach absolute time ticks to nanoseconds.
pub fn host_to_ns(ticks: u64) -> u64 {
    let mut tb = [0u32; 2];
    unsafe { mach_timebase_info(&mut tb) };
    (ticks as u128 * tb[0] as u128 / tb[1] as u128) as u64
}

/// Nanoseconds of a CoreMedia timestamp on the host clock (ScreenCaptureKit, AVCapture). None when invalid.
pub fn cm_ns(t: CMTime) -> Option<u64> {
    if !t.flags.contains(CMTimeFlags::Valid) || t.timescale <= 0 || t.value < 0 {
        return None;
    }
    Some((t.value as i128 * 1_000_000_000 / t.timescale as i128) as u64)
}

/// Session clock: source time 0 = recording start, paused intervals removed.
/// One lock, so a sample stamped while another thread pauses or resumes sees all of a change or none of it.
pub struct SessionClock(Mutex<Clock>);

#[derive(Clone, Copy)]
struct Clock {
    /// Host ns of source time 0; 0 = not started.
    start: u64,
    /// Host ns removed by pauses so far.
    paused: u64,
    /// Host ns the current pause began; 0 = running.
    at: u64,
    /// Host window [from, to) of the last pause that ended.
    last: (u64, u64),
}

impl SessionClock {
    pub const fn new() -> Self {
        Self(Mutex::new(Clock { start: 0, paused: 0, at: 0, last: (0, 0) }))
    }
    fn lock(&self) -> std::sync::MutexGuard<'_, Clock> {
        self.0.lock().unwrap_or_else(|e| e.into_inner())
    }
    pub fn start(&self, start_ns: u64) {
        *self.lock() = Clock { start: start_ns, paused: 0, at: 0, last: (0, 0) };
    }
    pub fn pause(&self, at_ns: u64) {
        let mut c = self.lock();
        if c.at == 0 {
            c.at = at_ns;
        }
    }
    pub fn resume(&self, at_ns: u64) {
        let mut c = self.lock();
        if c.at != 0 {
            let to = at_ns.max(c.at);
            c.paused += to - c.at;
            c.last = (c.at, to);
            c.at = 0;
        }
    }
    /// Source time in seconds for a host time in ns. None before start and for a sample captured
    /// in a pause, also one that a device delivers after the resume.
    pub fn source_secs(&self, host_ns: u64) -> Option<f64> {
        let c = *self.lock();
        let (from, to) = c.last;
        if c.start == 0 || host_ns < c.start || (c.at != 0 && host_ns >= c.at) || (from..to).contains(&host_ns) {
            return None;
        }
        // Captured before the last pause, delivered after it: that pause comes later on its timeline.
        // ponytail: one window remembered; a sample delivered more than a whole pause late maps early.
        let removed = if host_ns < from { c.paused - (to - from) } else { c.paused };
        Some((host_ns - c.start).saturating_sub(removed) as f64 / 1e9)
    }
}

/// The clock of the current recording session, shared by every capture module.
pub static SESSION: SessionClock = SessionClock::new();

/// Tests that start or stop SESSION, or encode video, run one at a time, whatever module they are in.
/// CI's macOS VMs fail every encoder at once ("The operation could not be completed") when several
/// tests encode side by side; one Mac recording screen and camera encodes two streams, not five.
#[cfg(test)]
pub fn serial() -> std::sync::MutexGuard<'static, ()> {
    static LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());
    LOCK.lock().unwrap_or_else(|e| e.into_inner())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn pauses_are_removed() {
        let c = SessionClock::new();
        c.start(1_000_000_000);
        assert_eq!(c.source_secs(2_000_000_000), Some(1.0));
        c.pause(2_000_000_000);
        assert_eq!(c.source_secs(2_500_000_000), None);
        assert_eq!(c.source_secs(1_900_000_000), Some(0.9), "captured before the pause, delivered in it");
        c.resume(3_000_000_000);
        assert_eq!(c.source_secs(4_000_000_000), Some(2.0));
        // Late deliveries keep their place: in the pause dropped, before it at its own time.
        assert_eq!(c.source_secs(2_400_000_000), None);
        assert_eq!(c.source_secs(1_900_000_000), Some(0.9));
        assert_eq!(c.source_secs(3_000_000_000), Some(1.0));
    }
}
