/* Checkout page: shows the order summary and places the order. delivery.js checks the delivery form.
   The backend works out the total itself. Payment is only a demo. */

document.addEventListener('DOMContentLoaded', () => {
  const note = document.getElementById('checkoutNote');
  const box = document.getElementById('checkoutBox');
  const form = document.getElementById('checkoutForm');
  if (!Login.token()) { Login.go('checkout.html', 'bag'); return; }

  document.getElementById('name').value = Login.user().name;

  async function loadSummary() {
    note.innerHTML = '<p class="empty-note">Loading your bag...</p>';
    try {
      const bag = await api('/cart', { login: true });
      setBagCount(bag.count);
      if (bag.items.length === 0) { location.replace('cart.html'); return; }   // nothing to order

      document.getElementById('summary').innerHTML = bag.items.map(i => `
        <div class="summary-row"><span>${esc(i.name)} (${esc(i.size)}) × ${i.quantity}</span><span>${rupees(i.lineTotal)}</span></div>`).join('') + `
        <div class="summary-row"><span>Delivery</span><span>Free</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>${rupees(bag.total)}</span></div>`;
      note.innerHTML = '';
      box.hidden = false;
    } catch (error) {
      if (error.status === 401) { Login.go('checkout.html', 'expired'); return; }
      showLoadError(note, error, loadSummary);
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const order = readDelivery(form);
    if (!order) return;

    const button = form.querySelector('button');
    button.disabled = true;   // stops a double click from ordering twice
    try {
      const placed = await api('/orders', { method: 'POST', login: true, body: order });
      setBagCount(0);
      location.replace('order-confirmation.html?id=' + placed.id + '&new=1');
    } catch (error) {
      if (error.status === 401) { Login.go('checkout.html', 'expired'); return; }
      showApiError(error);
      document.getElementById('formMessage').scrollIntoView({ block: 'center' });
      button.disabled = false;
    }
  });

  loadSummary();
});
