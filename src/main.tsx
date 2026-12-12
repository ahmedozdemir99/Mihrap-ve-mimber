import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);


// Update an existing Akademi notification worker so it can retire on previously
// installed devices. Do not register a worker or request permission for new users.
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistration('/').then(registration => {
    if (!registration) return;
    const worker = registration.active ?? registration.waiting ?? registration.installing;
    if (!worker) return;
    const url = new URL(worker.scriptURL);
    if (url.origin === location.origin && url.pathname === '/service-worker.js') {
      return registration.update();
    }
  }).catch(() => {
    // A browser or temporary network restriction must not block the Academy.
  });
}
