import { translateLabel } from './preferences.js';

export const dialog = document.querySelector('dialog');

const paths = {
  minimize: 'M2 14h12',
  maximize: 'M2 2h12v12H2z',
  close: 'M1 1l14 14M15 1 1 15',
};

function control(icon, ru, en, action) {
  const button = document.createElement('button');
  button.setAttribute('aria-label', ru);
  button.dataset.label = en;
  button.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${paths[icon]}"/></svg>`;
  button.onclick = action;
  return button;
}

// Move the live pane so the current slide and open FAQ entries survive resizing.
export function expand(section) {
  const bar = document.createElement('div');
  bar.className = 'bar';
  const title = section.querySelector('.bar > :nth-child(2)').cloneNode(true);
  title.id = 'dialog-title';
  const controls = document.createElement('div');
  controls.className = 'controls';
  const close = control('close', 'Закрыть', 'Close', () => dialog.close());
  translateLabel(close);
  controls.append(close);
  bar.append(section.querySelector('.bar img').cloneNode(), title, controls);
  const pane = section.querySelector('.pane');
  section.style.minHeight = `${section.offsetHeight}px`;
  dialog.replaceChildren(bar, pane);
  dialog.onclose = () => {
    section.append(pane);
    section.style.minHeight = '';
    dialog.replaceChildren();
  };
  dialog.showModal();
}

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

export function initWindow(section) {
  const bar = section.querySelector('.bar');
  const controls = document.createElement('div');
  controls.className = 'controls';
  const restore = document.createElement('button');
  restore.className = 'restore';
  restore.hidden = true;
  const caption = document.createElement('span');
  caption.textContent = bar.children[1].textContent;
  if (bar.children[1].dataset.en) caption.dataset.en = bar.children[1].dataset.en;
  restore.append(bar.children[0].cloneNode(), caption);
  const minimize = control('minimize', 'Свернуть', 'Minimize', () => {
    setState(section.classList.contains('collapsed') ? '' : 'collapsed');
  });

  function setState(state) {
    section.classList.toggle('collapsed', state === 'collapsed');
    section.classList.toggle('closed', state === 'closed');
    restore.hidden = state !== 'closed';
    minimize.setAttribute('aria-expanded', String(!state));
    minimize.dataset.ruLabel = state ? 'Восстановить' : 'Свернуть';
    minimize.dataset.label = state ? 'Restore' : 'Minimize';
    translateLabel(minimize);
    minimize.querySelector('path').setAttribute('d', state ? 'M2 8h12M8 2v12' : paths.minimize);
  }

  restore.onclick = () => { setState(''); minimize.focus(); };
  controls.append(minimize,
    control('maximize', 'Развернуть', 'Maximize', () => { setState(''); expand(section); }),
    control('close', 'Закрыть', 'Close', () => { setState('closed'); restore.focus(); })
  );
  bar.append(controls);
  section.append(restore);
  setState('');
  const target = section.id === 'welcome' ? 'top' : section.id;
  document.querySelectorAll(`a[href="#${target}"]`).forEach(link => {
    link.addEventListener('click', () => {
      if (dialog.open) dialog.close();
      setState('');
    });
  });
}
