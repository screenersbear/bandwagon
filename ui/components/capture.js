// The capture box: type, press Return (on the Mac) or the round button, and it is kept and sorted. On the phone Return
// starts a new line, so a list is easy to type. The box grows with the
// words and is empty and ready again straight after.
import { ringIcon } from '../logic/icons.mjs';

export function wireCapture({ form, onKeep, returnKeeps = true }) {
  const box = form.querySelector('textarea');
  form.querySelector('.capture-go').innerHTML = ringIcon('add', 40);
  const grow = () => { box.style.height = 'auto'; box.style.height = `${Math.min(box.scrollHeight + 4, innerHeight * 0.4)}px`; };
  const keep = async () => {
    const text = box.value;
    if (!text.trim()) { box.focus(); return; }
    box.value = '';
    grow();
    await onKeep(text);
    box.focus();
  };
  box.setAttribute('enterkeyhint', returnKeeps ? 'done' : 'enter');
  box.addEventListener('input', grow);
  box.addEventListener('keydown', (event) => {
    if (returnKeeps && event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); keep(); }
  });
  form.addEventListener('submit', (event) => { event.preventDefault(); keep(); });
  return { focus: () => box.focus() };
}
