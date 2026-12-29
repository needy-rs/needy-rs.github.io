import { dialog, expand } from './windows.js';

const preview = document.querySelector('.preview');
const shots = [...preview.querySelectorAll('img')];
let current = 0;

function showShot(index) {
  current = (index + shots.length) % shots.length;
  shots.forEach((image, i) => { image.hidden = i !== current; });
  preview.href = shots[current].src;
  document.querySelector('.original').href = preview.href;
  document.querySelector('.caption').textContent = shots[current].alt;
  document.querySelector('.counter').textContent = `${current + 1} / ${shots.length}`;
}

export function initGallery() {
  document.querySelector('.prev').onclick = () => showShot(current - 1);
  document.querySelector('.next').onclick = () => showShot(current + 1);
  document.addEventListener('languagechange', () => showShot(current));
  document.addEventListener('keydown', event => {
    if (!dialog.contains(preview) && !event.target.closest('.gallery')) return;
    if (event.key === 'ArrowLeft') showShot(current - 1);
    if (event.key === 'ArrowRight') showShot(current + 1);
  });
  preview.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (dialog.open) dialog.close();
    else expand(document.querySelector('#screens'));
  });
}
