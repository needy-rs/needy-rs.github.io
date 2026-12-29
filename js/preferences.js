const root = document.documentElement;

const theme = document.querySelector('#theme');
const backgrounds = { day: 'sun', dusk: 'dusk', night: 'moon' };

function save(key, value) {
  try { localStorage.setItem(`needy.${key}`, value); } catch { /* Storage is optional. */ }
}

function load(key) {
  try { return localStorage.getItem(`needy.${key}`); } catch { return null; }
}

function setTime(time) {
  root.dataset.time = time;
  theme.querySelector('img').src = `assets/icons/${backgrounds[time]}.png`;
}

theme.addEventListener('click', () => {
  const times = Object.keys(backgrounds);
  const time = times[(times.indexOf(root.dataset.time) + 1) % times.length];
  setTime(time);
  save('time', time);
});

export function translateLabel(element) {
  element.dataset.ruLabel ??= element.getAttribute('aria-label');
  const text = root.lang === 'en' ? element.dataset.label : element.dataset.ruLabel;
  element.setAttribute('aria-label', text);
  if (element.matches('button, a')) element.title = text;
}

function browserLanguage() {
  const locales = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const locale of locales) {
    const language = locale.toLowerCase().split('-')[0];
    if (language === 'ru' || language === 'en') return language;
  }
  return 'en';
}

function setLanguage(language) {
  root.lang = language;
  const english = language === 'en';
  document.title = `Needy.rs — NEEDY STREAMER OVERLOAD ${english ? 'in' : 'на'} Rust`;
  document.querySelectorAll('[data-en]').forEach(element => {
    element.dataset.ru ??= element.textContent;
    element.textContent = english ? element.dataset.en : element.dataset.ru;
  });
  document.querySelectorAll('[data-href]').forEach(link => {
    link.dataset.ruHref ??= link.href;
    link.href = english ? link.dataset.href : link.dataset.ruHref;
  });
  document.querySelectorAll('[data-label]').forEach(translateLabel);
  document.querySelectorAll('.languages button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.lang === language));
  });
  document.querySelectorAll('[data-alt]').forEach(image => {
    image.dataset.ruAlt ??= image.alt;
    image.alt = english ? image.dataset.alt : image.dataset.ruAlt;
  });
  document.dispatchEvent(new Event('languagechange'));
}

export function initPreferences() {
  const savedLanguage = load('lang');
  const followBrowser = () => setLanguage(browserLanguage());
  document.querySelectorAll('.languages button').forEach(button => {
    button.onclick = () => {
      window.removeEventListener('languagechange', followBrowser);
      setLanguage(button.lang);
      save('lang', button.lang);
    };
  });
  const time = load('time');
  if (Object.hasOwn(backgrounds, time)) setTime(time);
  if (savedLanguage === 'ru' || savedLanguage === 'en') {
    setLanguage(savedLanguage);
  } else {
    followBrowser();
    window.addEventListener('languagechange', followBrowser);
  }
}
