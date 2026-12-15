import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import './index.css';

(window as unknown as {__MC_BOOTED__?: boolean}).__MC_BOOTED__ = true;

window.addEventListener('vite:preloadError', () => {
  window.location.reload();
});

try {
  registerSW({
    immediate: true,
    onRegisterError(err) {
      console.warn('SW registration skipped:', err);
    },
  });
} catch {
  // Ignore SW registration failure
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

