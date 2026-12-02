// OPENING SOMETHING ON THIS MAC for him: GitHub's page for a new phone key, or the notes folder in Finder. Only these
// two, so nothing else can ask the engine to open anything. The demo and the tests get a stand-in that only notes
// what it was asked (engine/demo.mjs), so no test ever opens a real page or window.
import { run } from './run.mjs';
import { NEW_KEY_URL } from '../../ui/logic/pair.mjs';

export function makeOpener(notesDir) {
  return async (what) => {
    if (what === 'new-key') return (await run('open', [NEW_KEY_URL])).code === 0;
    if (what === 'folder') return (await run('open', [notesDir])).code === 0;
    return false;
  };
}
