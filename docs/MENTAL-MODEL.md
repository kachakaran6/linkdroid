# MENTAL MODEL — Understand DroidFlow Without Losing Control

## The simple idea

The Android phone is the source of the screen. The Windows laptop is the viewer and controller. The USB cable is the connection between them.

## Five parts

1. **Device discovery:** Windows asks ADB which Android devices are connected.
2. **Permission:** The phone owner approves USB debugging for this computer.
3. **Mirroring engine:** A scrcpy-compatible process captures and encodes the phone display, then sends the stream through the USB connection.
4. **Windows presentation:** DroidFlow decodes and displays the stream in a normal desktop window.
5. **Control and capture:** Mouse/keyboard events can travel back to the phone. Screenshots and recordings are saved locally when the user requests them.

## What React does and does not do

React draws the interface: connect buttons, status, toolbars, settings and meeting controls. It should not own the USB protocol or decode every video frame.

## Why the phone window is useful in meetings

A meeting app can share the DroidFlow window, or the user can share the Windows desktop containing both laptop content and the phone window. DroidFlow does not magically merge two physical monitors into one meeting source.

## What is hard

- Different Android manufacturers and USB drivers behave differently.
- USB debugging must be authorized.
- Video must remain smooth without blocking the UI.
- Audio is not universally available.
- Some protected screens deliberately prevent capture.
- Floating windows, DPI scaling and multi-monitor layouts need Windows testing.

## Product rule

Prove the USB connection and stable mirroring first. Then add the polished meeting experience. Advanced features must be demonstrated on real devices before being promised.
