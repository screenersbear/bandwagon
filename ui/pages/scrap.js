// One scrap, open. Typing saves by itself (a moment after he stops); every press answers with a toast.
// ctx: { get(id), save(scrap) -> Promise, remove(id) -> Promise, now() -> Date }
import { openSheet } from '../components/sheet.js';
import { toast } from '../components/toast.js';
import { checklistHtml, headHtml, scrapHtml } from '../logic/scrap-html.mjs';
import { edited } from '../logic/ids.mjs';
import { toggleItem, titleOf, asChecklist } from '../logic/words.mjs';
import { moveTo } from '../logic/sort.mjs';
import { addBecame, bringBack, dropBecame, labelOf, moveOn } from '../logic/became.mjs';
import { restick, unstick, SHAPES, COLORS, EDGES } from '../logic/stickers.mjs';

export function openScrap(id, ctx) {
  let scrap = ctx.get(id);
  if (!scrap) return null;
  const view = { reading: scrap.kind === 'page' && scrap.text.length > 0, open: '', armed: false };
  let typing = null;
  const sheet = openSheet({ html: scrapHtml(scrap, view), wide: scrap.kind === 'page', label: titleOf(scrap.text) || 'Scrap', onClose: () => flush() });
  const iso = () => ctx.now().toISOString();

  const paint = () => { sheet.el.innerHTML = scrapHtml(scrap, view); sheet.setWide(scrap.kind === 'page'); };
  const keep = async (next, said) => {
    scrap = next;
    paint();
    try { await ctx.save(scrap); if (said) toast(said); } catch (error) { toast(error.message, true); }
  };
  async function flush() {
    if (!typing) return;
    clearTimeout(typing.timer);
    const text = typing.text;
    typing = null;
    const next = edited(scrap, text, ctx.now());
    if (next === scrap) return;
    const kindChanged = next.kind !== scrap.kind;
    scrap = next;
    if (kindChanged) {
      sheet.el.querySelector('.sheet-head').outerHTML = headHtml(scrap, view);
      sheet.setWide(scrap.kind === 'page');
    }
    const list = sheet.el.querySelector('.checklist');
    if (list) list.outerHTML = checklistHtml(scrap.text) || '<span></span>';
    try { await ctx.save(scrap); } catch (error) { toast(error.message, true); }
  }

  sheet.el.addEventListener('input', (event) => {
    if (event.target.id !== 'words') return;
    if (!typing) typing = { text: '', timer: null };
    typing.text = event.target.value;
    clearTimeout(typing.timer);
    typing.timer = setTimeout(flush, 500);
  });

  sheet.el.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const value = form.querySelector('input').value.trim();
    await flush();
    if (form.dataset.own === 'shelf' && value) return keep(moveTo(scrap, value), `Moved to ${value}.`);
    if (form.dataset.own === 'became' && value) return keep(addBecame(scrap, value, iso()), `Noted: it became ${value}.`);
    if (form.dataset.own === 'note') return keep({ ...scrap, becameNote: value, changed: iso() }, value ? 'Kept where it lives now.' : 'Cleared.');
    toast('Type something first.');
  });

  sheet.el.addEventListener('click', async (event) => {
    const hit = event.target.closest('button');
    if (!hit || hit.type === 'submit') return;
    await flush();
    const act = hit.dataset.act;
    if (act !== 'bin') view.armed = false;
    if (hit.dataset.tick !== undefined) return keep({ ...scrap, text: toggleItem(scrap.text, Number(hit.dataset.tick)), changed: iso() });
    if (hit.dataset.row) { view.open = view.open === hit.dataset.row ? '' : hit.dataset.row; return paint(); }
    for (const [part, list] of [['shape', SHAPES], ['color', COLORS], ['edge', EDGES]]) {
      const id = hit.dataset[part];
      if (id) return keep(restick(scrap, part, id, iso()), `Restuck: ${list.find((x) => x.id === id).label.toLowerCase()}.`);
    }
    if (act === 'unstick') return keep(unstick(scrap, iso()), 'STKRS chooses its sticker again.');
    if (hit.dataset.shelf !== undefined) return keep(moveTo(scrap, hit.dataset.shelf), hit.dataset.shelf ? `Moved to ${hit.dataset.shelf}.` : 'STKRS sorts it again.');
    if (hit.dataset.became) {
      const what = hit.dataset.became;
      const had = scrap.became.includes(what);
      return keep(had ? dropBecame(scrap, what, iso()) : addBecame(scrap, what, iso()), had ? `Took off ${labelOf(what).toLowerCase()}.` : `Noted: it became ${labelOf(what).toLowerCase()}.`);
    }
    if (act === 'close') return sheet.close();
    if (act === 'pin') return keep({ ...scrap, pinned: !scrap.pinned, changed: iso() }, scrap.pinned ? 'Unpinned.' : 'Pinned to the top of the wall.');
    if (act === 'read') { view.reading = !view.reading; return paint(); }
    if (act === 'grow') {
      view.reading = false;
      return keep({ ...scrap, kind: 'page', text: scrap.text, changed: iso() }, 'It is a page now. Write as much as you like.');
    }
    if (act === 'moved') { await keep(moveOn(scrap, iso()), 'Checked off. It lives on in Routes.'); return sheet.close(); }
    if (act === 'back') return keep(bringBack(scrap, iso()), 'Back on the wall.');
    if (act === 'bin') {
      if (!view.armed) { view.armed = true; paint(); return toast('Press again to throw it away for good.'); }
      sheet.close();
      await ctx.remove(scrap.id);
      return toast('Thrown away.');
    }
  });

  // A typed list ("- milk") becomes tickable the first time it is opened as a list.
  if (scrap.kind === 'list' && asChecklist(scrap.text) !== scrap.text) keep({ ...scrap, text: asChecklist(scrap.text), changed: iso() });
  return sheet;
}
