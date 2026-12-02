// Bandwagon's marks: three tape stripes (mustard, orange, red) that run level, drop at 45 degrees and run on, the van's
// stripe and the Olivetti band in one (the same drawing as ui/icon.svg).
//   Menu bar: a template picture (it follows the menu bar's light or dark text). A small dot appears beside it when
//   sync has trouble, so the state never rests on colour.
//   App icon: the stripes in colour on a rounded ink square, with a porthole.
import AppKit

enum Glyph {
    static let ink = NSColor(srgbRed: 0.192, green: 0.239, blue: 0.271, alpha: 1)
    static let mustard = NSColor(srgbRed: 0.914, green: 0.698, blue: 0.231, alpha: 1)
    static let orange = NSColor(srgbRed: 0.933, green: 0.541, blue: 0.235, alpha: 1)
    static let red = NSColor(srgbRed: 0.788, green: 0.271, blue: 0.180, alpha: 1)
    static let cream = NSColor(srgbRed: 0.953, green: 0.902, blue: 0.784, alpha: 1)

    // The stripes on a 64 grid inside box, as in ui/icon.svg: level, a 45 degree drop, level again.
    // colour false: every stripe in one colour (the menu bar's).
    static func mark(in box: NSRect, colour: Bool, width: CGFloat = 5) {
        let u = box.width / 64
        func p(_ x: CGFloat, _ y: CGFloat) -> NSPoint { NSPoint(x: box.minX + x * u, y: box.minY + (64 - y) * u) }
        let colours = [mustard, orange, red]
        for i in 0..<3 {
            let o = CGFloat(i) * 7, k = CGFloat(i) * 3
            let path = NSBezierPath()
            path.move(to: p(-2, 22 + o))
            path.line(to: p(18 - k, 22 + o))
            path.line(to: p(36 - k, 40 + o))
            path.line(to: p(66, 40 + o))
            path.lineWidth = width * u
            path.lineJoinStyle = .miter
            (colour ? colours[i] : NSColor.black).setStroke()
            path.stroke()
        }
    }

    static func menuBar(trouble: Bool) -> NSImage {
        let image = NSImage(size: NSSize(width: 20, height: 20), flipped: false) { rect in
            NSGraphicsContext.saveGraphicsState()
            NSBezierPath(rect: rect).addClip()
            mark(in: rect.offsetBy(dx: 0, dy: 2), colour: false, width: 6)
            NSGraphicsContext.restoreGraphicsState()
            if trouble {
                NSColor.black.setFill()
                NSBezierPath(ovalIn: NSRect(x: rect.maxX - 7, y: rect.maxY - 7, width: 7, height: 7)).fill()
            }
            return true
        }
        image.isTemplate = true
        return image
    }

    // The app icon at one size: ui/icon.svg drawn natively, on the rounded ink square with the porthole.
    static func icon(_ side: CGFloat) -> NSImage {
        NSImage(size: NSSize(width: side, height: side), flipped: false) { rect in
            let box = rect.insetBy(dx: side * 0.09, dy: side * 0.09)
            let u = box.width / 64
            let shape = NSBezierPath(roundedRect: box, xRadius: 14 * u, yRadius: 14 * u)
            ink.setFill()
            shape.fill()
            NSGraphicsContext.saveGraphicsState()
            shape.addClip()
            mark(in: box, colour: true)
            NSGraphicsContext.restoreGraphicsState()
            let port = NSBezierPath(ovalIn: NSRect(x: box.minX + 34 * u, y: box.minY + 32 * u, width: 20 * u, height: 20 * u))
            cream.setFill(); port.fill()
            port.lineWidth = 3 * u
            NSColor(srgbRed: 0.98, green: 0.98, blue: 0.97, alpha: 1).setStroke(); port.stroke()
            NSColor(srgbRed: 0.486, green: 0.773, blue: 0.733, alpha: 1).setFill()
            NSBezierPath(ovalIn: NSRect(x: box.minX + 39 * u, y: box.minY + 37 * u, width: 10 * u, height: 10 * u)).fill()
            return true
        }
    }

    // Writes an iconset folder for iconutil (Setup.command runs the app with --make-icon <folder>).
    static func writeIconset(to folder: String) {
        try? FileManager.default.createDirectory(atPath: folder, withIntermediateDirectories: true)
        for (name, side) in [("16x16", 16), ("16x16@2x", 32), ("32x32", 32), ("32x32@2x", 64), ("128x128", 128), ("128x128@2x", 256),
                             ("256x256", 256), ("256x256@2x", 512), ("512x512", 512), ("512x512@2x", 1024)] {
            let image = icon(CGFloat(side))
            guard let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: side, pixelsHigh: side, bitsPerSample: 8, samplesPerPixel: 4,
                                             hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0) else { continue }
            NSGraphicsContext.saveGraphicsState()
            NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
            image.draw(in: NSRect(x: 0, y: 0, width: side, height: side))
            NSGraphicsContext.restoreGraphicsState()
            try? rep.representation(using: .png, properties: [:])?.write(to: URL(fileURLWithPath: "\(folder)/icon_\(name).png"))
        }
    }
}
