// Routes: where the scraps that moved on went. A press on a dot or a row opens that scrap.
import { routesHtml } from '../logic/routes-html.mjs';

export function renderRoutes(el, scraps, onOpen) {
  el.innerHTML = routesHtml(scraps);
  el.onclick = (event) => {
    const hit = event.target.closest('[data-id]');
    if (hit) onOpen(hit.dataset.id);
  };
}
