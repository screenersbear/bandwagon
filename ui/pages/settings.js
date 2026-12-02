// Settings: the wall behind the stickers, pairing the phone, the notes folder, bringing in Keep, Mother. ctx: { store, mode, importKeep(files), refresh() }
import { openSheet } from '../components/sheet.js';
import { toast } from '../components/toast.js';
import { macSettingsHtml, phoneSettingsHtml } from '../logic/settings-html.mjs';
import { readPair, looksLikeKey, DATA_REPO } from '../logic/pair.mjs';
import { forgetConfig, saveConfig } from '../data/phone-store.js';
import { changeLook, loadLook } from '../data/look-store.js';
import { TEXTURES, WALLS } from '../logic/stickers.mjs';

async function qrSvg(link) {
  const { default: qrcode } = await import('../vendor/qrcode.js');
  const q = qrcode(0, 'M');
  q.addData(link);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}

export async function openSettings(ctx) {
  const mac = ctx.mode !== 'phone';
  const hello = mac ? await ctx.store.hello() : {};
  const state = { folder: hello.folder ?? '', mother: !!hello.mother, line: ctx.store.status(), pairLink: '', pairError: '', qr: '' };
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const html = () => (mac ? macSettingsHtml({ ...state, look: loadLook() }) : phoneSettingsHtml({ look: loadLook(), paired: ctx.store.paired(), line: ctx.store.status(), standalone }));
  const sheet = openSheet({ html: html(), label: 'Settings' });
  const paint = () => { sheet.el.innerHTML = html(); };

  sheet.el.addEventListener('change', async (event) => {
    if (event.target.id !== 'keep-files') return;
    const files = await Promise.all([...event.target.files].map(async (f) => ({ name: f.name, text: await f.text() })));
    await ctx.importKeep(files);
    event.target.value = '';
  });

  sheet.el.addEventListener('submit', async (event) => {
    event.preventDefault();
    const value = event.target.querySelector('input').value.trim();
    if (event.target.dataset.own === 'key') {
      const got = await ctx.store.pair(value);
      if (got.ok) { state.pairLink = got.link; state.pairError = ''; state.qr = await qrSvg(got.link); toast('Key checked. Scan the code with your phone.'); }
      else { state.pairError = got.error; toast(got.error, true); }
      return paint();
    }
    if (event.target.dataset.own === 'link') {
      const found = readPair(value.slice(value.indexOf('#'))) ?? (looksLikeKey(value) ? { key: value, repo: DATA_REPO } : null);
      if (!found) return toast('That is not a STKRS link. Copy it again from your Mac.', true);
      saveConfig(found);
      paint();
      toast('Paired. Your scraps go to your Mac from now on.');
      ctx.store.lookNow();
    }
  });

  sheet.el.addEventListener('click', async (event) => {
    const hit = event.target.closest('button');
    if (hit?.dataset.wall) { changeLook({ wall: hit.dataset.wall }); paint(); return toast(`${WALLS.find((w) => w.id === hit.dataset.wall).label} it is.`); }
    if (hit?.dataset.texture) { changeLook({ texture: hit.dataset.texture }); paint(); return toast(`${TEXTURES.find((t) => t.id === hit.dataset.texture).label}.`); }
    const act = hit?.dataset.act;
    if (!act) return;
    if (act === 'close') return sheet.close();
    if (act === 'new-key') { await ctx.store.open('new-key'); return toast('GitHub is opening in your browser.'); }
    if (act === 'folder') { await ctx.store.open('folder'); return toast('Opening the notes folder.'); }
    if (act === 'copy-link') {
      try { await navigator.clipboard.writeText(state.pairLink); toast('Copied. Paste it in Safari on your phone (your Mac and phone share a clipboard).'); }
      catch { toast('Could not copy here. Scan the code instead.', true); }
      return;
    }
    if (act === 'sync') { toast('Syncing…'); await ctx.store.lookNow(); paint(); return toast(ctx.store.status()); }
    if (act === 'forget') { forgetConfig(); paint(); return toast('Unpaired. Scraps stay on this phone until you pair it again.'); }
  });
  return sheet;
}
