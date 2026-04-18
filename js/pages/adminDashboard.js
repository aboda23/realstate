import { state } from '../state.js';
import { showToast } from '../app.js';
import { t } from '../i18n.js';

export function renderAdminDashboard() {
  const container = document.createElement('div');
  container.className = 'container';
  
  const currentUser = state.getCurrentUser();
  const allUsers = state.get('users');
  const otherUsers = allUsers.filter(u => u.id !== currentUser.id);
  const properties = state.get('properties');
  const tasks = state.get('tasks');
  const leads = state.get('leads') || [];

  container.innerHTML = `
    <div style="margin-bottom: 2rem;">
      <h1 style="font-size: 2rem; color: var(--color-text);">${t('adminDashboard')}</h1>
      <p style="color: var(--color-text-muted);">${t('systemOverview')}</p>
    </div>

    <!-- Analytics -->
    <div class="grid-3">
      <div class="stat-card">
        <div class="stat-icon"><i class="fa-solid fa-users"></i></div>
        <div class="stat-content">
          <h3>${t('totalEmployees')}</h3>
          <p>${otherUsers.length}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fa-solid fa-building"></i></div>
        <div class="stat-content">
          <h3>${t('properties')}</h3>
          <p>${properties.length}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fa-solid fa-list-check"></i></div>
        <div class="stat-content">
          <h3>${t('activeTasks')}</h3>
          <p>${tasks.length}</p>
        </div>
      </div>
    </div>

    <div class="grid-2 admin-section">
      <!-- Employee Management -->
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h3><i class="fa-solid fa-user-tie" style="color: var(--color-accent); margin-right: 0.5rem;"></i> ${t('employeeManagement')}</h3>
          <button class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.85rem;" id="add-employee-btn">
            <i class="fa-solid fa-plus"></i> ${t('add')}
          </button>
        </div>
        
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>${t('name')}</th>
                <th>Role</th>
                <th>${t('action')}</th>
              </tr>
            </thead>
            <tbody>
              ${otherUsers.map(u => `
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                      <div class="avatar" style="width: 2rem; height: 2rem; font-size: 0.75rem;">${u.profilePic ? `<img src="${u.profilePic}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : u.name[0]}</div>
                      ${u.name}
                    </div>
                  </td>
                  <td>
                    <select class="role-select form-input" data-id="${u.id}" style="padding: 0.25rem; font-size: 0.85rem;">
                      <option value="employee" ${u.role === 'employee' ? 'selected' : ''}>Employee</option>
                      <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
                    </select>
                  </td>
                  <td>
                    <button class="btn-icon msg-btn" data-id="${u.id}" style="color: var(--color-accent);" title="Send Message">
                      <i class="fa-regular fa-envelope"></i>
                    </button>
                    <button class="btn-icon" style="color: var(--color-danger);" title="Revoke Access">
                      <i class="fa-solid fa-ban"></i>
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Task Management -->
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h3><i class="fa-solid fa-list-check" style="color: var(--color-accent); margin-right: 0.5rem;"></i> ${t('recentTasks')}</h3>
          <button class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.85rem;" id="assign-task-btn">
            <i class="fa-solid fa-plus"></i> ${t('assign')}
          </button>
        </div>
        
        <div class="card" style="padding: 1rem; margin-bottom: 2rem;">
          ${tasks.slice(0, 4).map(taskItem => {
            const assignee = allUsers.find(u => u.id === taskItem.assignedTo);
            return `
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem 0; border-bottom: 1px solid var(--color-border);">
                <div>
                  <h4 style="font-size: 0.95rem;">${taskItem.title}</h4>
                  <p style="font-size: 0.8rem; color: var(--color-text-muted);">${t('assignTo')}: ${assignee ? assignee.name : 'Unknown'}</p>
                </div>
                <span class="badge badge-${taskItem.status.replace('-', '')}">${taskItem.status}</span>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Recent Leads -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h3><i class="fa-solid fa-users-rectangle" style="color: var(--color-accent); margin-right: 0.5rem;"></i> ${t('recentLeads')}</h3>
        </div>
        
        <div class="card" style="padding: 1rem; max-height: 300px; overflow-y: auto;">
          ${leads.length > 0 ? leads.slice().reverse().map(l => {
            const sender = allUsers.find(u => u.id === l.from);
            return `
              <div style="padding: 1rem 0; border-bottom: 1px solid var(--color-border);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                  <strong style="color: var(--color-accent);">${l.clientName}</strong>
                  <span style="font-size: 0.75rem; color: var(--color-text-muted);">${new Date(l.date).toLocaleDateString()}</span>
                </div>
                <p style="font-size: 0.85rem; color: var(--color-text); margin-bottom: 0.25rem;"><i class="fa-solid fa-phone"></i> ${l.clientPhone}</p>
                ${l.clientIG ? `<p style="font-size: 0.85rem; margin-bottom: 0.25rem;"><i class="fa-brands fa-instagram"></i> <a href="${l.clientIG}" target="_blank" style="color: var(--color-accent);">Instagram</a></p>` : ''}
                <p style="font-size: 0.85rem; color: var(--color-text-muted); margin-top: 0.5rem;">${l.description}</p>
                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 0.5rem;">
                  <p style="font-size: 0.75rem; color: var(--color-text-muted); margin: 0;">Sent by: ${sender ? sender.name : 'Unknown'}</p>
                  <button class="btn btn-outline lead-done-btn" data-id="${l.id}" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;">
                    <i class="fa-solid fa-check"></i> ${t('done') || 'Done'}
                  </button>
                </div>
              </div>
            `;
          }).join('') : `<p style="color: var(--color-text-muted); font-size: 0.9rem; text-align: center; padding: 1rem 0;">No leads yet</p>`}
        </div>

      </div>
    </div>

    <!-- Properties Management Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 3rem; margin-bottom: 1rem;">
      <h3><i class="fa-solid fa-building" style="color: var(--color-accent); margin-right: 0.5rem;"></i> Properties Management</h3>
      <button class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.85rem;" id="add-property-btn">
        <i class="fa-solid fa-plus"></i> Add Property
      </button>
    </div>

    <!-- Add Employee Modal -->
    <div class="modal-overlay" id="employee-modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h2>${t('addNewEmployee')}</h2>
          <button class="modal-close" id="close-employee-modal"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="modal-body">
          <form id="add-employee-form">
            <div class="form-group">
              <label class="form-label">${t('name')}</label>
              <input type="text" id="emp-name" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">${t('email')}</label>
              <input type="email" id="emp-email" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">${t('password')}</label>
              <input type="password" id="emp-password" class="form-input" required>
            </div>
            <div class="modal-footer" style="padding: 1.5rem 0 0 0; border: none;">
              <button type="button" class="btn btn-outline" id="cancel-employee-btn">${t('cancel')}</button>
              <button type="submit" class="btn btn-primary">${t('add')}</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Assign Task Modal -->
    <div class="modal-overlay" id="task-modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h2>${t('assignTask')}</h2>
          <button class="modal-close" id="close-task-modal"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="modal-body">
          <form id="assign-task-form">
            <div class="form-group">
              <label class="form-label">${t('title')}</label>
              <input type="text" id="task-title" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">${t('description')}</label>
              <textarea id="task-desc" class="form-input" rows="3" required></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">${t('assignTo')}</label>
              <select id="task-assignee" class="form-input" required>
                ${otherUsers.map(u => `<option value="${u.id}">${u.name}</option>`).join('')}
              </select>
            </div>
            <div class="modal-footer" style="padding: 1.5rem 0 0 0; border: none;">
              <button type="button" class="btn btn-outline" id="cancel-task-btn">${t('cancel')}</button>
              <button type="submit" class="btn btn-primary">${t('assign')}</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Add Property Modal -->
    <div class="modal-overlay" id="property-modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h2>Add New Property</h2>
          <button class="modal-close" id="close-property-modal"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
          <form id="add-property-form">
            <div class="form-group">
              <label class="form-label">${t('title')}</label>
              <input type="text" id="prop-title" class="form-input" required placeholder="Luxury Villa">
            </div>
            <div class="form-group">
              <label class="form-label">Type</label>
              <select id="prop-type" class="form-input" required>
                <option value="Villas">Villas</option>
                <option value="Apartments">Apartments</option>
                <option value="Offices">Offices</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${t('owner')}</label>
              <input type="text" id="prop-owner" class="form-input" required placeholder="Ahmed Ali">
            </div>
            <div class="form-group">
              <label class="form-label">Owner Phone</label>
              <input type="text" id="prop-phone" class="form-input" required placeholder="01012345678">
            </div>
            <div class="form-group">
              <label class="form-label">${t('totalPrice')}</label>
              <input type="number" id="prop-price" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">Assign Property Visibility (Employees)</label>
              <select id="prop-visibility" class="form-input" multiple style="height: 100px;">
                <option value="all" selected>All Employees</option>
                ${otherUsers.map(u => `<option value="${u.id}">${u.name}</option>`).join('')}
              </select>
              <small style="color: var(--color-text-muted);">Hold Ctrl/Cmd to select multiple.</small>
            </div>
            <div class="form-group">
              <label class="form-label">Google Drive Link</label>
              <input type="url" id="prop-drive-link" class="form-input" placeholder="https://drive.google.com/...">
            </div>
            <div class="modal-footer" style="padding: 1.5rem 0 0 0; border: none;">
              <button type="button" class="btn btn-outline" id="cancel-property-btn">${t('cancel')}</button>
              <button type="submit" class="btn btn-primary">${t('add')}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  // Modals logic
  const empOverlay = container.querySelector('#employee-modal-overlay');
  const taskOverlay = container.querySelector('#task-modal-overlay');
  const propOverlay = container.querySelector('#property-modal-overlay');

  const closeEmpModal = () => empOverlay.classList.remove('active');
  const closeTaskModal = () => taskOverlay.classList.remove('active');
  const closePropModal = () => propOverlay.classList.remove('active');

  container.querySelector('#add-employee-btn').addEventListener('click', () => empOverlay.classList.add('active'));
  container.querySelector('#close-employee-modal').addEventListener('click', closeEmpModal);
  container.querySelector('#cancel-employee-btn').addEventListener('click', closeEmpModal);

  container.querySelector('#assign-task-btn').addEventListener('click', () => taskOverlay.classList.add('active'));
  container.querySelector('#close-task-modal').addEventListener('click', closeTaskModal);
  container.querySelector('#cancel-task-btn').addEventListener('click', closeTaskModal);

  container.querySelector('#add-property-btn').addEventListener('click', () => propOverlay.classList.add('active'));
  container.querySelector('#close-property-modal').addEventListener('click', closePropModal);
  container.querySelector('#cancel-property-btn').addEventListener('click', closePropModal);

  // Form Submissions
  container.querySelector('#add-employee-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#emp-name').value;
    const email = container.querySelector('#emp-email').value;
    const password = container.querySelector('#emp-password').value;
    
    const all = state.get('users');
    const newId = all.length > 0 ? Math.max(...all.map(u => u.id)) + 1 : 1;
    all.push({ id: newId, name, email, password, role: 'employee', profilePic: null });
    state.set('users', all);
    
    showToast('Employee added successfully!', 'success');
    closeEmpModal();
    window.dispatchEvent(new Event('hashchange'));
  });

  container.querySelector('#assign-task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = container.querySelector('#task-title').value;
    const description = container.querySelector('#task-desc').value;
    const assignedTo = parseInt(container.querySelector('#task-assignee').value);
    
    const all = state.get('tasks');
    const newId = all.length > 0 ? Math.max(...all.map(t => t.id)) + 1 : 1;
    all.push({ id: newId, title, description, status: 'pending', assignedTo });
    state.set('tasks', all);
    
    showToast('Task assigned successfully!', 'success');
    closeTaskModal();
    window.dispatchEvent(new Event('hashchange'));
  });

  container.querySelector('#add-property-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = container.querySelector('#prop-title').value;
    const type = container.querySelector('#prop-type').value;
    const owner = container.querySelector('#prop-owner').value;
    const ownerPhone = container.querySelector('#prop-phone').value;
    const totalprice = parseInt(container.querySelector('#prop-price').value);
    const driveLink = container.querySelector('#prop-drive-link').value;
    
    const visibilitySelect = container.querySelector('#prop-visibility');
    let visibleTo = Array.from(visibilitySelect.selectedOptions).map(opt => opt.value);
    if (visibleTo.includes('all')) visibleTo = ['all'];
    else visibleTo = visibleTo.map(v => parseInt(v));

    const all = state.get('properties');
    const newId = all.length > 0 ? Math.max(...all.map(p => p.id)) + 1 : 1;
    
    all.push({ 
      id: newId, title, type, owner, ownerPhone, visibleTo, totalprice, driveLink,
      pricePerMeter: Math.floor(totalprice/100), location: 'New Location', area: 100,
      images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80']
    });
    state.set('properties', all);
    
    showToast('Property added successfully!', 'success');
    closePropModal();
    window.dispatchEvent(new Event('hashchange'));
  });

  // Events for table actions
  container.querySelectorAll('.msg-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      const u = allUsers.find(x => x.id == id);
      const msg = prompt(`Send a message to ${u.name}:`);
      if (msg) {
        const msgs = state.get('messages') || [];
        msgs.push({ id: Date.now(), to: u.id, from: 'Admin', content: msg, date: new Date().toISOString() });
        state.set('messages', msgs);
        showToast('Message sent successfully!', 'success');
      }
    });
  });

  container.querySelectorAll('.role-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const id = parseInt(e.currentTarget.dataset.id);
      const newRole = e.currentTarget.value;
      const all = state.get('users');
      const u = all.find(x => x.id === id);
      if (u) {
        u.role = newRole;
        state.set('users', all);
        showToast(`${u.name} is now an ${newRole}`, 'success');
      }
    });
  });

  container.querySelectorAll('.lead-done-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.currentTarget.dataset.id);
      let allLeads = state.get('leads') || [];
      allLeads = allLeads.filter(l => l.id !== id);
      state.set('leads', allLeads);
      showToast('Lead marked as done', 'success');
      window.dispatchEvent(new Event('hashchange'));
    });
  });

  return container;
}
