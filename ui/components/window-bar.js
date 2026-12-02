// The window's bar: four ring buttons at the top left, drag to move, double-click to zoom. The Mac side is
// mac/Bridge.swift; in a browser tab (the tests) only the compact button shows.
import { BUTTONS, ICONS, RING, messageFor, pressOnBar, wordsFor } from '../logic/window-words.mjs';

const SVG = 'http://www.w3.org/2000/svg';

function ring(id) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of [RING, ICONS[id]]) {
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}

// onCompact(on): the page switches its small form (the app is told too). Gives { setFull, setSmall }.
export function makeWindowBar({ doc = document, win = window, onCompact }) {
  const root = doc.documentElement;
  const inApp = !!win.webkit?.messageHandlers?.bandwagon;
  const post = (message) => win.webkit?.messageHandlers?.bandwagon?.postMessage(message);
  root.classList.toggle('in-app', inApp);
  const holder = doc.getElementById('win-buttons');
  const buttons = {};
  let full = false;
  let small = false;
  for (const id of BUTTONS) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'win-btn';
    button.dataset.window = id;
    button.append(ring(id));
    button.addEventListener('click', () => {
      if (id === 'compact') return onCompact(!small);
      post(messageFor(id));
    });
    buttons[id] = button;
    holder.append(button);
  }
  const words = () => {
    for (const [id, button] of Object.entries(buttons)) {
      const said = wordsFor(id, { full, small });
      button.setAttribute('aria-label', said);
      button.title = said;
    }
  };
  words();
  doc.addEventListener('mousedown', (event) => {
    if (!inApp || event.button !== 0) return;
    const message = pressOnBar({ y: event.clientY, clicks: event.detail, onControl: !!event.target.closest?.('button, a, input, [role="switch"]'), barHeight: 41 });
    if (message) post(message);
  });
  win.bwFull = (on) => { full = !!on; root.classList.toggle('full', full); words(); };
  if (inApp) post({ window: 'state' });
  return {
    post, inApp,
    setSmall(on) { small = !!on; root.classList.toggle('small', small); words(); },
  };
}
