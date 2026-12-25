/* Shopping bag page: shows the bag from the backend, changes quantities, removes items. */

document.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('bagBox');
  if (!Login.token()) { Login.go('cart.html', 'bag'); return; }

  async function loadBag() {
    box.innerHTML = '<p class="empty-note">Loading your bag...</p>';
    try {
      renderBag(await api('/cart', { login: true }));
    } catch (error) {
      if (error.status === 401) { Login.go('cart.html', 'expired'); return; }
      showLoadError(box, error, loadBag);
    }
  }

  function renderBag(bag) {
    setBagCount(bag.count);
    if (bag.items.length === 0) {
      box.innerHTML = `
        <div class="form-box confirm-box">
          <p class="empty-note">Your bag is empty.</p>
          <div class="action-row" style="margin-top:10px;"><a class="btn" href="shop.html">Go to Shop</a></div>
        </div>`;
      return;
    }

    box.innerHTML = `
      <div class="bag-layout">
        <div class="form-box">
          <div id="formMessage" class="form-message"></div>
          <div>${bag.items.map(i => `
            <div class="bag-item" data-id="${i.id}" data-quantity="${i.quantity}">
              <div class="bag-photo"><img src="images/${esc(i.img)}" alt="${esc(i.name)}" onerror="this.style.display='none'"></div>
              <div class="bag-info">
                <h3>${esc(i.name)}</h3>
                <p>Size ${esc(i.size)} &middot; ${rupees(i.price)} each</p>
                <div class="qty">
                  <button class="qty-btn" data-step="-1" aria-label="One less" ${i.quantity <= 1 ? 'disabled' : ''}>−</button>
                  <strong>${i.quantity}</strong>
                  <button class="qty-btn" data-step="1" aria-label="One more" ${i.quantity >= 10 ? 'disabled' : ''}>+</button>
                  <button class="link-btn" data-remove>Remove</button>
                </div>
              </div>
              <div class="bag-line-total">${rupees(i.lineTotal)}</div>
            </div>`).join('')}
          </div>
        </div>
        <div class="form-box summary-box-wide">
          <h2 style="margin-bottom:12px;">Bag Total</h2>
          <div class="summary-row"><span>Items</span><span>${bag.count}</span></div>
          <div class="summary-row"><span>Delivery</span><span>Free</span></div>
          <div class="summary-row summary-total"><span>Total</span><span>${rupees(bag.total)}</span></div>
          <a class="btn" href="checkout.html">Checkout</a>
        </div>
      </div>`;

    box.querySelectorAll('.bag-item').forEach(row => {
      const path = '/cart/items/' + row.dataset.id;
      row.querySelectorAll('[data-step]').forEach(btn => btn.addEventListener('click', () =>
        changeBag(path, { method: 'PATCH', body: { quantity: Number(row.dataset.quantity) + Number(btn.dataset.step) } })));
      row.querySelector('[data-remove]').addEventListener('click', () => changeBag(path, { method: 'DELETE' }));
    });
  }

  // Sends one change. The backend answers with the whole bag and its new total.
  async function changeBag(path, request) {
    const buttons = [...box.querySelectorAll('button')].filter(b => !b.disabled);
    buttons.forEach(b => b.disabled = true);
    try {
      renderBag(await api(path, { ...request, login: true }));
    } catch (error) {
      if (error.status === 401) { Login.go('cart.html', 'expired'); return; }
      if (error.status === 404) { loadBag(); return; }   // already removed in another tab
      showMessage(error.message, 'error');
      buttons.forEach(b => b.disabled = false);
    }
  }

  loadBag();
});
