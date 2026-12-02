# How STKRS looks

Starky's pick, 2026-12-02, from eight sticker references (a Miffy oval stamp, a die-cut logo sheet, yellow halftone
pills, Risograph cards, football stickers, pill tape, a scalloped white die-cut with a dark line, letter stickers). The
pictures stay with him; none are copied here.

- **Every scrap is a sticker on a wall.** Shape, colour and edge live in `ui/logic/stickers.mjs` and are saved in the
  scrap's header (`sticker`, `color`, `edge`); anything he leaves alone is chosen from the shelf (colour) and kind
  (shape). `ui/styles/stickers.css` draws them in three layers: the tilt, the cut, the printed face.
- **Shapes are soft and grow with the words**: pill, label, oval, ticket (a notch each side, a perforation), cloud (a
  scalloped edge of even bumps at any size), badge (a dashed stamp line inside). Nothing as dramatic as the references,
  so text always fits.
- **Edges**: a thick white die-cut, a thin dark line, both, or none, drawn as hard outlines that follow any shape.
  Never a blur or a glow; one hairline lift under each sticker.
- **Print**: flat inks (yellow `#F2C230`, tomato `#E8432B`, orange, pink, lime, green, cobalt `#2343C4`, sky, brown,
  cream, white, black). Halftone dots gather toward one corner, or paper grain, or smooth: his pick per device.
- **Walls** (`ui/styles/walls.css`), his pick per device: painted wall (the default), locker, notebook, corkboard,
  cardboard, concrete. All CSS gradients plus one tiny inline noise picture; no image files.
- **Shelves** are strips of label-maker tape in the shelf's colour, raised letters, zigzag ends. The count of loose
  scraps is a round tomato sticker. Pinned scraps get a piece of masking tape across the top.
- **Type**: a heavy rounded face (the Mac's own rounded system font) for anything printed on a sticker; Helvetica for
  reading. No font files are downloaded.
- **Chrome**: a black bar, the STKRS wordmark as a yellow pill sticker stuck on at a slant. The open scrap and Settings
  are warm white paper. Routes keeps its Olivetti bands in the sticker inks.
- **Icon**: three stickers stuck on each other (cobalt scalloped badge, yellow pill, tomato dot) on black, the same
  drawing in `ui/icon.svg` and `mac/Glyph.swift`. The menu bar shows the pill with the dot.
- **Windowed on the Mac**: the app draws its own black bar with four ring buttons and a thin edge (taste.md). The phone
  gets the bar only.
