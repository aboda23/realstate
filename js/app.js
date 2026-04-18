import { state } from './state.js';
import { initLanguage } from './i18n.js';

// Page imports
import { renderLogin } from './pages/login.js';
import { renderHome } from './pages/home.js';
import { renderEmployeeDashboard } from './pages/employeeDashboard.js';
import { renderAdminDashboard } from './pages/adminDashboard.js';
import { renderProperties } from './pages/properties.js';
import { renderPropertyDetails } from './pages/propertyDetails.js';
import { renderMap } from './pages/map.js';
import { renderNavbar } from './components/navbar.js';

const app = document.getElementById('app');

// Router
export const router = {
  routes: {
    '/login': renderLogin,
    '/': renderHome,
    '/dashboard': () => {
      const user = state.getCurrentUser();
      if (!user) return router.navigate('/login');
      if (user.role === 'admin') return renderAdminDashboard();
      return renderEmployeeDashboard();
    },
    '/properties': renderProperties,
    '/map': renderMap,
    '/property/:id': renderPropertyDetails,
  },
  
  navigate(path) {
    window.location.hash = path;
  },
  
  handleRoute() {
    let path = window.location.hash.slice(1);
    if (!path) path = '/';
    
    const user = state.getCurrentUser();
    
    // Auth guard
    if (!user && path !== '/login') {
      return this.navigate('/login');
    }
    if (user && path === '/login') {
      return this.navigate('/');
    }

    // Match dynamic route
    let matchedRoute = this.routes[path];
    let params = null;

    if (!matchedRoute) {
      if (path.startsWith('/property/')) {
        const id = path.split('/')[2];
        matchedRoute = this.routes['/property/:id'];
        params = { id };
      }
    }

    if (!matchedRoute) {
      matchedRoute = this.routes['/']; // fallback
    }

    app.innerHTML = '';
    
    // Render layout for logged in users
    if (user && path !== '/login') {
      const navbar = renderNavbar();
      app.appendChild(navbar);
      
      const main = document.createElement('main');
      main.className = 'main-content';
      main.appendChild(matchedRoute(params));
      app.appendChild(main);
    } else {
      app.appendChild(matchedRoute(params));
    }
  }
};

// Initialize app
state.init();
initLanguage();
window.addEventListener('hashchange', () => router.handleRoute());

// Theme management
export const themeManager = {
  toggle() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('wecomm_theme', next);
  },
  init() {
    const saved = localStorage.getItem('wecomm_theme');
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
    }
  }
};

themeManager.init();

// Start router
router.handleRoute();

// Global notifications
export function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-in forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
