import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register real PWA Service Worker immediately for offline cache and native installability
if ('serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        window.dispatchEvent(new Event('bve-sw-registered'));
      }
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
