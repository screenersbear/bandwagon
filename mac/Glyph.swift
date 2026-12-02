// STKRS' marks: three stickers stuck on top of each other (the same drawing as ui/icon.svg): a cobalt scalloped badge
// at the back, a yellow pill across it, a tomato dot on top, each with a white die-cut edge.
//   Menu bar: a template picture (it follows the menu bar's light or dark text): the pill with the dot stuck on its
//   corner, a clear gap round the dot as its cut. A small dot appears beside it when sync has trouble, so the state
//   never rests on colour.
//   App icon: the three stickers in colour on a rounded black square.
import AppKit

enum Glyph {
    static let black = NSColor(srgbRed: 0.106, green: 0.106, blue: 0.106, alpha: 1)
    static let cobalt = NSColor(srgbRed: 0.137, green: 0.263, blue: 0.769, alpha: 1)
    static let yellow = NSColor(srgbRed: 0.949, green: 0.761, blue: 0.188, alpha: 1)
    static let tomato = NSColor(srgbRed: 0.910, green: 0.263, blue: 0.169, alpha: 1)

    // A point on the 64 grid inside box (y runs down, as in the SVG).
    static func at(_ box: NSRect, _ x: CGFloat, _ y: CGFloat) -> NSPoint {
        let u = box.width / 64
        return NSPoint(x: box.minX + x * u, y: box.minY + (64 - y) * u)
    }

    static func circle(_ box: NSRect, _ x: CGFloat, _ y: CGFloat, _ r: CGFloat) -> NSBezierPath {
        let u = box.width / 64, c = at(box, x, y)
        return NSBezierPath(ovalIn: NSRect(x: c.x - r * u, y: c.y - r * u, width: 2 * r * u, height: 2 * r * u))
    }

    // The scalloped badge: a circle with twelve bumps round it. grow: how much wider (for the white cut).
    static func scallop(_ box: NSRect, grow: CGFloat) -> [NSBezierPath] {
        var paths = [circle(box, 22, 24, 13 + grow)]
        for i in 0..<12 {
            let a = 2 * CGFloat.pi * CGFloat(i) / 12
            paths.append(circle(box, 22 + 13 * cos(a), 24 + 13 * sin(a), 4.2 + grow))
        }
        return paths
    }

    // The pill, tilted 14 degrees up to the right about (35, 40). x, y, w, h, r on the 64 grid.
    static func pill(_ box: NSRect, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ r: CGFloat) -> NSBezierPath {
        let u = box.width / 64
        let corner = at(box, x, y + h)
        let path = NSBezierPath(roundedRect: NSRect(x: corner.x, y: corner.y, width: w * u, height: h * u), xRadius: r * u, yRadius: r * u)
        let pivot = at(box, 35, 40)
        var turn = AffineTransform(translationByX: pivot.x, byY: pivot.y)
        turn.rotate(byDegrees: 14)
        turn.translate(x: -pivot.x, y: -pivot.y)
        path.transform(using: turn)
        return path
    }

    static func menuBar(trouble: Bool) -> NSImage {
        let image = NSImage(size: NSSize(width: 20, height: 20), flipped: false) { rect in
            let box = rect.insetBy(dx: -2, dy: -2)
            NSColor.black.setFill()
            pill(box, 10, 30, 44, 18, 9).fill()
            let context = NSGraphicsContext.current
            context?.compositingOperation = .clear
            circle(box, 47, 21, 12).fill()
            context?.compositingOperation = .sourceOver
            circle(box, 47, 21, 8.5).fill()
            if trouble {
                NSBezierPath(ovalIn: NSRect(x: rect.minX, y: rect.maxY - 6, width: 6, height: 6)).fill()
            }
            return true
        }
        image.isTemplate = true
        return image
    }

    // The app icon at one size: ui/icon.svg drawn natively, on the rounded black square.
    static func icon(_ side: CGFloat) -> NSImage {
        NSImage(size: NSSize(width: side, height: side), flipped: false) { rect in
            let box = rect.insetBy(dx: side * 0.09, dy: side * 0.09)
            let u = box.width / 64
            black.setFill()
            NSBezierPath(roundedRect: box, xRadius: 14 * u, yRadius: 14 * u).fill()
            NSColor.white.setFill(); scallop(box, grow: 2.6).forEach { $0.fill() }
            cobalt.setFill(); scallop(box, grow: 0).forEach { $0.fill() }
            NSColor.white.setFill(); pill(box, 12, 29, 46, 22, 11).fill()
            yellow.setFill(); pill(box, 15, 32, 40, 16, 8).fill()
            NSColor.white.setFill(); circle(box, 47, 19, 10.5).fill()
            tomato.setFill(); circle(box, 47, 19, 8).fill()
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
