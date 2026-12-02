// WHERE STKRS KEEPS HIS NOTES ON THIS MAC. Until 2 December 2026 the app was called Bandwagon and the folder was
// ~/Documents/Bandwagon; Setup moves it to ~/Documents/STKRS. Should the move not have happened yet (macOS can ask
// first before anything moves inside Documents), the engine keeps using the old folder, so no scrap is ever missed.
import { join } from 'node:path';

export const NOTES = 'STKRS';
export const OLD_NOTES = 'Bandwagon';

// home: his home folder. exists(path): whether that folder is there.
export function notesFolder(home, exists) {
  const fresh = join(String(home ?? ''), 'Documents', NOTES);
  const old = join(String(home ?? ''), 'Documents', OLD_NOTES);
  return !exists(fresh) && exists(old) ? old : fresh;
}
