import { initGallery } from './gallery.js';
import { initPreferences } from './preferences.js';
import { initWindow } from './windows.js';

document.querySelectorAll('.window').forEach(initWindow);
initGallery();
initPreferences();
