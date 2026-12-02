// Routes: the bands from shelf to finished work, and the scraps he checked off. A press on a band or a row opens it.
import { routesHtml } from '../logic/routes-html.mjs';

export function renderRoutes(el, scraps, onOpen) {
  el.innerHTML = routesHtml(scraps);
  el.onclick = (event) => {
    const hit = event.target.closest('[data-id]');
    if (hit) onOpen(hit.dataset.id);
  };
  el.onkeydown = (event) => {
    const hit = event.target.closest?.('.band[data-id]');
    if (hit && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onOpen(hit.dataset.id); }
  };
}
