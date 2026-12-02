# STKRS

(The repo, the notes repo and the notes folder keep their first name, Bandwagon; everything he sees is STKRS.)

One place for loose thoughts. A scrap starts as a sticker on a wall (a line, a list, a pin) and can grow into a full page.
It sorts itself onto a shelf, remembers what it turned into (a shoot, a video, a newsletter, a client job), and gets
checked off once it has moved on. It replaces Google Keep and OneNote for loose ideas.

- **The wall.** Every loose scrap is a sticker, stuck up under its shelf's strip of label-maker tape: Clients & calls,
  Shoots & looks, Video, Writing, Apps, Lists & errands, Ideas. Pinned scraps sit up front with tape across the top.
  Type in the jot box and press Return: it is kept and sorted.
- **Stickers.** Each scrap picks its own sticker (a line is a pill, a list a ticket, a page a badge, coloured by its
  shelf), and he can restick it: six shapes that grow with the words (pill, label, oval, ticket, cloud, badge), twelve
  print colours, and an edge (white die-cut, dark line, both, or none). The picks are saved in the scrap's header.
- **Walls and print.** Settings picks the wall (painted wall, locker, notebook, corkboard, cardboard, concrete) and the
  print texture on the stickers (halftone, paper grain, smooth), per device.
- **A scrap.** Opens as a sheet. Write, tick a list, pin it, grow it into a page (with a reading view), move it to
  another shelf, restick it, say what it became, check it off, or throw it away (press twice).
- **Routes.** Bands run from each shelf to what its scraps became, and the scraps checked off are listed under them.
- **Sorting.** Plain word rules (`ui/logic/sort.mjs`), no AI. A shelf picked by you or by Mother is never moved again.
- **Google Keep.** Settings (Mac or phone) takes a Google Takeout Keep folder and brings every note in, once.

## Where the notes live (and where they never go)

Every scrap is a plain markdown file in `~/Documents/Bandwagon/scraps/`, which is a copy of the **private** repo
`screenersbear/bandwagon-scraps`. This repo (`bandwagon`) is public and holds **code only**. No note is ever
committed here, and the reference pictures stay in Drive. How the phone and the Mac stay in step: [docs/SYNC.md](docs/SYNC.md).

## On the Mac

Double-click `Setup.command` (App Hub runs it by itself after every merged change). It:

1. Makes `~/Documents/Bandwagon` a private copy of `bandwagon-scraps` (any scraps already there are kept and joined).
2. Copies the engine and the screens to `~/Library/Application Support/bandwagon/app`.
3. Builds `/Applications/STKRS.app` (and takes away the old `Bandwagon.app`), only when the Swift shell changed, signed with this Mac's own certificate.
4. Opens STKRS.

Control-Option-N from any app brings up the jot box. Closing the window leaves STKRS in the menu bar (it opens at
login and keeps syncing). You need the Command Line Tools (`swiftc`), Node 22 or newer, git, and `gh` signed in.

## On the phone

Open https://screenersbear.github.io/bandwagon/ and add it to the Home Screen. Pair it once: on the Mac, Settings >
Make a phone key on GitHub, paste the key back, then scan the code with the phone (or open the link). After that every
scrap goes up by itself, with nothing to tap, and the Mac has it within seconds.

## How it is put together

| Folder | What it holds |
| --- | --- |
| `mac/` | The Swift shell: window, small form, menu bar, Control-Option-N, login item. It starts the engine and shows its page. |
| `bin/bandwagon-engine.mjs` | Starts the engine. `--demo` uses made-up scraps and writes, opens and sends nothing (tests and screenshots). |
| `engine/` | The Mac side: the notes folder, the git beat that syncs it, Mother's connected folder, the little server. |
| `engine/logic/`, `ui/logic/` | Plain rules with no side effects: the scrap file format, sorting, what it became, merging, routes, pairing. 100% tested. |
| `ui/` | The page, the same on the Mac and the phone. `ui/data/` talks to the engine (Mac) or to GitHub (phone). |
| `tests/` | Unit tests (with real git in a temp folder), click-every-button, the jobs end to end, speed. |

`npm run test:quick` before a push; `npm run test:all` before a merge (see CLAUDE.md).
