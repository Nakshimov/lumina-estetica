/** Main entry point */

import './styles/base.css';
import { HomePage } from './pages/HomePage';
import { BookingPage } from './pages/BookingPage';
import { AdminPage } from './pages/AdminPage';
import { CancelPage } from './pages/CancelPage';

// GitHub Pages SPA redirect handling
// 404.html redirects to `/?/<original-path>` - we need to restore the path
(function restoreGitHubPagesPath() {
  const repoName = 'barbeariadosheik';
  const search = window.location.search;
  if (search.startsWith('?/')) {
    const restoredPath = '/' + repoName + '/' + search.slice(2);
    window.history.replaceState(null, '', restoredPath);
  }
})();

// Determine which page to load based on the current path
const path = window.location.pathname;

async function bootstrap() {
  const app = document.getElementById('app');
  if (!app) return;

  // Show loading state
  app.innerHTML = '<div class="loading-screen" aria-hidden="true"><div class="spinner"></div></div>';

  try {
    if (path.endsWith('agendamento.html') || path.endsWith('/agendamento')) {
      const page = new BookingPage();
      page.mount(app);
    } else if (path.endsWith('cancelar.html') || path.endsWith('/cancelar')) {
      const page = new CancelPage();
      page.mount(app);
    } else if (path.endsWith('admin/') || path.endsWith('admin/index.html')) {
      const page = new AdminPage();
      page.mount(app);
    } else {
      const page = new HomePage();
      page.mount(app);
    }
  } catch (error) {
    console.error('Failed to bootstrap app:', error);
    app.innerHTML = `
      <div class="error-screen">
        <h1>Erro ao carregar</h1>
        <p>Não foi possível inicializar a aplicação. Tente recarregar a página.</p>
        <button class="btn btn-primary" onclick="window.location.reload()">Recarregar</button>
      </div>
    `;
  }
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

// Service worker: PWA only in production; in dev, remove stale SW/caches
if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // SW registration failed, silently ignore
      });
    });
  } else {
    // Development: unregister old service workers and clear caches
    // (they can serve stale JS modules and hide code changes)
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => reg.unregister());
    }).catch(() => {});
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.forEach((key) => caches.delete(key));
      }).catch(() => {});
    }
  }
}