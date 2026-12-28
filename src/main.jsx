import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// Desktop and Android offer installation through this event; keep it for the menu button
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__install = e; window.dispatchEvent(new Event('pwa-ready')); });
createRoot(document.getElementById('root')).render(<App />);
