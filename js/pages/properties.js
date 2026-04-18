import { state } from '../state.js';
import { router } from '../app.js';
import { t } from '../i18n.js';

export function renderProperties() {
  const container = document.createElement('div');
  container.className = 'container';
  
  let currentFilter = 'All';

  const types = ['All', 'Apartments', 'Villas', 'Offices', 'Shops'];
  const user = state.getCurrentUser();
  const isAdmin = user && user.role === 'admin';

  function renderHeader() {
    return `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem;">
        <div>
          <h1 style="font-size: 2rem; color: var(--color-text);">${t('properties')}</h1>
          <p style="color: var(--color-text-muted);">Explore our premium real estate portfolio</p>
        </div>
        ${isAdmin ? `
        <button id="add-property-btn" class="btn btn-primary" style="padding: 1rem 1.5rem; font-size: 1.1rem; box-shadow: var(--shadow-gold);">
          <i class="fa-solid fa-plus-circle" style="font-size: 1.2rem;"></i> Add New Property
        </button>
        ` : ''}
      </div>

      <div class="filters" id="property-filters">
        ${types.map(typeStr => `
          <button class="filter-btn ${typeStr === currentFilter ? 'active' : ''}" data-type="${typeStr}">
            ${t(typeStr.toLowerCase()) !== typeStr.toLowerCase() ? t(typeStr.toLowerCase()) : typeStr}
          </button>
        `).join('')}
      </div>

      ${isAdmin ? `
      <!-- Add Property Modal -->
      <div id="add-property-modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; align-items: center; justify-content: center; backdrop-filter: blur(5px);">
        <div class="card" style="width: 100%; max-width: 600px; padding: 2rem; max-height: 90vh; overflow-y: auto;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
            <h2 style="font-size: 1.5rem;">Add New Property</h2>
            <button class="btn-icon" id="close-modal-btn"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <form id="add-property-form">
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Property Title</label>
                <input type="text" id="prop-title" class="form-input" required placeholder="e.g. Luxury Sea View Villa">
              </div>
              <div class="form-group">
                <label class="form-label">Type</label>
                <select id="prop-type" class="form-input" required>
                  <option value="Apartments">Apartments</option>
                  <option value="Villas">Villas</option>
                  <option value="Offices">Offices</option>
                  <option value="Shops">Shops</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Price per m² (EGP)</label>
                <input type="number" id="prop-price" class="form-input" required placeholder="5000">
              </div>
              <div class="form-group">
                <label class="form-label">Total Area (m²)</label>
                <input type="number" id="prop-area" class="form-input" required placeholder="200">
              </div>
              <div class="form-group">
                <label class="form-label">Owner Name</label>
                <input type="text" id="prop-owner" class="form-input" required placeholder="e.g. Ahmed Ali">
              </div>
              <div class="form-group">
                <label class="form-label">Location</label>
                <input type="text" id="prop-location" class="form-input" required placeholder="e.g. New Cairo">
              </div>
            </div> <!-- Close first grid-2 -->
            <div class="grid-2" style="margin-top: 1rem;">
              <div class="form-group">
                <label class="form-label">Upload Property Images</label>
                <input type="file" id="prop-image-file" class="form-input" accept="image/*" multiple style="padding: 0.5rem;">
                <small style="color: var(--color-text-muted);">You can select multiple images.</small>
              </div>
              <div class="form-group">
                <label class="form-label">Google Maps HTML Embed (Optional)</label>
                <textarea id="prop-map-embed" class="form-input" rows="2" placeholder='<iframe src="..."></iframe>'></textarea>
              </div>
              <div class="form-group">
                <label class="form-label">Assign Property Visibility (Employees)</label>
                <select id="prop-visibility" class="form-input" multiple style="height: 100px;">
                  <option value="all" selected>All Employees</option>
                  ${state.get('users').filter(u => u.role !== 'admin').map(u => `<option value="${u.id}">${u.name}</option>`).join('')}
                </select>
                <small style="color: var(--color-text-muted);">Hold Ctrl/Cmd to select multiple.</small>
              </div>
              <div class="form-group">
                <label class="form-label">Google Drive Link</label>
                <input type="url" id="prop-drive-link" class="form-input" placeholder="https://drive.google.com/...">
              </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Save Property</button>
          </form>
        </div>
      </div>
      ` : ''}
    `;
  }

  function renderGrid() {
    const allProperties = state.get('properties');
    const visibleProperties = allProperties.filter(p => {
      if (isAdmin) return true;
      if (!p.visibleTo) return true;
      return p.visibleTo.includes('all') || p.visibleTo.includes(user.id);
    });

    const filtered = currentFilter === 'All' 
      ? visibleProperties 
      : visibleProperties.filter(p => {
          if (!p || !p.type || !currentFilter) return false;
          const t1 = p.type.trim().toLowerCase();
          const t2 = currentFilter.trim().toLowerCase();
          return t1 === t2 || t1 + 's' === t2 || t1 === t2 + 's';
        });

    if (filtered.length === 0) {
      return `<div style="text-align: center; padding: 4rem; color: var(--color-text-muted);">No properties found in this category.</div>`;
    }

    return `
      <div class="grid-3" id="property-grid">
        ${filtered.map(p => {
          const imgs = p.images && p.images.length > 0 ? p.images : [p.image || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'];
          return `
          <div class="card property-card" data-id="${p.id}" style="cursor: pointer;">
            <div class="card-slider" style="position: relative; height: 220px; overflow: hidden;" data-current="0">
              ${imgs.map((img, i) => `<img src="${img}" class="property-img slide-img" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; opacity: ${i === 0 ? 1 : 0}; transition: opacity 0.3s ease;">`).join('')}
              ${imgs.length > 1 ? `
                <button class="slider-btn slider-prev" style="position: absolute; left: 0.5rem; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; border-radius: 50%; width: 2rem; height: 2rem; cursor: pointer; z-index: 10;">&#10094;</button>
                <button class="slider-btn slider-next" style="position: absolute; right: 0.5rem; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; border-radius: 50%; width: 2rem; height: 2rem; cursor: pointer; z-index: 10;">&#10095;</button>
                <div style="position: absolute; bottom: 0.5rem; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.5); color: white; padding: 2px 8px; border-radius: 10px; font-size: 0.75rem; z-index: 10;"><span class="slide-indicator">1</span> / ${imgs.length}</div>
              ` : ''}
            </div>
            <div class="property-content">
              <span class="badge" style="background: rgba(212, 175, 55, 0.1); color: var(--color-accent); margin-bottom: 0.5rem;">${p.type}</span>
              <h3 style="font-size: 1.25rem;">${p.title}</h3>
              <p style="color: var(--color-text-muted); font-size: 0.9rem; margin-bottom: 1rem;">
                <i class="fa-solid fa-location-dot"></i> ${p.location}
              </p>
              
              <div class="property-price">EGP ${p.pricePerMeter.toLocaleString()} <span style="font-size: 0.8rem; color: var(--color-text-muted); font-weight: normal;">/ m²</span></div>
              
              <div class="property-meta">
                <span title="Owner"><i class="fa-regular fa-user"></i> ${p.owner}</span>
                <span title="Area"><i class="fa-solid fa-expand"></i> ${p.area} m²</span>
              </div>
            </div>
          </div>
        `;
        }).join('')}
      </div>
    `;
  }

  function updateView() {
    container.innerHTML = renderHeader() + renderGrid();
    attachEvents();
  }

  function attachEvents() {
    // Filters
    container.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        currentFilter = e.currentTarget.dataset.type || 'All';
        updateView();
      });
    });

    // Card click
    container.querySelectorAll('.property-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.slider-btn')) return; // Ignore if clicking slider
        const id = e.currentTarget.dataset.id;
        router.navigate(`/property/${id}`);
      });
    });

    // Slider logic
    container.querySelectorAll('.card-slider').forEach(slider => {
      const prevBtn = slider.querySelector('.slider-prev');
      const nextBtn = slider.querySelector('.slider-next');
      if (!prevBtn || !nextBtn) return;
      
      const imgs = slider.querySelectorAll('.slide-img');
      const indicator = slider.querySelector('.slide-indicator');
      
      function showSlide(index) {
        imgs.forEach(img => img.style.opacity = 0);
        imgs[index].style.opacity = 1;
        if(indicator) indicator.textContent = index + 1;
        slider.dataset.current = index;
      }
      
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        let curr = parseInt(slider.dataset.current);
        curr = (curr - 1 + imgs.length) % imgs.length;
        showSlide(curr);
      });
      
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        let curr = parseInt(slider.dataset.current);
        curr = (curr + 1) % imgs.length;
        showSlide(curr);
      });
    });

    if (isAdmin) {
      const modal = container.querySelector('#add-property-modal');
      
      container.querySelector('#add-property-btn')?.addEventListener('click', () => {
        modal.style.display = 'flex';
      });

      container.querySelector('#close-modal-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        modal.style.display = 'none';
      });

      container.querySelector('#add-property-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = container.querySelector('#prop-title').value;
        const type = container.querySelector('#prop-type').value;
        const pricePerMeter = parseFloat(container.querySelector('#prop-price').value);
        const area = parseFloat(container.querySelector('#prop-area').value);
        const owner = container.querySelector('#prop-owner').value;
        const location = container.querySelector('#prop-location').value;
        const mapEmbed = container.querySelector('#prop-map-embed').value;
        const driveLink = container.querySelector('#prop-drive-link').value;
        
        const fileInput = container.querySelector('#prop-image-file');
        let defaultImages = ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'];

        const visibilitySelect = container.querySelector('#prop-visibility');
        let visibleTo = ['all'];
        if (visibilitySelect) {
          visibleTo = Array.from(visibilitySelect.selectedOptions).map(opt => opt.value);
          if (visibleTo.includes('all')) visibleTo = ['all'];
          else visibleTo = visibleTo.map(v => parseInt(v));
        }

        function saveProperty(finalImagesArray) {
          const properties = state.get('properties');
          properties.push({
            id: Date.now(),
            title,
            type,
            pricePerMeter,
            owner,
            location,
            area,
            images: finalImagesArray,
            mapEmbed: mapEmbed,
            visibleTo: visibleTo,
            totalprice: pricePerMeter * area,
            driveLink: driveLink
          });
          
          try {
            state.set('properties', properties);
            modal.style.display = 'none';
            
            import('../app.js').then(({ showToast }) => {
              showToast('Property added successfully!', 'success');
              // re-render the page to show new property
              updateView();
            });
          } catch (error) {
            console.error(error);
            import('../app.js').then(({ showToast }) => {
              showToast('Error: Images are too large for browser storage. Please select smaller images.', 'error');
            });
          }
        }

        if (fileInput.files && fileInput.files.length > 0) {
          const files = Array.from(fileInput.files);
          const base64Images = [];
          let loaded = 0;
          
          files.forEach(file => {
            const reader = new FileReader();
            reader.onload = function(event) {
              const img = new Image();
              img.onload = function() {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                const scaleSize = MAX_WIDTH / img.width;
                canvas.width = MAX_WIDTH;
                canvas.height = img.height * scaleSize;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6); // Compress to 60% quality
                
                base64Images.push(compressedBase64);
                loaded++;
                if(loaded === files.length) {
                  saveProperty(base64Images);
                }
              };
              img.src = event.target.result;
            };
            reader.readAsDataURL(file);
          });
        } else {
          saveProperty(defaultImages);
        }
      });
    }
  }

  updateView();
  return container;
}
