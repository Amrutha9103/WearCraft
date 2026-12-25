/* WearCraft shared script: navbar, footer, search, wishlist, bag count, and talking to the backend.
   Accounts, the bag, the wishlist, orders and messages are kept in MySQL by the Spring Boot backend.
   The browser only keeps the chosen outfit, the login token, and the wishlist of a visitor who is not logged in. */

// Live Server (port 5500) shows only the pages, so the backend is at port 8080 of this computer.
// A phone, or a friend with a link, opens the pages from the backend itself, so the backend has the same address as the page.
const ON_THIS_COMPUTER = ['localhost', '127.0.0.1', ''].includes(location.hostname);
const API_URL = ON_THIS_COMPUTER ? 'http://localhost:8080/api' : location.origin + '/api';

const WC = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};

/* ---------- Login ----------
   After login the backend gives a token. It is sent with every request that needs a login. */
const Login = {
  token() { return WC.get('wc_token', null); },
  user() { return WC.get('wc_user', null); },
  save(answer) { WC.set('wc_token', answer.token); WC.set('wc_user', answer.user); },
  clear() {
    ['wc_token', 'wc_user', 'wc_cart_count', 'wc_designs'].forEach(k => localStorage.removeItem(k));
    Wishlist.forget();
  },

  // Opens the login page, then comes back to the given page.
  go(nextPage, reason) {
    location.href = 'login.html?next=' + encodeURIComponent(nextPage) + '&reason=' + reason;
  }
};

/* ---------- Talking to the backend ----------
   Example: const products = await api('/products');
   If something goes wrong it throws an error whose message can be shown to the user.
   error.status is the HTTP status (0 = no answer), error.fields holds one message for each wrong field. */
async function api(path, { method = 'GET', body, login = false } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (login) headers['Authorization'] = 'Bearer ' + Login.token();

  let response;
  try {
    response = await fetch(API_URL + path, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw apiError(await whyNoAnswer(), 0);
  }

  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  if (response.status === 401 && login) {
    Login.clear();   // the token is too old or not valid any more
    throw apiError('Please log in again.', 401);
  }
  const text = response.status >= 500
    ? 'The backend is running, but it had a problem. Please check that MySQL is running, then try again.'
    : (data && data.message) || 'Something went wrong. Please try again.';
  throw apiError(text, response.status, data && data.errors);
}

function apiError(message, status, fields) {
  return Object.assign(new Error(message), { status, fields: fields || {} });
}

// The backend says "... was not found." when a design or an order is missing.
// A 404 without that means it does not know the address yet, so it was started before the update.
function oldBackend(error) {
  return error.status === 404 && !/was not found/.test(error.message)
    ? apiError('The backend is still the old version. In Eclipse, press the red Stop button, then run it again.', 404)
    : error;
}

// Finds out why the backend did not answer, so the message tells you what to do.
async function whyNoAnswer() {
  if (location.protocol === 'file:') {
    return 'This page was opened by double-clicking. Please open it from VS Code with "Open with Live Server".';
  }
  try {
    await fetch(API_URL + '/health', { mode: 'no-cors' });
  } catch {
    return ON_THIS_COMPUTER
      ? 'The WearCraft backend is not running. Please start it in Eclipse, then try again.'
      : 'WearCraft is not answering. The computer it runs on may be off, or the internet connection is lost.';
  }
  if (ON_THIS_COMPUTER && location.port !== '5500' && location.port !== '8080') {
    return 'The backend only accepts the website from port 5500, but this page uses port ' + (location.port || '80') +
      '. Please close other Live Server windows and open the website again.';
  }
  return 'The connection was interrupted. Please try again.';
}

/* ---------- Wishlist ----------
   A list of names: outfits from the Shop and outfits to design.
   Logged in: it is kept in the account, and the browser has a copy, so the hearts show at once.
   Not logged in: it is kept in the browser, and goes into the account at the next login.
   Every change sends a "wishlist" event, so the page can draw its hearts again. */
const Wishlist = {
  changes: 0,                    // counts the clicks, so an older answer never replaces a newer click
  lastCall: Promise.resolve(),   // the calls to the backend go one after the other

  names() { return WC.get('wc_wishlist', []); },
  has(name) { return this.names().includes(name); },

  show(names) {
    WC.set('wc_wishlist', names);
    updateBadges();
    document.dispatchEvent(new Event('wishlist'));
  },

  // Adds the name, or removes it when it is already there. If the account cannot be changed, the heart
  // goes back to how it was, and the error can be shown.
  async toggle(name) {
    const before = this.names(), remove = before.includes(name);
    this.show(remove ? before.filter(n => n !== name) : [...before, name]);
    if (!Login.token() || !WC.get('wc_wishlist_in_account', false)) return;

    try {
      await this.call(remove
        ? ['/wishlist?name=' + encodeURIComponent(name), { method: 'DELETE', login: true }]
        : ['/wishlist', { method: 'POST', login: true, body: { names: [name] } }]);
    } catch (error) {
      if (error.status !== 401) {
        const now = this.names().filter(n => n !== name);
        this.show(remove ? [...now, name] : now);
      }
      throw oldBackend(error);
    }
  },

  // Gets the list of the account. The first time after login, the hearts from the browser are added to it.
  async load() {
    if (!Login.token()) return;
    const names = this.names();
    const add = !WC.get('wc_wishlist_in_account', false) && names.length > 0;
    await this.call(add ? ['/wishlist', { method: 'POST', login: true, body: { names } }] : ['/wishlist', { login: true }]);
    WC.set('wc_wishlist_in_account', true);
  },

  // Every answer is the whole list.
  call(request) {
    const change = ++this.changes;
    const answer = this.lastCall.then(() => api(...request));
    this.lastCall = answer.catch(() => {});
    return answer.then(names => { if (change === this.changes) this.show(names); });
  },

  // At logout, so the next person on this computer does not see it. It stays in the account.
  forget() {
    if (WC.get('wc_wishlist_in_account', false)) localStorage.removeItem('wc_wishlist');
    localStorage.removeItem('wc_wishlist_in_account');
  }
};

/* ---------- Small helpers used by many pages ---------- */

// Makes text safe to put inside HTML.
function esc(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text ?? '').replace(/[&<>"']/g, c => map[c]);
}

const rupees = amount => '₹' + Number(amount).toLocaleString('en-IN');
const longDate = date => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

function setError(fieldId, text) {
  const el = document.getElementById(fieldId + 'Error');
  if (el) el.textContent = text;
}

function showMessage(text, type) {
  const box = document.getElementById('formMessage');
  box.textContent = text;
  box.className = 'form-message ' + type;
}

function clearErrors(fieldIds) {
  fieldIds.forEach(f => setError(f, ''));
  document.getElementById('formMessage').className = 'form-message';
}

// Shows an error from the backend at the top of a form and under each wrong field.
function showApiError(error) {
  showMessage(error.message, 'error');
  Object.entries(error.fields).forEach(([field, text]) => setError(field, text));
}

const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// Fills a box with an error and a "Try Again" button.
function showLoadError(box, error, retry) {
  box.innerHTML = `
    <div class="load-error">
      <div class="form-message error">${esc(error.message)}</div>
      <button class="btn">Try Again</button>
    </div>`;
  box.querySelector('button').addEventListener('click', retry);
}

// Search keywords -> page
const SEARCH_MAP = {
  indian: 'indian-wear.html', anarkali: 'indian-wear.html', lehenga: 'indian-wear.html',
  saree: 'indian-wear.html', sharara: 'indian-wear.html',
  western: 'western-wear.html', 't-shirt': 'western-wear.html', tshirt: 'western-wear.html',
  jeans: 'western-wear.html', bodycon: 'western-wear.html', top: 'western-wear.html',
  korean: 'korean-wear.html', skirt: 'korean-wear.html', 'a-line': 'korean-wear.html',
  dress: 'korean-wear.html', 'co-ord': 'korean-wear.html', coord: 'korean-wear.html'
};

function renderNavbar() {
  const page = location.pathname.split('/').pop() || 'index.html';
  const link = (href, label, match) =>
    `<li><a href="${href}" class="${match ? 'active' : ''}">${label}</a></li>`;
  const isCollection = ['collections.html', 'indian-wear.html', 'western-wear.html', 'korean-wear.html'].includes(page);

  document.body.insertAdjacentHTML('afterbegin', `
    <header class="navbar">
      <div class="nav-inner">
        <a href="index.html" class="logo">WearCraft ♡</a>
        <ul class="nav-links">
          ${link('index.html', 'Home', page === 'index.html')}
          ${link('shop.html', 'Shop', page === 'shop.html')}
          ${link('collections.html', 'Collections', isCollection)}
          ${link('about.html', 'About', page === 'about.html')}
          ${link('contact.html', 'Contact', page === 'contact.html')}
        </ul>
        <div class="nav-icons">
          <a class="icon-btn" href="login.html" id="accountLink" title="Account">👤</a>
          <button class="icon-btn" id="searchBtn" title="Search">🔍</button>
          <a class="icon-btn" href="wishlist.html" title="Wishlist">♡<span class="badge" id="wishCount">0</span></a>
          <a class="icon-btn" href="cart.html" title="Shopping bag">🛍<span class="badge" id="cartCount">0</span></a>
        </div>
      </div>
      <div class="search-bar" id="searchBar">
        <input type="text" id="searchInput" placeholder="Search e.g. Anarkali, Jeans, Skirts… then press Enter">
      </div>
    </header>`);

  document.body.insertAdjacentHTML('beforeend', `
    <footer>
      <p><strong>WearCraft ♡</strong> – Your Style, Your Creation.</p>
      <p>
        <a href="index.html">Home</a><a href="about.html">About</a><a href="contact.html">Contact</a>
      </p>
      <p style="margin-top:10px;font-size:.85rem;">© 2026 WearCraft. All rights reserved.</p>
    </footer>`);

  // Search
  const bar = document.getElementById('searchBar');
  const input = document.getElementById('searchInput');
  document.getElementById('searchBtn').onclick = () => { bar.classList.toggle('open'); input.focus(); };
  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const q = input.value.trim().toLowerCase();
    const hit = Object.keys(SEARCH_MAP).find(k => q.includes(k));
    if (hit) location.href = SEARCH_MAP[hit];
    else alert('No matching collection found. Try Indian, Western, Korean or an outfit name.');
  });

  renderBackArrow(page);
  updateBadges();
  if (Login.token()) {
    document.getElementById('accountLink').href = 'profile.html';
    refreshBagCount();
    // The wishlist page loads the list itself, because it can show what went wrong.
    if (page !== 'wishlist.html') Wishlist.load().catch(() => {});
  }
}

/* ---------- Back arrow ----------
   A small arrow at the top left goes to the step before this one. */
const OUTFIT_PAGES = {
  'indian-wear.html': ['Anarkali', 'Lehenga', 'Saree', 'Sharara'],
  'western-wear.html': ['T-Shirts', 'Jeans', 'Bodycon', 'Tops'],
  'korean-wear.html': ['Korean Tops', 'Skirts', 'A-line Dresses', 'Co-ord Sets']
};

function stepBefore(page) {
  const params = new URLSearchParams(location.search);
  const fromProfile = params.get('from') === 'profile' ? ['profile.html', 'My Profile'] : null;
  const collections = ['collections.html', 'Collections'];
  switch (page) {
    case 'indian-wear.html': case 'western-wear.html': case 'korean-wear.html': return collections;
    case 'measurements.html': case 'customize.html': {
      if (fromProfile) return fromProfile;
      const outfit = params.get('outfit') || (WC.get('wc_selected_outfit', null) || {}).outfit;
      const outfitPage = Object.keys(OUTFIT_PAGES).find(p => OUTFIT_PAGES[p].includes(outfit));
      return outfitPage ? [outfitPage, 'Outfits'] : collections;
    }
    case 'order-design.html':
      return fromProfile || ['customize.html?design=' + encodeURIComponent(params.get('design')), 'My Design'];
    case 'cart.html': case 'wishlist.html': return ['shop.html', 'Shop'];
    case 'checkout.html': return ['cart.html', 'Shopping Bag'];
    case 'order-confirmation.html': return ['profile.html', 'My Profile'];
    case 'collections.html': case 'profile.html': case 'login.html': case 'register.html': return ['index.html', 'Home'];
    default: return null;
  }
}

function renderBackArrow(page) {
  const step = stepBefore(page);
  const head = document.querySelector('.page-head');
  if (!step || !head) return;
  head.insertAdjacentHTML('afterbegin',
    `<a class="back-arrow" id="backArrow" href="${esc(step[0])}" title="Back to ${step[1]}" aria-label="Back to ${step[1]}">←</a>`);
}

// Asks the backend how many items are in the bag. Without an answer, the last known number stays.
async function refreshBagCount() {
  try {
    setBagCount((await api('/cart', { login: true })).count);
  } catch (error) {
    if (error.status !== 401) return;
    updateBadges();
    document.getElementById('accountLink').href = 'login.html';
  }
}

function setBagCount(count) {
  WC.set('wc_cart_count', count);
  updateBadges();
}

function updateBadges() {
  document.getElementById('wishCount').textContent = Wishlist.names().length;
  document.getElementById('cartCount').textContent = WC.get('wc_cart_count', 0);
}

document.addEventListener('DOMContentLoaded', renderNavbar);