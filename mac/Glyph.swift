// STKRS' mark, built from Starky's shape kit on its 24 grid (the same drawing as ui/icon.svg and MARK in
// ui/logic/icons.mjs): a square sticker, radius 2, whose bottom right corner has peeled back as a triangle.
//   Menu bar: a template picture (it follows the menu bar's light or dark text): the sticker filled, its peeled corner
//   drawn as an outline. A small dot appears beside it when sync has trouble, so the state never rests on colour.
//   App icon: the mango sticker with its berry blade black corner on near-white paper with a thin ink edge.
import AppKit

enum Glyph {
    static let ink = NSColor(srgbRed: 0.192, green: 0.239, blue: 0.271, alpha: 1)
    static let paper = NSColor(srgbRed: 0.980, green: 0.980, blue: 0.969, alpha: 1)
    static let mango = NSColor(srgbRed: 1.0, green: 0.820, blue: 0.0, alpha: 1)

    // A point of the mark's 24 grid placed in box (y runs down, as in the SVG).
    static func at(_ box: NSRect, _ x: CGFloat, _ y: CGFloat) -> NSPoint {
        let u = box.width / 24
        return NSPoint(x: box.minX + x * u, y: box.minY + (24 - y) * u)
    }

    // The sticker without its peeled corner: the square's outline with three round corners and the corner cut.
    static func body(_ box: NSRect) -> NSBezierPath {
        let u = box.width / 24
        let path = NSBezierPath()
        path.move(to: at(box, 2, 0))
        path.line(to: at(box, 22, 0))
        path.appendArc(withCenter: at(box, 22, 2), radius: 2 * u, startAngle: 90, endAngle: 0, clockwise: true)
        path.line(to: at(box, 24, 14))
        path.line(to: at(box, 14, 24))
        path.line(to: at(box, 2, 24))
        path.appendArc(withCenter: at(box, 2, 22), radius: 2 * u, startAngle: 270, endAngle: 180, clockwise: true)
        path.line(to: at(box, 0, 2))
        path.appendArc(withCenter: at(box, 2, 2), radius: 2 * u, startAngle: 180, endAngle: 90, clockwise: true)
        path.close()
        return path
    }

    // The peeled corner: half a square, folded over.
    static func flap(_ box: NSRect) -> NSBezierPath {
        let path = NSBezierPath()
        path.move(to: at(box, 14, 14))
        path.line(to: at(box, 24, 14))
        path.line(to: at(box, 14, 24))
        path.close()
        return path
    }

    static func menuBar(trouble: Bool) -> NSImage {
        let image = NSImage(size: NSSize(width: 20, height: 20), flipped: false) { rect in
            let box = rect.insetBy(dx: 2, dy: 2)
            NSColor.black.setFill()
            NSColor.black.setStroke()
            let sticker = body(box)
            sticker.fill()
            let corner = flap(box.insetBy(dx: 0.6, dy: 0.6))
            corner.lineWidth = 1.2
            corner.lineJoinStyle = .round
            corner.stroke()
            if trouble {
                NSBezierPath(ovalIn: NSRect(x: rect.maxX - 5, y: rect.maxY - 5, width: 5, height: 5)).fill()
            }
            return true
        }
        image.isTemplate = true
        return image
    }

    // The app icon at one size: ui/icon.svg drawn natively.
    static func icon(_ side: CGFloat) -> NSImage {
        NSImage(size: NSSize(width: side, height: side), flipped: false) { rect in
            let tile = rect.insetBy(dx: side * 0.09, dy: side * 0.09)
            let u = tile.width / 64
            let ground = NSBezierPath(roundedRect: tile, xRadius: 13 * u, yRadius: 13 * u)
            paper.setFill(); ground.fill()
            ground.lineWidth = 2 * u
            ink.setStroke(); ground.stroke()
            let box = NSRect(x: tile.minX + 14 * u, y: tile.minY + 14 * u, width: 36 * u, height: 36 * u)
            mango.setFill(); body(box).fill()
            ink.setFill(); flap(box).fill()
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
