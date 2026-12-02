// The wall and print texture he picked, kept in this browser only (each device can have its own wall; nothing about
// the look goes into his notes). lookOf cleans whatever is stored, so a broken value just means the default wall.
import { lookOf } from '../logic/stickers.mjs';

const KEY = 'stkrs-look';

export function loadLook() {
  try { return lookOf(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return lookOf(null); }
}

export function applyLook(look, root = document.documentElement) {
  root.dataset.wall = look.wall;
  root.dataset.texture = look.texture;
}

// change: { wall } or { texture }. Saves, puts it on the page, and gives back the whole look.
export function changeLook(change) {
  const look = lookOf({ ...loadLook(), ...change });
  try { localStorage.setItem(KEY, JSON.stringify(look)); } catch { /* private window: the look lasts until it closes */ }
  applyLook(look);
  return look;
}
