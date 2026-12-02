# How STKRS looks: Dots

Starky's pick, 2026-12-02, from three directions, after turning down the sticker look ("the aesthetic is NOT working")
and a mix of stickers with dots ("go back to the original dots"). It comes from two references he keeps: the Walter
Marti-Süess 1960 card (coloured dots, thin diagonal strokes, tiny corner text, big empty paper) and a grid of split
circles (one circle, many cuts). The mockups are in his Drive (`Claude/loose-thoughts-mockups/dots-2026-12-02/`); none
are copied here.

## The idea: every scrap is a dot

- **Colour is the shelf** (`ui/logic/dots.mjs`): Clients & calls crimson `#A1062A`, Shoots & looks tangerine `#FF8A3D`,
  Video cobalt `#0A4FD6`, Writing print green `#13803F`, Apps ink `#313D45`, Lists & errands mango `#FFD100`, Ideas teal
  `#14BFA0`. A shelf he or Mother named is slate `#6B7780`.
- **The cut is the kind**: a line is a full dot; a list a thin ring (12% of the size) with its left half filled; a page a
  thick ring (28%). Mango's thin ring is drawn a step darker (`#F2B600`) so it reads on a phone, never with an outline.
- **Pinned**: one 1px ink hairline at 45 degrees through the dot, running past it on both sides.
- **Colour is never the only signal**: the shelf's name is always written beside it, and rows say "2 of 5", "to a shoot",
  "412 words", "today". Every row has words for VoiceOver ("Kit. a list, pinned, 1 of 2").
- Touching dots overprint (`mix-blend-mode: multiply`), like two inks on paper.

## The frame

- Paper `#FAFAF7`, ink `#313D45`, grey `#55616A` for small words. Figtree only (`ui/fonts`, served with the app).
- STKRS in quiet capitals (800, tracked .18em). Wall / Routes in quiet capitals, the open one underlined 1.5px.
- Ring buttons: 44px, a 1.5px ring, a thin line icon (`ui/logic/icons.mjs`), small capitals under them in the scrap.
- Typing happens on a line, not in a box: one 1px rule under the words and a small ring to keep them.
- Never: a black bar, a yellow pill wordmark, tilt, label-maker tape, halftone or grain, wall textures, shadows, glow,
  "Something else" choices, emoji.

## Screens

1. **Wall.** The dot field (52px dots, clustered by shelf, shrinking past about 20 scraps so it stays one block),
   "12 loose / 3 pinned / Wednesday / 2 December" in its bottom right corner. The jot line, with a List switch beside the ring + (a half dot and LIST in quiet
   capitals, underlined while on: the first line becomes the title, each line after it a ring to tick). Rows grouped under shelf
   names in small grey capitals: 20px dot, title 15px 500, a short grey note at the right, at least 44px tall. The key at
   the foot. An empty wall is an empty field with the jot line and one short line of words.
2. **Open scrap.** A 96px dot (76px on the Mac) with small words beside it (kind, progress, where it came from, the
   date), the title 26px 600, a list's items as dots (a thin ring to do, a full dot done and struck through), "What it
   became" as a hairline path (this scrap's dot, then a ring per answer from `ui/logic/became.mjs`, the chosen ones full
   with a bold name), then the ring buttons: Pin, Grow, Move, Done, Bin.
3. **Page.** The same, with the thick ring; body 16px on 25px lines; Grow reads Read (and Write while reading).
4. **Routes.** Per shelf, its moved-on dots in a row; a 1px line from each to a ring on the right for what it became,
   the count in the ring and the name under it. "12 moved on since 1 November", then the latest few.
5. **Options.** Shelves with their dot and count; "In step with your Mac" as two dots joined by a line (a dashed line
   and an empty ring while they are not); Google Keep; the key to the dots.
6. **Mac window.** His windowed frame (taste.md): the app's own bar with four small rings at the top left (close, hide,
   compact with his arrow-into-box glyph, full screen), a 1px ink edge all round, three columns (the field and shelves,
   the wall, the open scrap, which is marked white with a 1px ink edge in the list).

## The icon and the menu bar

Three overlapping dots on paper, printed over each other, the middle one cut like a list (`ui/icon.svg`,
`mac/Glyph.swift`). The menu bar shows a full dot and a list's half dot; a small dot appears above them when sync has
trouble.
