import { state } from '../state.js';
import { router, showToast } from '../app.js';
import { t } from '../i18n.js';

export function renderPropertyDetails(params) {
  const container = document.createElement('div');
  container.className = 'container';
  
  const properties = state.get('properties');
  const propertyId = parseInt(params.id);
  const property = properties.find(p => p.id === propertyId);

  if (!property) {
    container.innerHTML = `
      <div style="text-align: center; padding: 5rem 0;">
        <h2>Property Not Found</h2>
        <button class="btn btn-primary" style="margin-top: 1rem;" id="btn-back">
          Back to Properties
        </button>
      </div>
    `;
    setTimeout(() => {
      container.querySelector('#btn-back')?.addEventListener('click', () => router.navigate('/properties'));
    }, 0);
    return container;
  }

  const imgs = property.images && property.images.length > 0 ? property.images : [property.image || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'];

  container.innerHTML = `
    <button class="btn btn-outline" style="margin-bottom: 2rem; padding: 0.5rem 1rem; font-size: 0.9rem;" id="btn-back">
      <i class="fa-solid fa-arrow-left"></i> ${t('back')}
    </button>

    <div class="property-detail-header">
      <span class="badge" style="background: rgba(212, 175, 55, 0.1); color: var(--color-accent); margin-bottom: 1rem;">${property.type}</span>
      <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">${property.title}</h1>
      <p style="color: var(--color-text-muted); font-size: 1.1rem;"><i class="fa-solid fa-location-dot"></i> ${property.location}</p>
    </div>

    <div class="image-slider card-slider" style="position: relative;" data-current="0">
      ${imgs.map((img, i) => `<img src="${img}" alt="${property.title}" class="slide-img" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; opacity: ${i === 0 ? 1 : 0}; transition: opacity 0.3s ease;">`).join('')}
      ${imgs.length > 1 ? `
        <button class="slider-btn slider-prev" style="position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; border-radius: 50%; width: 3rem; height: 3rem; cursor: pointer; z-index: 10; font-size: 1.2rem;">&#10094;</button>
        <button class="slider-btn slider-next" style="position: absolute; right: 1rem; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; border-radius: 50%; width: 3rem; height: 3rem; cursor: pointer; z-index: 10; font-size: 1.2rem;">&#10095;</button>
        <div style="position: absolute; bottom: 1rem; right: 1rem; background: rgba(0,0,0,0.5); color: #fff; padding: 0.5rem 1rem; border-radius: 999px; font-size: 0.8rem; backdrop-filter: blur(4px); z-index: 10;">
          <i class="fa-regular fa-images"></i> <span class="slide-indicator">1</span> / ${imgs.length}
        </div>
      ` : ''}
    </div>

    <div class="detail-grid">
      <!-- Main Content -->
      <div>
        <h3 style="margin-bottom: 1rem; font-size: 1.5rem;">${t('propertyDescription')}</h3>
        <p style="color: var(--color-text-muted); line-height: 1.8; margin-bottom: 2rem;">
          Experience unparalleled luxury with this exquisite property located in the heart of ${property.location}. 
          Boasting modern architecture, premium finishes, and breathtaking views, this ${property.type.toLowerCase().slice(0,-1)} 
          offers the perfect blend of comfort and elegance. The expansive layout spans over ${property.area} square meters, 
          featuring state-of-the-art amenities designed for the discerning homeowner.
        </p>

        <h3 style="margin-bottom: 1rem; font-size: 1.5rem;">${t('amenities')}</h3>
        <div class="grid-2" style="gap: 1rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;"><i class="fa-solid fa-square-check" style="color: var(--color-accent);"></i> Premium Finishing</div>
          <div style="display: flex; align-items: center; gap: 0.75rem;"><i class="fa-solid fa-square-check" style="color: var(--color-accent);"></i> 24/7 Security</div>
          <div style="display: flex; align-items: center; gap: 0.75rem;"><i class="fa-solid fa-square-check" style="color: var(--color-accent);"></i> Smart Home System</div>
          <div style="display: flex; align-items: center; gap: 0.75rem;"><i class="fa-solid fa-square-check" style="color: var(--color-accent);"></i> Private Parking</div>
        </div>

        ${property.mapEmbed ? `
        <h3 style="margin-top: 3rem; margin-bottom: 1rem; font-size: 1.5rem;"><i class="fa-solid fa-map-location-dot" style="color: var(--color-accent);"></i> ${t('locationMap')}</h3>
        <div class="map-container" style="border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--color-border); height: 400px;">
          ${property.mapEmbed}
        </div>
        ` : ''}
      </div>

      <!-- Sidebar -->
      <div>
        <div class="detail-card">
          <div style="text-align: center; margin-bottom: 2rem;">
            <p style="color: var(--color-text-muted); font-size: 0.9rem;">${t('totalPrice')}</p>
            <h2 style="color: var(--color-accent); font-size: 2.25rem;">EGP ${property.totalprice.toLocaleString()}</h2>
          </div>

          <div style="margin-bottom: 2rem;">
            <div class="info-item">
              <span style="color: var(--color-text-muted;">${t('pricePerMeter')}</span>
              <span style="font-weight: 600;">EGP ${property.pricePerMeter.toLocaleString()}</span>
            </div>
            <div class="info-item">
              <span style="color: var(--color-text-muted;">${t('area')}</span>
              <span style="font-weight: 600;">${property.area} m²</span>
            </div>
            <div class="info-item">
              <span style="color: var(--color-text-muted;">${t('owner')}</span>
              <span style="font-weight: 600;">${property.owner}</span>
            </div>
          </div>

          <button id="btn-download" class="btn btn-primary" style="width: 100%; margin-bottom: 1rem;">
            <i class="${property.driveLink ? 'fa-brands fa-google-drive' : 'fa-solid fa-cloud-arrow-down'}"></i> ${property.driveLink ? 'Open Drive Link' : t('downloadImages')}
          </button>
          
          <button id="btn-contact-owner" class="btn btn-outline" style="width: 100%;">
            <i class="fa-solid fa-phone"></i> ${t('contactOwner')}
          </button>
        </div>
      </div>
    </div>
  `;

  // Events
  container.querySelector('#btn-back').addEventListener('click', () => {
    router.navigate('/properties');
  });

  container.querySelector('#btn-download').addEventListener('click', () => {
    if (property.driveLink) {
      window.open(property.driveLink, '_blank');
      showToast('Opening Drive link...', 'success');
      return;
    }
    
    imgs.forEach((imgSrc, i) => {
      const a = document.createElement('a');
      a.href = imgSrc;
      a.download = `property-${property.id}-image-${i+1}.jpg`;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
    showToast('Download started', 'success');
  });

  const btnContactOwner = container.querySelector('#btn-contact-owner');
  btnContactOwner.addEventListener('click', () => {
    const phone = property.ownerPhone || 'No phone number available';
    btnContactOwner.innerHTML = `<i class="fa-solid fa-phone"></i> ${phone}`;
    btnContactOwner.classList.remove('btn-outline');
    btnContactOwner.classList.add('btn-primary');
    // Also copy to clipboard
    if(navigator.clipboard && property.ownerPhone) {
      navigator.clipboard.writeText(property.ownerPhone).then(() => {
         showToast('Phone number copied!', 'success');
      });
    }
  });

  // Slider logic
  const slider = container.querySelector('.card-slider');
  if (slider) {
    const prevBtn = slider.querySelector('.slider-prev');
    const nextBtn = slider.querySelector('.slider-next');
    if (prevBtn && nextBtn) {
      const imgs = slider.querySelectorAll('.slide-img');
      const indicator = slider.querySelector('.slide-indicator');
      
      function showSlide(index) {
        imgs.forEach(img => img.style.opacity = 0);
        imgs[index].style.opacity = 1;
        if(indicator) indicator.textContent = index + 1;
        slider.dataset.current = index;
      }
      
      prevBtn.addEventListener('click', () => {
        let curr = parseInt(slider.dataset.current);
        curr = (curr - 1 + imgs.length) % imgs.length;
        showSlide(curr);
      });
      
      nextBtn.addEventListener('click', () => {
        let curr = parseInt(slider.dataset.current);
        curr = (curr + 1) % imgs.length;
        showSlide(curr);
      });
    }
  }

  return container;
}
