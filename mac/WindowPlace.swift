// EVERY WINDOW OPENS ON SCREEN (from shakusky-brain, Build 35). macOS puts a window back where it was saved, even when that
// place is now partly or wholly off every screen: a second display that is gone, a Mac with a smaller screen, a
// window dragged past the edge. Each window the app opens (the main window; the small form keeps its own
// clamp, CompactMode.frame) is pulled back fully onto a screen's visible part (not under the menu bar or the Dock):
// the one the main window is on, else the one it overlaps most, else the main screen. It keeps its size if that
// fits, else it is made to fit. Checked by tools/window-place-check.swift.
import AppKit

enum WindowPlace {
    // frame: where it would open. screens: every screen's visibleFrame, the main screen first. near: the main
    // window's frame (its screen wins), or nil for the main window itself.
    static func onScreen(_ frame: NSRect, screens: [NSRect], near: NSRect? = nil) -> NSRect {
        guard let first = screens.first else { return frame }
        let most = { (target: NSRect) -> NSRect? in
            screens.filter { $0.intersects(target) }.max { $0.intersection(target).area < $1.intersection(target).area }
        }
        let area = near.flatMap(most) ?? most(frame) ?? first
        let size = NSSize(width: min(frame.width, area.width), height: min(frame.height, area.height))
        let x = min(max(frame.minX, area.minX), area.maxX - size.width)
        let y = min(max(frame.minY, area.minY), area.maxY - size.height)
        return NSRect(x: x, y: y, width: size.width, height: size.height)
    }

    // The window, pulled back on when it is not fully on a screen. Full screen windows are left to macOS.
    static func pullOn(_ window: NSWindow, near main: NSWindow? = nil) {
        guard !window.styleMask.contains(.fullScreen) else { return }
        let fixed = onScreen(window.frame, screens: NSScreen.screens.map(\.visibleFrame), near: main?.frame)
        if fixed != window.frame { window.setFrame(fixed, display: false) }
    }
}

extension NSRect {
    var area: CGFloat { isNull || isEmpty ? 0 : width * height }
}
