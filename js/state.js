// Initial dummy data
const initialData = {
  language: 'en',
  users: [
    { id: 1, name: 'Admin User', email: 'admin@wecomm.com', password: 'password', role: 'admin', profilePic: null },
    { id: 2, name: 'John Doe', email: 'employee@wecomm.com', password: 'password', role: 'employee', profilePic: null }
  ],
  properties: [
    { id: 1, title: 'Luxury Villa', type: 'Villas', pricePerMeter: 5000, owner: 'Ahmed Ali', ownerPhone: '01001234567', visibleTo: ['all'], location: 'New Cairo', area: 350, images: ['https://images.unsplash.com/photo-1613490908578-15c1238b50f2?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'], totalprice: 1750000, mapEmbed: '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d110502.61185038481!2d31.3920973!3d30.0594838!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14583fa60b21beeb%3A0x79dfb296e8423bba!2sNew%20Cairo%20City%2C%20Cairo%20Governorate!5e0!3m2!1sen!2seg!4v1700000000000!5m2!1sen!2seg" width="100%" height="300" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>' },
    { id: 2, title: 'Modern Office', type: 'Offices', pricePerMeter: 3000, owner: 'Sara Hassan', ownerPhone: '01112233445', visibleTo: ['all'], location: 'Maadi', area: 120, images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'], totalprice: 360000, mapEmbed: '' },
    { id: 3, title: 'Downtown Apartment', type: 'Apartments', pricePerMeter: 2000, owner: 'Omar Zaki', ownerPhone: '01223344556', visibleTo: ['all'], location: 'Zamalek', area: 150, images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'], totalprice: 300000, mapEmbed: '' }
  ],
  tasks: [
    { id: 1, title: 'Follow up with client', description: 'Call Ahmed about the villa.', status: 'pending', assignedTo: 2 },
    { id: 2, title: 'Prepare office contract', description: 'Draft the contract for Sara.', status: 'in-progress', assignedTo: 2 },
    { id: 3, title: 'Site visit', description: 'Visit Zamalek apartment.', status: 'done', assignedTo: 2 }
  ],
  messages: [
    { id: 1, to: 2, from: 'Admin', content: 'Please review the latest property listings.', date: new Date().toISOString() }
  ],
  leads: [
    { id: 1, from: 2, clientName: 'Mona Youssef', clientPhone: '01011122233', clientIG: 'https://instagram.com/mona', description: 'Interested in the modern office in Maadi.', date: new Date().toISOString() }
  ],
  currentUser: null
};

// State manager
export const state = {
  get(key) {
    const data = localStorage.getItem(`wecomm_${key}`);
    if (data) return JSON.parse(data);
    
    // Fallback to initial
    if (initialData[key] !== undefined) {
      this.set(key, initialData[key]);
      return initialData[key];
    }
    return null;
  },
  
  set(key, value) {
    localStorage.setItem(`wecomm_${key}`, JSON.stringify(value));
  },
  
  init() {
    if (!localStorage.getItem('wecomm_users')) {
      this.set('language', initialData.language);
      this.set('users', initialData.users);
      this.set('properties', initialData.properties);
      this.set('tasks', initialData.tasks);
      this.set('messages', initialData.messages);
      this.set('leads', initialData.leads);
      this.set('currentUser', null);
    }
  },
  
  login(email, password) {
    const users = this.get('users');
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      this.set('currentUser', user);
      return true;
    }
    return false;
  },
  
  logout() {
    this.set('currentUser', null);
  },
  
  getCurrentUser() {
    return this.get('currentUser');
  }
};
