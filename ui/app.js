// STKRS starts here. On the Mac the page is served by the engine (bin/bandwagon-engine.mjs) and keeps the notes
// folder through it; anywhere else (the phone, from GitHub Pages) it keeps scraps on the phone and syncs them with the
// private repo. Same screens either way.
import { makeEngineStore } from './data/engine-store.js';
import { makePhoneStore, pairFromAddress } from './data/phone-store.js';
import { makeWindowBar } from './components/window-bar.js';
import { wireCapture } from './components/capture.js';
import { drawWordmark } from './components/wordmark.js';
import { toast } from './components/toast.js';
import { sheetOpen } from './components/sheet.js';
import { renderWall } from './pages/wall.js';
import { renderRoutes } from './pages/routes.js';
import { openScrap } from './pages/scrap.js';
import { openSettings } from './pages/settings.js';
import { newId, newScrap } from './logic/ids.mjs';
import { toggleItem } from './logic/words.mjs';
import { fromKeepFiles } from './logic/keep-import.mjs';
import { bandMark, ringIcon } from './logic/icons.mjs';
import { bandWords } from './logic/band-words.mjs';
import { applyLook, loadLook } from './data/look-store.js';

const params = new URLSearchParams(location.search);
const local = ['127.0.0.1', 'localhost'].includes(location.hostname) && !params.has('phone');
const root = document.documentElement;
const state = { scraps: [], view: 'wall', query: '', store: null, mode: 'phone' };
const $ = (id) => document.getElementById(id);
applyLook(loadLook());

async function pickStore() {
  if (local) {
    const store = makeEngineStore({ key: params.get('k') ?? '' });
    const hello = await store.hello().catch(() => ({}));
    if (hello.ok && hello.app === 'bandwagon') return { store, mode: hello.mode };
  }
  pairFromAddress();
  return { store: makePhoneStore(), mode: 'phone' };
}

function render() {
  root.dataset.view = state.view;
  $('view-wall').hidden = state.view !== 'wall';
  $('view-routes').hidden = state.view !== 'routes';
  for (const tab of document.querySelectorAll('.tab')) tab.setAttribute('aria-current', tab.dataset.view === state.view ? 'page' : 'false');
  if (state.view === 'wall') {
    renderWall($('view-wall'), { scraps: state.scraps, query: state.query, paired: state.mode !== 'phone' || state.store.paired(),
      onOpen: open, onTick: tick, onPair: settings });
  } else {
    renderRoutes($('view-routes'), state.scraps, open);
  }
  const band = bandWords(state.view, state.scraps, new Date());
  $('band-title').textContent = band.title;
  $('band-place').textContent = band.place;
  $('band-date').textContent = band.date;
  $('sync-line').textContent = state.store.status();
}

async function reload() {
  state.scraps = await state.store.list();
  if (!sheetOpen()) render();
  else $('sync-line').textContent = state.store.status();
}

const ctx = {
  get: (id) => state.scraps.find((s) => s.id === id) ?? null,
  now: () => new Date(),
  async save(scrap) {
    const saved = await state.store.save(scrap);
    state.scraps = [...state.scraps.filter((s) => s.id !== saved.id), saved];
    render();
    return saved;
  },
  async remove(id) {
    await state.store.remove(id);
    state.scraps = state.scraps.filter((s) => s.id !== id);
    render();
  },
};

function open(id) { openScrap(id, ctx); }

async function tick(id, line) {
  const scrap = ctx.get(id);
  if (scrap) await ctx.save({ ...scrap, text: toggleItem(scrap.text, line), changed: new Date().toISOString() });
}

async function keep(text) {
  const scrap = newScrap(text, { date: new Date(), from: state.mode === 'phone' ? 'phone' : 'mac' });
  try {
    await ctx.save(scrap);
    toast(`Kept, on ${scrap.shelf}.`);
  } catch (error) {
    toast(error.message, true);
  }
}

async function importKeep(files) {
  const { scraps, skipped } = fromKeepFiles(files, (date) => newId(date));
  if (!scraps.length) return toast(skipped ? 'None of those were Keep notes. Choose the .json files from the Keep folder.' : 'Nothing chosen.', true);
  const got = await state.store.importMany(scraps);
  await reload();
  toast(`Brought in ${got.added} from Keep${got.skipped ? ` (${got.skipped} already here)` : ''}. Each one is sorted.`);
}

function settings() { openSettings({ store: state.store, mode: state.mode, importKeep, refresh: reload }); }

async function start() {
  const picked = await pickStore();
  state.store = picked.store;
  state.mode = picked.mode;
  root.classList.add(state.mode === 'phone' ? 'phone' : 'mac');
  drawWordmark($('wordmark'));
  $('band-mark').innerHTML = bandMark();
  $('search-btn').innerHTML = ringIcon('search', 26);
  $('settings-btn').innerHTML = ringIcon('gear', 26);
  const capture = wireCapture({ form: $('capture'), onKeep: keep, returnKeeps: state.mode !== 'phone' });
  if (state.mode !== 'phone') {
    const bar = makeWindowBar({ onCompact: (on) => { bar.setSmall(on); bar.post({ compact: on }); toast(on ? 'Small window.' : 'Full window.'); } });
    window.bwCompact = (on) => bar.setSmall(on);
    window.bwCapture = () => { state.view = 'wall'; render(); capture.focus(); };
  } else if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  document.querySelector('.tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('.tab');
    if (!tab) return;
    state.view = tab.dataset.view;
    render();
  });
  $('search-btn').addEventListener('click', () => {
    const find = $('find');
    find.hidden = !find.hidden;
    $('search-btn').setAttribute('aria-expanded', String(!find.hidden));
    if (find.hidden) { state.query = ''; $('find-text').value = ''; render(); } else $('find-text').focus();
  });
  $('find-text').addEventListener('input', (event) => { state.query = event.target.value; state.view = 'wall'; render(); });
  $('settings-btn').addEventListener('click', settings);
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'f') { event.preventDefault(); if ($('find').hidden) $('search-btn').click(); else $('find-text').focus(); }
    if ((event.metaKey || event.ctrlKey) && event.key === 'n') { event.preventDefault(); window.bwCapture?.(); capture.focus(); }
  });
  await reload();
  state.store.watch(reload);
  if (state.mode !== 'phone') capture.focus();
}

start();
