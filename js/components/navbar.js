import { state } from '../state.js';
import { router, themeManager, showToast } from '../app.js';
import { t, setLanguage } from '../i18n.js';

export function renderNavbar() {
  const header = document.createElement('header');
  header.className = 'navbar';
  
  const user = state.getCurrentUser();
  const isAdmin = user && user.role === 'admin';
  const currentLang = state.get('language') || 'en';
  
  // Extract initials
  const initials = user ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
  const avatarHtml = (user && user.profilePic) 
    ? `<img src="${user.profilePic}" alt="Profile" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`
    : initials;

  header.innerHTML = `
    <div class="container">
      <a href="#/" class="navbar-brand" id="nav-brand" data-path="/">
        <i class="fa-solid fa-building"></i>
        <span>WeComm</span>
      </a>
      
      <button id="mobile-menu-btn" class="btn-icon mobile-only" style="margin-left: auto; margin-right: 1rem;">
        <i class="fa-solid fa-bars"></i>
      </button>
      
      <nav class="navbar-nav">
        <a href="#/" class="nav-link" data-path="/">${t('home')}</a>
        <a href="#/dashboard" class="nav-link" data-path="/dashboard">${t('dashboard')}</a>
        <a href="#/properties" class="nav-link" data-path="/properties">${t('properties')}</a>
        <a href="#/map" class="nav-link" data-path="/map">${t('map')}</a>
      </nav>
      
      <div class="navbar-user">
        <button id="lang-toggle" class="btn-icon" style="font-size: 0.9rem; font-weight: bold; width: 2.5rem;">
          ${currentLang === 'en' ? 'عربي' : 'EN'}
        </button>
        <button id="theme-toggle" class="btn-icon">
          <i class="fa-solid fa-moon"></i>
        </button>
        <div class="user-profile" style="cursor: pointer; position: relative;" id="profile-btn" title="Change Profile Picture">
          <div class="avatar">${avatarHtml}</div>
          <span style="font-weight: 500; font-size: 0.9rem;">${user ? user.name : ''}</span>
          <input type="file" id="profile-upload" style="display: none;" accept="image/*">
        </div>
        <button id="logout-btn" class="btn-icon" title="${t('logout')}">
          <i class="fa-solid fa-arrow-right-from-bracket"></i>
        </button>
      </div>
    </div>
  `;

  // Attach events
  header.querySelectorAll('.nav-link, #nav-brand').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const path = e.currentTarget.dataset.path;
      router.navigate(path);
      // Close mobile menu on click
      const nav = header.querySelector('.navbar-nav');
      if (nav.classList.contains('active')) {
        nav.classList.remove('active');
      }
    });
  });

  // Mobile Menu Toggle
  const mobileBtn = header.querySelector('#mobile-menu-btn');
  const navMenu = header.querySelector('.navbar-nav');
  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }

  // Active state
  let currentPath = window.location.hash.slice(1);
  if (!currentPath) currentPath = '/';
  
  header.querySelectorAll('.nav-link').forEach(link => {
    if (link.dataset.path === currentPath) {
      link.classList.add('active');
    }
  });

  const themeToggle = header.querySelector('#theme-toggle');
  themeToggle.addEventListener('click', () => {
    themeManager.toggle();
    updateThemeIcon();
  });
  
  function updateThemeIcon() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  }
  updateThemeIcon();

  header.querySelector('#logout-btn').addEventListener('click', () => {
    state.logout();
    router.navigate('/login');
  });

  const langToggle = header.querySelector('#lang-toggle');
  langToggle.addEventListener('click', () => {
    const nextLang = state.get('language') === 'en' ? 'ar' : 'en';
    setLanguage(nextLang);
  });

  // Profile Picture Upload
  const profileBtn = header.querySelector('#profile-btn');
  const profileUpload = header.querySelector('#profile-upload');
  
  if (profileBtn && profileUpload) {
    profileBtn.addEventListener('click', () => {
      profileUpload.click();
    });

    profileUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        if (file.size > 2 * 1024 * 1024) { // 2MB limit
          showToast('Image too large (max 2MB)', 'error');
          return;
        }
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64Str = event.target.result;
          const currentUser = state.getCurrentUser();
          const allUsers = state.get('users');
          const userIdx = allUsers.findIndex(u => u.id === currentUser.id);
          
          if (userIdx !== -1) {
            allUsers[userIdx].profilePic = base64Str;
            state.set('users', allUsers);
            state.set('currentUser', allUsers[userIdx]);
            window.dispatchEvent(new Event('hashchange')); // Re-render to show new image
            showToast('Profile picture updated!', 'success');
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  return header;
}
