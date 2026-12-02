// SETTINGS' HTML, for the Mac and for the phone. Pure strings. Each block is one thing: your phone, the notes folder,
// bringing in Keep, Mother, and (first) the wall behind the stickers.
import { escapeHtml as esc } from './markdown.mjs';
import { picto, ringIcon } from './icons.mjs';
import { TEXTURES, WALLS, lookOf } from './stickers.mjs';

const head = `<div class="sheet-head"><button type="button" class="icon-btn" data-act="close" aria-label="Back to the wall">${ringIcon('back', 26)}</button>
  <span class="kind">${ringIcon('gear', 26)}Settings</span><span class="spacer"></span></div>`;

const keepBlock = `<div class="set-block"><h3>Bring in Google Keep</h3>
  <p>At takeout.google.com choose only Keep, download it and open the zip. Then choose every .json file in its Keep folder here. Pinned stays pinned, archived notes come in already checked off, and each one is sorted for you.</p>
  <label class="big file-btn">${picto('note', { size: 34 })}Choose Keep files<input type="file" id="keep-files" accept=".json,application/json" multiple></label></div>`;

// The wall and the print texture, for this device only. look: { wall, texture }.
export function lookHtml(look) {
  const now = lookOf(look);
  const walls = WALLS.map((w) => `<button type="button" class="wall-pick" data-wall="${w.id}" aria-pressed="${w.id === now.wall}"><span class="wall-swatch w-${w.id}"></span>${w.label}</button>`).join('');
  const textures = TEXTURES.map((t) => `<button type="button" class="choice plain" data-texture="${t.id}" aria-pressed="${t.id === now.texture}">${t.label}</button>`).join('');
  return `<div class="set-block"><h3>The wall</h3><p>What your stickers are stuck to, and how they are printed. Just for this device.</p>
    <div class="walls">${walls}</div><div class="choices">${textures}</div></div>`;
}

// mac: { look, folder, mother, line, pairLink, pairError, qr (svg) }
export function macSettingsHtml(s) {
  const pair = s.pairLink
    ? `<li><p><strong>Scan this with your iPhone's camera.</strong> STKRS opens. Tap Share, then Add to Home Screen. From then on, anything you type there is on this Mac in seconds.</p>
        <div class="qr" aria-label="Pairing code for your phone">${s.qr}</div>
        <p><button type="button" class="big quiet" data-act="copy-link">No camera handy? Copy the link and paste it in Safari on the phone</button></p></li>`
    : `<li><p>Make a key that can only reach your private notes. GitHub opens with it filled in: under Repository access choose <strong>Only select repositories</strong> and pick <strong>bandwagon-scraps</strong>, then Generate token and copy it.</p>
        <button type="button" class="big" data-act="new-key">${picto('phone', { size: 34 })}Make a phone key on GitHub</button></li>
      <li><p>Paste the key here. STKRS checks it, then shows a code. The key is never kept on this Mac.</p>
        <form class="own" data-own="key"><label class="visually-hidden" for="phone-key">Phone key</label><input id="phone-key" type="password" placeholder="github_pat_…" autocomplete="off" spellcheck="false"><button type="submit">Check it</button></form>
        ${s.pairError ? `<p class="field-error">${esc(s.pairError)}</p>` : ''}</li>`;
  return `${head}<div class="sheet-body">${lookHtml(s.look)}
    <div class="set-block"><h3>Your phone</h3><p>${esc(s.line || 'Your phone sends scraps to your private notes repo; this Mac picks them up by itself.')}</p><ol class="steps">${pair}</ol></div>
    <div class="set-block"><h3>Your notes</h3><p>Every scrap is one plain markdown file, here and in your private repo bandwagon-scraps. Mother, Claude or any app can read them.</p>
      <p><code>${esc(s.folder)}</code></p><button type="button" class="big quiet" data-act="folder">Show the folder in Finder</button></div>
    ${keepBlock}
    <div class="set-block"><h3>Mother</h3><p>${s.mother ? 'Connected. She reads your scraps from the notes folder and hears what each one became. Her own Sources switch turns this off.' : 'Mother is not on this Mac yet. When she is, STKRS tells her what your scraps become.'}</p></div>
  </div>`;
}

// phone: { look, paired, line, standalone }
export function phoneSettingsHtml(s) {
  const pairing = s.paired
    ? `<p>${esc(s.line)}</p><button type="button" class="big" data-act="sync">${picto('phone', { size: 34 })}Sync now</button>
       <p><button type="button" class="big quiet" data-act="forget">Unpair this phone</button></p>`
    : `<p>Open STKRS on your Mac, go to Settings, and scan the code it shows with this phone's camera. Or paste the link from your Mac here.</p>
       <form class="own" data-own="link"><label class="visually-hidden" for="pair-link">Pairing link</label><input id="pair-link" placeholder="Paste the link from your Mac" autocomplete="off" spellcheck="false"><button type="submit">Pair</button></form>`;
  const home = s.standalone ? '' : '<div class="set-block"><h3>On your home screen</h3><p>In Safari tap Share, then Add to Home Screen. STKRS then opens like an app, straight to the box to type in.</p></div>';
  return `${head}<div class="sheet-body">${lookHtml(s.look)}<div class="set-block"><h3>Sync with your Mac</h3>${pairing}</div>${home}${keepBlock}</div>`;
}
