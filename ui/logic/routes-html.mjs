// THE ROUTES PAGE'S HTML: the bands (ui/logic/route.mjs) as SVG, the lanes named on each side with what it became as
// a pictogram, then the list of scraps he checked off. Pure strings.
import { escapeHtml as esc } from './markdown.mjs';
import { pathOf, routeOf, STEP } from './route.mjs';
import { titleOf } from './words.mjs';
import { labelOf, isKnown } from './became.mjs';
import { picto } from './icons.mjs';
import { whenWords } from './wall-html.mjs';

export function routesSvg(scraps) {
  const r = routeOf(scraps.filter((s) => s.became.length), (s) => titleOf(s.text, 60));
  if (!r.bands.length) return '';
  const lanes = (list, side) => list.map((l) => {
    const mid = l.y + ((l.count - 1) * STEP) / 2;
    if (side === 'left') return `<rect class="lane-bg" x="0" y="${l.y - 26}" width="140" height="16"/><text x="2" y="${l.y - 14}">${esc(l.name)}</text>`;
    return `<g transform="translate(${r.width - 160} ${mid - 13})">${picto(isKnown(l.name) ? l.name : 'other', { size: 26 })}</g><text x="${r.width - 128}" y="${mid + 4}">${esc(labelOf(l.name).replace(/^(A|An) /, ''))}</text>`;
  }).join('');
  const bands = r.bands.map((b) => `<path class="band-edge" d="${pathOf(b.points)}"/>
    <path class="band ${b.color}" d="${pathOf(b.points)}" data-id="${esc(b.id)}"><title>${esc(b.title)}</title></path>`).join('');
  return `<svg class="route-svg" viewBox="0 0 ${r.width} ${r.height}" width="${r.width}" height="${r.height}" role="group" aria-label="Where your scraps went">${bands}${lanes(r.left, 'left')}${lanes(r.right, 'right')}</svg>`;
}

export function routesHtml(scraps, now = Date.now()) {
  const svg = routesSvg(scraps);
  const moved = scraps.filter((s) => s.movedOn).sort((a, b) => (a.movedOn < b.movedOn ? 1 : -1));
  const went = scraps.filter((s) => s.became.length).length;
  const head = `<div class="routes-head"><h2>Where your scraps went</h2><p>${went ? `${went} ${went === 1 ? 'scrap has' : 'scraps have'} become something. Each band runs from its shelf to what it became.` : 'When a scrap becomes something (a shoot, a video, a newsletter), open it and say so. Its route shows up here.'}</p></div>`;
  const row = (s, line) => `<li>${picto(s.movedOn ? 'moved' : isKnown(s.became[0]) ? s.became[0] : 'other', { size: 24 })}<button type="button" class="open" data-id="${esc(s.id)}">${esc(titleOf(s.text) || 'Empty scrap')}<small>${line}</small></button></li>`;
  const growing = scraps.filter((s) => s.became.length && !s.movedOn).sort((a, b) => (a.changed < b.changed ? 1 : -1));
  const list = (growing.length ? `<h3 class="label">Became something, still loose</h3><ul class="moved-list">${growing.map((s) => row(s, esc(s.became.map(labelOf).join(', ')))).join('')}</ul>` : '')
    + (moved.length ? `<h3 class="label">Moved on</h3><ul class="moved-list">${moved.map((s) => row(s, `Checked off ${esc(whenWords(s.movedOn, now))}${s.became.length ? ` · ${esc(s.became.map(labelOf).join(', '))}` : ''}`)).join('')}</ul>` : '');
  return `${head}${svg ? `<div class="route-wrap">${svg}</div>` : ''}${list}`;
}
