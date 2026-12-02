// The confirmation every press gets: a short line at the bottom that fades after a few seconds.
let timer = null;
export function toast(text, bad = false) {
  const el = document.getElementById('toast');
  if (!el || !text) return;
  el.textContent = text;
  el.classList.toggle('bad', !!bad);
  el.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('show'), bad ? 6000 : 3200);
}
