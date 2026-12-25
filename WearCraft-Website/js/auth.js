/* Register, Login and Profile logic.
   The backend checks the details, keeps users in MySQL, and stores passwords only as BCrypt hashes. */

// After login, only these pages can be opened next.
const NEXT_PAGES = ['shop.html', 'wishlist.html', 'cart.html', 'checkout.html', 'measurements.html', 'customize.html'];

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(location.search);
  const next = NEXT_PAGES.includes(params.get('next')) ? params.get('next') : null;

  /* ---------- REGISTER ---------- */
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    keepNext('login.html');

    registerForm.addEventListener('submit', async event => {
      event.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim().toLowerCase();
      const password = document.getElementById('password').value;
      const confirm = document.getElementById('confirm').value;

      clearErrors(['name', 'email', 'password', 'confirm']);

      let ok = true;
      if (name.length < 2) { setError('name', 'Please enter your name.'); ok = false; }
      if (!validEmail(email)) { setError('email', 'Please enter a valid email address.'); ok = false; }
      if (password.length < 8) { setError('password', 'Password must be at least 8 characters.'); ok = false; }
      if (confirm !== password) { setError('confirm', 'Passwords do not match.'); ok = false; }
      if (!ok) return;

      const button = registerForm.querySelector('button');
      button.disabled = true;
      try {
        Login.save(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
        showMessage(next ? 'Account created! Taking you back...' : 'Account created! Taking you to your profile...', 'success');
        setTimeout(() => location.href = next || 'profile.html', 1000);
      } catch (error) {
        showApiError(error);
        button.disabled = false;
      }
    });
  }

  /* ---------- LOGIN ---------- */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    keepNext('register.html');
    if (params.get('reason') === 'bag') showMessage('Please log in or create an account to use your shopping bag.', 'error');
    if (params.get('reason') === 'design') showMessage('Please log in or create an account, so we can save your sizes and designs.', 'error');
    if (params.get('reason') === 'expired') showMessage('Please log in again.', 'error');

    loginForm.addEventListener('submit', async event => {
      event.preventDefault();
      const email = document.getElementById('email').value.trim().toLowerCase();
      const password = document.getElementById('password').value;

      clearErrors(['email', 'password']);

      let ok = true;
      if (!validEmail(email)) { setError('email', 'Please enter a valid email address.'); ok = false; }
      if (password.length === 0) { setError('password', 'Please enter your password.'); ok = false; }
      if (!ok) return;

      const button = loginForm.querySelector('button');
      button.disabled = true;
      try {
        Login.save(await api('/auth/login', { method: 'POST', body: { email, password } }));
        location.href = next || 'profile.html';
      } catch (error) {
        showApiError(error);
        button.disabled = false;
      }
    });
  }

  // The link between Login and Register remembers which page to open afterwards.
  function keepNext(page) {
    if (next) document.querySelector('.auth-switch a').href = page + '?next=' + next;
  }

  /* ---------- PROFILE ---------- */
  if (document.getElementById('profileBox')) {
    if (!Login.token()) { location.href = 'login.html'; return; }   // not logged in

    document.getElementById('logoutBtn').addEventListener('click', () => {
      Login.clear();
      location.href = 'index.html';
    });
    showProfile();
    showSizes();
    showDesigns();
  }
});

async function showSizes() {
  const list = document.getElementById('sizesList');
  list.innerHTML = '<p class="empty-note">Loading your sizes...</p>';
  try {
    const sizes = await Sizes.load();
    const row = (name, value) => `<div class="profile-row"><span>${name}</span><strong>${value}</strong></div>`;
    list.innerHTML = (sizes
      ? row('Bust', Number(sizes.bust) + ' inches') + row('Waist', Number(sizes.waist) + ' inches') +
        row('Hips', Number(sizes.hips) + ' inches') + row('Height', heightText(Math.round(sizes.height)))
      : '<p class="empty-note">You have not added your sizes yet.</p>') +
      `<div style="margin-top:20px;"><a class="btn btn-outline" href="measurements.html?from=profile">${sizes ? 'Edit Sizes' : 'Add Sizes'}</a></div>`;
  } catch (error) {
    if (error.status === 401) { location.href = 'login.html?reason=expired'; return; }
    showLoadError(list, error, showSizes);
  }
}

async function showDesigns() {
  const list = document.getElementById('designsList');
  list.innerHTML = '<p class="empty-note">Loading your designs...</p>';
  try {
    const designs = await api('/designs', { login: true });
    list.innerHTML = designs.length === 0
      ? '<p class="empty-note">You have not saved any designs yet. <a href="collections.html"><u>Choose an outfit</u></a></p>'
      : `<div class="design-grid">${designs.map(d => `
        <div class="design-card" data-id="${d.id}">
          <a class="design-photo" href="customize.html?design=${d.id}&from=profile">${designPhoto(d)}</a>
          <h3>${esc(d.outfit)}</h3>
          <p>${esc(d.choices.filter(c => /Colour|Fabric|Denim/.test(c.label)).map(c => c.name).join(', '))}</p>
          <p><strong>${rupees(d.total)}</strong> &middot; ${new Date(d.date).toLocaleDateString('en-IN')}</p>
          <a class="btn" href="${d.choices.length < 8 ? `customize.html?design=${d.id}&from=profile` : `order-design.html?design=${d.id}&from=profile`}">${d.choices.length < 8 ? 'Finish It' : 'Order'}</a>
          <div><a class="link-btn" href="customize.html?design=${d.id}&from=profile">Edit</a> <button class="link-btn" data-delete="${d.id}">Delete</button></div>
        </div>`).join('')}</div>`;
    list.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', () => deleteDesign(b.dataset.delete)));
    // The list came after the page, so a link to this box has to move the page again.
    if (location.hash === '#savedDesigns') document.getElementById('savedDesigns').scrollIntoView();
  } catch (error) {
    if (error.status === 401) { location.href = 'login.html?reason=expired'; return; }
    showLoadError(list, oldBackend(error), showDesigns);
  }
}

async function deleteDesign(id) {
  if (!confirm('Delete this saved design? Orders you already placed stay as they are.')) return;
  try {
    await api('/designs/' + id, { method: 'DELETE', login: true });
    const drafts = WC.get('wc_designs', {});
    delete drafts['saved design ' + id];   // changes that were not saved yet
    WC.set('wc_designs', drafts);
    showDesigns();
  } catch (error) {
    if (error.status === 401) { location.href = 'login.html?reason=expired'; return; }
    showLoadError(document.getElementById('designsList'), error, showDesigns);
  }
}

function showAccount(user) {
  document.getElementById('profileName').textContent = user.name;
  document.getElementById('profileEmail').textContent = user.email;
  document.getElementById('profileJoined').textContent = longDate(user.joined);
}

async function showProfile() {
  const list = document.getElementById('ordersList');
  showAccount(Login.user());
  list.innerHTML = '<p class="empty-note">Loading your orders...</p>';
  try {
    const [user, orders] = await Promise.all([api('/auth/me', { login: true }), api('/orders', { login: true })]);
    showAccount(user);
    list.innerHTML = orders.length === 0
      ? '<p class="empty-note">You have not placed any orders yet.</p>'
      : orders.map(o => `
        <a class="order-item" href="order-confirmation.html?id=${o.id}">
          <strong>Order #${o.id}</strong> &middot; ${new Date(o.date).toLocaleDateString('en-IN')}<br>
          Items: ${o.items.reduce((n, i) => n + i.quantity, 0)} &middot; Total: ${rupees(o.total)} &middot; Status: ${esc(o.status)}
          ${o.boutique ? `<br>${esc(o.boutique)} &middot; Estimated delivery: ${dayText(o.deliveryDate)}` : ''}
          <span class="order-open">See what you ordered →</span>
        </a>`).join('');
  } catch (error) {
    if (error.status === 401) { location.href = 'login.html?reason=expired'; return; }
    showLoadError(list, error, showProfile);
  }
}
