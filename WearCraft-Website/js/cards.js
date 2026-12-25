/* The cards of ready-made outfits, used by the Shop and the Wishlist: photo, price, size, heart and Add to Cart.
   The page needs <div class="toast" id="toast"></div> for the short messages at the bottom. */

let toastTimer;
function showToast(message, time = 2000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), time);
}

const heartButton = name => `<button class="heart" data-wish="${esc(name)}" title="Wishlist">♡</button>`;
const cardPhoto = item =>
  `<div class="img-wrap"><img src="images/${esc(item.img)}" alt="${esc(item.name)}" onerror="this.style.display='none'"></div>`;

function productCard(p) {
  return `
    <div class="card shop-card">
      ${heartButton(p.name)}
      ${cardPhoto(p)}
      <div class="card-body">
        <span class="tag">${esc(p.collection)}</span>
        <h3>${esc(p.name)}</h3>
        <div class="price">${rupees(p.price)}</div>
        <select class="size-select" id="size-${p.id}" aria-label="Size">
          <option>S</option><option>M</option><option>L</option><option>XL</option>
        </select><br>
        <button class="btn" data-add="${p.id}">Add to Cart</button>
      </div>
    </div>`;
}

// Makes the buttons of all cards inside the grid work. page = where to come back to after a login.
function connectCards(grid, products, page) {
  grid.querySelectorAll('[data-add]').forEach(button =>
    button.addEventListener('click', () => addToCart(button, products.find(p => p.id === Number(button.dataset.add)), page)));
  grid.querySelectorAll('.heart').forEach(heart =>
    heart.addEventListener('click', () => toggleWish(heart.dataset.wish)));
  drawHearts();
}

function drawHearts() {
  document.querySelectorAll('.heart').forEach(heart => heart.textContent = Wishlist.has(heart.dataset.wish) ? '♥' : '♡');
}
document.addEventListener('wishlist', drawHearts);

async function toggleWish(name) {
  showToast(name + (Wishlist.has(name) ? ' removed from your wishlist' : ' added to your wishlist ♥'));
  try {
    await Wishlist.toggle(name);
  } catch (error) {
    showToast(error.message, 5000);
  }
}

async function addToCart(button, product, page) {
  if (!Login.token()) { Login.go(page, 'bag'); return; }

  const size = document.getElementById('size-' + product.id).value;
  button.disabled = true;
  try {
    const bag = await api('/cart/items', { method: 'POST', login: true, body: { productId: product.id, size, quantity: 1 } });
    setBagCount(bag.count);
    showToast(product.name + ' (' + size + ') added to your bag ✓');
  } catch (error) {
    if (error.status === 401) { Login.go(page, 'expired'); return; }
    showToast(error.message, 5000);
  }
  button.disabled = false;
}
