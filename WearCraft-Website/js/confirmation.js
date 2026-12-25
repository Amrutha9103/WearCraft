/* Order confirmation page: shows one order of the logged-in user. The order number is in the address (?id=5). */

const PAYMENT_NAMES = { COD: 'Cash on Delivery', DEMO_UPI: 'UPI (demo)', DEMO_CARD: 'Card (demo)' };

document.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('orderBox');
  const params = new URLSearchParams(location.search);
  if (!Login.token()) { location.href = 'login.html'; return; }

  async function loadOrder() {
    box.innerHTML = '<p class="empty-note">Loading your order...</p>';
    try {
      const orders = await api('/orders', { login: true });
      const order = orders.find(o => String(o.id) === params.get('id'));
      if (order) renderOrder(order);
      else box.innerHTML = '<p class="empty-note">This order was not found. <a href="profile.html"><u>See my orders</u></a></p>';
    } catch (error) {
      if (error.status === 401) { location.href = 'login.html?reason=expired'; return; }
      showLoadError(box, error, loadOrder);
    }
  }

  function renderOrder(o) {
    if (params.get('new')) {
      document.getElementById('pageTitle').textContent = 'Thank You! Your Order Is Placed ♡';
      document.getElementById('pageNote').textContent = 'We have saved your order. You can always find it in your profile.';
    }
    box.innerHTML = `
      <div class="form-box confirm-box">
        <h2>Order #${o.id}</h2>
        ${o.items.map(i => `
        <div class="bag-item">
          <div class="bag-photo">${i.design ? designPhoto(i.design) : `<img src="images/${esc(i.img)}" alt="${esc(i.name)}" onerror="this.style.display='none'">`}</div>
          <div class="bag-info"><h3>${esc(i.name)}</h3><p>${i.design ? 'Made to your sizes' : 'Size ' + esc(i.size)} &middot; Quantity ${i.quantity}</p></div>
          <div class="bag-line-total">${rupees(i.lineTotal)}</div>
        </div>
        ${i.design ? `<div class="order-choices">${choiceLines(i.design)}</div>` : ''}`).join('')}
        <div class="summary-row summary-total"><span>Total</span><span>${rupees(o.total)}</span></div>
        ${o.boutique ? `
        <div class="profile-row"><span>Boutique</span><strong>${esc(o.boutique)}, ${esc(o.boutiqueCity)}</strong></div>
        <div class="profile-row delivery-row"><span>Estimated delivery</span><strong>${dayText(o.deliveryDate)}</strong></div>` : ''}
        <div class="profile-row"><span>Date</span><strong>${longDate(o.date)}</strong></div>
        <div class="profile-row"><span>Payment</span><strong>${esc(PAYMENT_NAMES[o.paymentMethod] || o.paymentMethod)}</strong></div>
        <div class="profile-row"><span>Status</span><strong>${esc(o.status)}</strong></div>
        <h3 style="margin:18px 0 6px;">Delivery To</h3>
        <p>${esc(o.name)}<br>${esc(o.address)}<br>${esc(o.city)} – ${esc(o.pincode)}<br>Mobile: ${esc(o.phone)}</p>
        ${o.boutique ? `
        <h3 style="margin:18px 0 2px;">Rate ${esc(o.boutique)}</h3>
        <p class="size-hint" id="rateNote">${o.stars ? 'Thank you! You can still change your stars.' : 'After you get your outfit, click a star. It helps others to choose.'}</p>
        <div id="rateStars">${[1, 2, 3, 4, 5].map(n => `
          <button class="rate-star ${n <= o.stars ? 'on' : ''}" data-stars="${n}" title="${n} out of 5" aria-label="${n} out of 5 stars">★</button>`).join('')}
        </div>` : ''}
        <div class="action-row">
          <a class="btn" href="shop.html">Continue Shopping</a>
          <a class="btn btn-outline" href="profile.html">My Orders</a>
        </div>
      </div>`;
    box.querySelectorAll('.rate-star').forEach(b => b.addEventListener('click', () => rate(o, Number(b.dataset.stars))));
  }

  // Saves the stars. The boutique's average on the boutique page changes with it.
  async function rate(order, stars) {
    try {
      renderOrder(await api(`/orders/${order.id}/rating`, { method: 'PUT', login: true, body: { stars } }));
    } catch (error) {
      if (error.status === 401) { location.href = 'login.html?reason=expired'; return; }
      const rateNote = document.getElementById('rateNote');
      rateNote.textContent = error.message;
      rateNote.className = 'field-error';
    }
  }

  loadOrder();
});
