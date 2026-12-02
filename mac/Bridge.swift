// What the page asks of the app (window.webkit.messageHandlers.bandwagon):
//   { window: "close" | "hide" | "full" | "zoom" | "state" }   the four ring buttons and the bar (mac/MainWindow.swift)
//   { compact: true | false }   the small form (mac/CompactWindow.swift)
//   { drag: true }              a press on the bar moves the window
import AppKit
import WebKit

final class Bridge: NSObject, WKScriptMessageHandler {
    var onWindow: ((String, NSWindow?) -> Void)?
    var onCompact: ((Bool) -> Void)?

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }
        if let what = body["window"] as? String { onWindow?(what, message.webView?.window) }
        if let on = body["compact"] as? Bool { onCompact?(on) }
        if body["drag"] as? Bool == true { Bridge.drag(message.webView) }
    }

    // A press on the bar: move the window from that same press, while the button is still down.
    static func drag(_ view: WKWebView?) {
        guard let view = view as? FramedWeb, let window = view.window, let down = view.lastDown,
              down.clickCount == 1, NSEvent.pressedMouseButtons & 1 == 1, !window.styleMask.contains(.fullScreen) else { return }
        window.performDrag(with: down)
    }
}

// The page in a frameless window: it remembers the last press (for dragging) and resizes from its edges.
final class FramedWeb: WKWebView {
    static let EDGE: CGFloat = 8
    private(set) var lastDown: NSEvent?
    var onResized: ((NSWindow, NSRect) -> Void)?

    override func mouseDown(with event: NSEvent) {
        lastDown = event
        let at = convert(event.locationInWindow, from: nil)
        let e = FramedWeb.EDGE
        var sides: [NSRectEdge] = []
        if at.x < e { sides.append(.minX) }
        if at.x > bounds.width - e { sides.append(.maxX) }
        let top = isFlipped ? at.y < e : at.y > bounds.height - e
        let bottom = isFlipped ? at.y > bounds.height - e : at.y < e
        if top { sides.append(.maxY) }
        if bottom { sides.append(.minY) }
        guard let window, !sides.isEmpty, !window.styleMask.contains(.fullScreen) else { return super.mouseDown(with: event) }
        let before = window.frame
        resize(window, sides: sides)
        if window.frame != before { onResized?(window, before) }
    }

    private func resize(_ window: NSWindow, sides: [NSRectEdge]) {
        let start = NSEvent.mouseLocation, from = window.frame, least = window.minSize
        while let event = window.nextEvent(matching: [.leftMouseDragged, .leftMouseUp]) {
            let now = NSEvent.mouseLocation
            let dx = now.x - start.x, dy = now.y - start.y
            var frame = from
            if sides.contains(.maxX) { frame.size.width = max(least.width, from.width + dx) }
            if sides.contains(.minX) { frame.size.width = max(least.width, from.width - dx); frame.origin.x = from.maxX - frame.width }
            if sides.contains(.maxY) { frame.size.height = max(least.height, from.height + dy) }
            if sides.contains(.minY) { frame.size.height = max(least.height, from.height - dy); frame.origin.y = from.maxY - frame.height }
            window.setFrame(frame, display: true)
            if event.type == .leftMouseUp { break }
        }
    }
}
