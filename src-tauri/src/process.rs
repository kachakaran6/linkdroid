use std::collections::HashMap;
use std::process::Child;
use std::sync::Mutex;

/// Tracks supervised child processes (e.g. scrcpy mirroring or recording) so they are
/// cleanly terminated on disconnect or application exit.
#[derive(Default)]
pub struct ProcessRegistry {
    processes: Mutex<HashMap<String, Child>>,
}

impl ProcessRegistry {
    pub fn insert(&self, key: String, child: Child) {
        if let Ok(mut guard) = self.processes.lock() {
            if let Some(mut existing) = guard.insert(key, child) {
                let _ = existing.kill();
                let _ = existing.wait();
            }
        }
    }

    pub fn stop(&self, key: &str) -> bool {
        if let Ok(mut guard) = self.processes.lock() {
            if let Some(mut child) = guard.remove(key) {
                let _ = child.kill();
                let _ = child.wait();
                return true;
            }
        }
        false
    }

    #[allow(dead_code)]
    pub fn is_running(&self, key: &str) -> bool {
        if let Ok(mut guard) = self.processes.lock() {
            if let Some(child) = guard.get_mut(key) {
                match child.try_wait() {
                    Ok(None) => return true,
                    _ => {
                        guard.remove(key);
                        return false;
                    }
                }
            }
        }
        false
    }

    pub fn kill_all(&self) {
        if let Ok(mut guard) = self.processes.lock() {
            for (_, mut child) in guard.drain() {
                let _ = child.kill();
                let _ = child.wait();
            }
        }
    }
}
