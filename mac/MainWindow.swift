// Bandwagon's own window (taste.md, windowed mode): no macOS frame out of full screen. It is see-through with rounded
// corners, and the page draws its ink bar (the four ring buttons) and the thin ink edge. In full screen the corners go
// square and the page drops its frame. Shrinking it past WindowForm.shrink turns it into the small form.
import AppKit
import WebKit

final class MainWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }

    init(size: NSSize) {
        super.init(contentRect: NSRect(origin: .zero, size: size), styleMask: [.borderless, .resizable, .miniaturizable],
                   backing: .buffered, defer: false)
        isOpaque = false
        backgroundColor = .clear
        hasShadow = true
        collectionBehavior = [.fullScreenPrimary]
    }
}

enum WindowForm {
    static let shrink = NSSize(width: 640, height: 460) // smaller than this, either way: the small form
    static let corner: CGFloat = 12 // the page's --frame-r
    static func small(_ size: NSSize) -> Bool { size.width < shrink.width || size.height < shrink.height }
    static func grows(_ size: NSSize) -> Bool { size.width >= shrink.width }
    static func round(_ view: NSView, full: Bool) {
        view.wantsLayer = true
        view.layer?.cornerRadius = full ? 0 : corner
        view.layer?.masksToBounds = true
    }
}

extension AppDelegate {
    // The page's bar. pressed: the window the press was in (the main window or the small form).
    func windowAction(_ what: String, in pressed: NSWindow?) {
        let small = pressed != nil && pressed === compact.panel
        switch what {
        case "close": small ? closeSmall() : window.close()
        case "hide": small ? NSApp.hide(nil) : window.miniaturize(nil)
        case "full": fullScreen()
        case "zoom":
            switch UserDefaults.standard.string(forKey: "AppleActionOnDoubleClick") ?? "Fill" {
            case "Minimize": small ? NSApp.hide(nil) : window.miniaturize(nil)
            case "None": break
            default: if !small { window.zoom(nil) }
            }
        default: tellFull()
        }
    }

    // Closing the small form leaves Bandwagon in the menu bar, as closing the window does.
    func closeSmall() {
        compact.panel?.orderOut(nil)
        NSApp.setActivationPolicy(.accessory)
    }

    func tellFull() {
        let full = window.styleMask.contains(.fullScreen)
        WindowForm.round(web, full: full && !compact.on)
        web.evaluateJavaScript("window.bwFull && window.bwFull(\(full && !compact.on))", completionHandler: nil)
    }

    func fullScreen() {
        guard compact.on else { return window.toggleFullScreen(nil) }
        pageCompact(false)
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { [weak self] in
            guard let self, !self.compact.on, !self.window.styleMask.contains(.fullScreen) else { return }
            self.window.toggleFullScreen(nil)
        }
    }

    func windowDidEnterFullScreen(_ note: Notification) { tellFull() }
    func windowDidExitFullScreen(_ note: Notification) { tellFull() }

    // A resize by the edge ended: the window shrunk past the line becomes the small form (keeping its own size for
    // later); the small form grown past it becomes the window at its top left.
    func resized(_ resizedWindow: NSWindow, from before: NSRect) {
        let corner = NSPoint(x: resizedWindow.frame.minX, y: resizedWindow.frame.maxY)
        if resizedWindow === window, !compact.on, WindowForm.small(resizedWindow.frame.size) {
            window.setFrame(before, display: false)
            compact.corner = corner
            pageCompact(true)
        } else if resizedWindow === compact.panel, compact.on, WindowForm.grows(resizedWindow.frame.size) {
            resizedWindow.setFrame(before, display: false)
            var frame = window.frame
            frame.origin = NSPoint(x: corner.x, y: corner.y - frame.height)
            window.setFrame(frame, display: false)
            pageCompact(false)
        }
    }
}
