# Bandwagon

One place for loose thoughts. A scrap starts as a sticky note (a line, a list, a pin) and can grow into a full page.
It sorts itself onto a shelf, remembers what it turned into (a shoot, a video, a newsletter, a client job), and gets
checked off once it has moved on. It replaces Google Keep and OneNote for loose ideas.

- **The van.** Every loose scrap, on benches by shelf: Clients & calls, Shoots & looks, Video, Writing, Apps,
  Lists & errands, Ideas. Pinned scraps sit up front. Type in the jot box and press Return: it is kept and sorted.
- **A scrap.** Opens as a sheet. Write, tick a list, pin it, grow it into a page (with a reading view), move it to
  another shelf, say what it became, check it off, or throw it away (press twice).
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
3. Builds `/Applications/Bandwagon.app`, only when the Swift shell changed, signed with this Mac's own certificate.
4. Opens Bandwagon.

Control-Option-N from any app brings up the jot box. Closing the window leaves Bandwagon in the menu bar (it opens at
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
