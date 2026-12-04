// How big the words are in the window (Starky, 2026-12-03: "the font could look small"). The Mac is read from further
// back than a phone, often on a big screen, so the page is drawn a size up: 1.2 times, 1.35 on a screen wider than 2000
// points. View > Bigger Text (Cmd-=), Smaller Text (Cmd--) and Usual Size (Cmd-0) change it, and the choice is kept.
// WebKit's own page zoom does the work, so the page lays itself out for the room it really has.
import AppKit
import WebKit

enum TextSize {
    static let key = "textSize"
    static let steps: [CGFloat] = [1.0, 1.1, 1.2, 1.35, 1.5, 1.7]

    // The size to start at: his own pick if he made one, otherwise by how wide the screen is.
    static func start(for screen: NSScreen?) -> CGFloat {
        let kept = UserDefaults.standard.double(forKey: key)
        if kept > 0 { return CGFloat(kept) }
        return (screen?.frame.width ?? 0) > 2000 ? 1.35 : 1.2
    }

    // One step up or down from where it is now, never past the ends.
    static func step(_ now: CGFloat, by change: Int) -> CGFloat {
        let at = steps.firstIndex { $0 >= now - 0.001 } ?? steps.count - 1
        return steps[max(0, min(steps.count - 1, at + change))]
    }

    static func apply(_ size: CGFloat, to web: WKWebView?, keep: Bool) {
        web?.pageZoom = size
        if keep { UserDefaults.standard.set(Double(size), forKey: key) }
    }

    // The View menu: Bigger Text, Smaller Text, Usual Size.
    static func menu(target: AnyObject, bigger: Selector, smaller: Selector, usual: Selector) -> NSMenuItem {
        let item = NSMenuItem()
        let view = NSMenu(title: "View")
        view.addItem(withTitle: "Bigger Text", action: bigger, keyEquivalent: "=").target = target
        view.addItem(withTitle: "Smaller Text", action: smaller, keyEquivalent: "-").target = target
        view.addItem(withTitle: "Usual Size", action: usual, keyEquivalent: "0").target = target
        item.submenu = view
        return item
    }
}

extension AppDelegate {
    @objc func biggerText() { TextSize.apply(TextSize.step(web.pageZoom, by: 1), to: web, keep: true) }
    @objc func smallerText() { TextSize.apply(TextSize.step(web.pageZoom, by: -1), to: web, keep: true) }
    @objc func usualText() {
        UserDefaults.standard.removeObject(forKey: TextSize.key)
        TextSize.apply(TextSize.start(for: window.screen), to: web, keep: false)
    }
}
