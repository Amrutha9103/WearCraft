/* Boutique page: shows the boutiques with their ratings, takes the address and orders one saved design.
   The design's number is in the address (?design=5). The backend works out the price and the delivery date. */

document.addEventListener('DOMContentLoaded', () => {
  const designId = new URLSearchParams(location.search).get('design');
  const note = document.getElementById('orderNote');
  const form = document.getElementById('orderForm');
  if (!Login.token()) { location.href = 'login.html'; return; }
  let boutiques = [], design = null;

  document.getElementById('name').value = Login.user().name;

  const chosenBoutique = () => {
    const input = document.querySelector('[name=boutique]:checked');
    return input && boutiques.find(b => String(b.id) === input.value);
  };

  async function loadOrder() {
    note.innerHTML = '<p class="empty-note">Loading your design...</p>';
    try {
      [boutiques, design] = await Promise.all([api('/boutiques', { login: true }),
        api('/designs/' + encodeURIComponent(designId), { login: true })]);
      showBoutiques();
      showSummary();
      note.innerHTML = '';
      document.getElementById('orderLayout').hidden = false;
    } catch (error) {
      if (error.status === 401) { location.href = 'login.html?reason=expired'; return; }
      showLoadError(note, oldBackend(error), loadOrder);
    }
  }

  function showBoutiques() {
    const box = document.getElementById('boutiques');
    box.innerHTML = boutiques.map(b => `
      <label class="boutique">
        <input type="radio" name="boutique" value="${b.id}">
        <span class="boutique-info">
          <strong>${esc(b.name)}</strong> <small>${esc(b.city)}</small><br>
          ${starsPicture(b.stars)} <b>${b.stars.toFixed(1)}</b> <small>(${b.ratings} ratings)</small><br>
          <span>${esc(b.service)}</span><br>
          <small>Delivery in about ${b.deliveryDays} days, by ${dayText(b.deliveryDate)}</small>
        </span>
      </label>`).join('');
    box.addEventListener('change', () => { setError('boutique', ''); showSummary(); });
  }

  function showSummary() {
    const boutique = chosenBoutique();
    document.getElementById('summary').innerHTML = `
      <div class="design-photo">${designPhoto(design)}</div>
      <h3 style="margin:12px 0 4px;">${esc(design.outfit)}</h3>
      ${choiceLines(design, true)}
      <div class="summary-row"><span>Delivery</span><span>Free</span></div>
      <div class="summary-row summary-total"><span>Total</span><span>${rupees(design.total)}</span></div>
      <div class="profile-row"><span>Boutique</span><strong>${boutique ? esc(boutique.name) : 'Not chosen yet'}</strong></div>
      ${boutique ? `<div class="profile-row"><span>Estimated delivery</span><strong>${dayText(boutique.deliveryDate)}</strong></div>` : ''}
      <p class="size-hint">It will be made to your saved sizes. You can change them in <a href="profile.html"><u>My Profile</u></a>.</p>`;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const order = readDelivery(form), boutique = chosenBoutique();
    if (!boutique) {
      setError('boutique', 'Please choose a boutique.');
      document.getElementById('boutiques').scrollIntoView({ block: 'center' });
    }
    if (!order || !boutique) return;

    const button = form.querySelector('button');
    button.disabled = true;   // stops a double click from ordering twice
    try {
      const placed = await api(`/orders/design?designId=${design.id}&boutiqueId=${boutique.id}`, { method: 'POST', login: true, body: order });
      location.replace('order-confirmation.html?id=' + placed.id + '&new=1');
    } catch (error) {
      if (error.status === 401) { location.href = 'login.html?reason=expired'; return; }
      showApiError(error);
      document.getElementById('formMessage').scrollIntoView({ block: 'center' });
      button.disabled = false;
    }
  });

  loadOrder();
});
