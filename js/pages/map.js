import { router } from '../app.js';

export function renderMap() {
  const container = document.createElement('div');
  container.className = 'container';
  
  container.innerHTML = `
    <div style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h1 style="font-size: 2rem; color: var(--color-text);">WeComm Map</h1>
        <p style="color: var(--color-text-muted);">Explore our covered areas - New Cairo City</p>
      </div>
      <button class="btn btn-outline" id="btn-back">
        <i class="fa-solid fa-arrow-left"></i> Back to Properties
      </button>
    </div>

    <div class="card" style="padding: 1rem; border-radius: var(--radius-xl); overflow: hidden; box-shadow: var(--shadow-lg);">
      <!-- Interactive Google Map of New Cairo -->
      <iframe 
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d110502.61185038481!2d31.3920973!3d30.0594838!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14583fa60b21beeb%3A0x79dfb296e8423bba!2sNew%20Cairo%20City%2C%20Cairo%20Governorate!5e0!3m2!1sen!2seg!4v1700000000000!5m2!1sen!2seg" 
        width="100%" 
        height="600" 
        style="border:0; border-radius: var(--radius-lg);" 
        allowfullscreen="" 
        loading="lazy" 
        referrerpolicy="no-referrer-when-downgrade">
      </iframe>
    </div>
  `;

  container.querySelector('#btn-back').addEventListener('click', () => {
    router.navigate('/properties');
  });

  return container;
}
