import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import '@fontsource/sora/400.css';
import '@fontsource/sora/700.css';
import '@fontsource/unbounded/800.css';
import './styles.css';
// Screen styles; each screen keeps its own file
import.meta.glob('./ui/*.css', { eager: true });

// Desktop and Android offer installation through this event; keep it for the menu button
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__install = e; window.dispatchEvent(new Event('pwa-ready')); });
// Keep the screen on while the game is visible, on devices that allow it
let lock = null, asking = false;
async function keepAwake() {
  if (asking || (lock && !lock.released) || document.hidden || !navigator.wakeLock) return;
  asking = true;
  try { lock = await navigator.wakeLock.request('screen'); } catch { /* refused, for example on low battery */ }
  asking = false;
}
['pointerup', 'keydown'].forEach(n => window.addEventListener(n, keepAwake, true));
document.addEventListener('visibilitychange', keepAwake);
keepAwake();
createRoot(document.getElementById('root')).render(<App />);
