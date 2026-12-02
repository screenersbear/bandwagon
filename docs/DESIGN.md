# How STKRS looks

Every note is a sticker on a wall, drawn in Starky's own language: `Claude/Claude Brain/taste.md` and the STKY
rulebook (`STKY mockup handoff/DESIGN.md`) in Drive. His first draft, built from sticker pictures alone, felt generic
(2026-12-02): this look replaces it.

- **The frame is his.** Figtree only (ui/fonts, OFL), near-white paper `#FAFAF7`, berry blade black `#313D45` for ink,
  dim `#5C666D`, lines `#E1E1DC`. No true black, no shadows, no glow. Ring buttons and thin line icons.
- **Mango leads, berry blade black supports.** The band at the top (the rulebook's main band): 92px of mango with a
  faint grain, four steps fading into the paper, the view's name in light capitals (34px Figtree 300), the STKRS mark
  rising from its bottom edge as a peak, and the label line: the count, a hairline, the day.
- **Quiet headings.** Each shelf is a section title (13px 700 capitals) with a 28px kit mark in the shelf's colour (a
  circle cut in half by its partner colour), its count in dim, a hairline under it. No boxes or tapes around headings.
- **Stickers** (`ui/logic/stickers.mjs`, `ui/styles/stickers.css`): flat fills from his palette (mango, tangerine,
  orchid, print green, cobalt, teal, berry blade, salmon, peach, periwinkle, chartreuse, white) with the rulebook's
  small-text colours. Shapes from his kit that grow with the words: pill, label, oval, ticket, scallop, and the kit's
  notched tag. Edges: a hard white die-cut, a 1.5px ink line, both, or none. The words are Figtree.
- **Print never sits under words.** Halftone (a progression, dots shrinking down) or grain runs as a strip down a
  sticker's right side, in its partner colour, kept clear of the text. Flat is the third choice.
- **Walls** (`ui/styles/walls.css`), per device: paper, notebook (blue hairline rules, a crimson margin line), locker
  (hairline panel seams and vent slots), cork (fine stipple on pale peach), cardboard (hairline flutes), concrete (grey
  stipple). Pale fields, so paper stays the ground.
- **The mark:** a square sticker (radius 2 units) whose bottom right corner has peeled back as a triangle: a square and
  half a square from the kit. Mango with a berry blade black corner on paper is the app icon (`ui/icon.svg`,
  `mac/Glyph.swift`); the menu bar draws it in one colour.
- **Windowed on the Mac**: a 46px berry blade black bar with the four ring buttons, STKRS in thin wide capitals beside
  the mark, the tabs in small bold capitals with a mango line under the one you are on.
