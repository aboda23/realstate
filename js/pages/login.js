import { state } from '../state.js';
import { router, showToast } from '../app.js';

export function renderLogin() {
  const container = document.createElement('div');
  container.className = 'login-page';

  container.innerHTML = `
    <div class="login-card">
      <div class="login-header">
        <i class="fa-solid fa-building" style="font-size: 3rem; color: var(--color-accent); margin-bottom: 1rem;"></i>
        <h1>WeComm</h1>
        <p>Premium Real Estate Management</p>
      </div>
      
      <form id="login-form">
        <div class="form-group">
          <label class="form-label">Email Address</label>
          <input type="email" id="email" class="form-input" required placeholder="admin@wecomm.com" value="admin@wecomm.com">
        </div>
        
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" id="password" class="form-input" required placeholder="••••••••" value="password">
        </div>
        
        <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">
          Sign In <i class="fa-solid fa-arrow-right"></i>
        </button>
      </form>
      
      <div style="margin-top: 2rem; text-align: center; font-size: 0.85rem; color: var(--color-text-muted);">
        <p>Demo Accounts:</p>
        <p>admin@wecomm.com / password</p>
        <p>employee@wecomm.com / password</p>
      </div>
    </div>
  `;

  const form = container.querySelector('#login-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.querySelector('#email').value;
    const password = form.querySelector('#password').value;
    
    if (state.login(email, password)) {
      showToast('Welcome back to WeComm!', 'success');
      router.navigate('/');
    } else {
      showToast('Invalid credentials. Please try again.', 'error');
      // Shake animation effect
      const card = container.querySelector('.login-card');
      card.style.transform = 'translateX(10px)';
      setTimeout(() => card.style.transform = 'translateX(-10px)', 100);
      setTimeout(() => card.style.transform = 'translateX(10px)', 200);
      setTimeout(() => card.style.transform = 'translateX(0)', 300);
    }
  });

  return container;
}
