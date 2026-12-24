import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "./state/store.js";
import App from "./App.jsx";
import "./index.css";
import { AuthProvider } from "./context/AuthContext.jsx";
import ErrorBoundary from "./components/system/ErrorBoundary.jsx";
import { setupAxios } from "./api/setupAxios.js";
import { registerSW } from 'virtual:pwa-register';

setupAxios();

// Register service worker only in production; clear stale dev service workers
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const updateSW = registerSW({
    onNeedRefresh() {
      if (confirm('New version available! Click OK to update.')) {
        updateSW(true);
      }
    },
    onOfflineReady() {
      console.log('App ready to work offline');
    },
  });
} else if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  (async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      let unregisteredAny = false;
      for (const registration of registrations) {
        const result = await registration.unregister();
        if (result) unregisteredAny = true;
      }
      if ('caches' in window) {
        const cacheNames = await window.caches.keys();
        await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
      }
      if (unregisteredAny && !sessionStorage.getItem('jds_sw_cleaned')) {
        sessionStorage.setItem('jds_sw_cleaned', '1');
        window.location.reload();
      }
    } catch (err) {
      console.warn('SW cleanup skipped:', err);
    }
  })();
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ErrorBoundary>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ErrorBoundary>
    </Provider>
  </StrictMode>
);
