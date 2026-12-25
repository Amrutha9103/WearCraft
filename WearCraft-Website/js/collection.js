/* Reusable logic for indian-wear / western-wear / korean-wear.
   Each page defines window.COLLECTION = { name, items: [{name, img, desc}] } before loading this file. */

document.addEventListener('DOMContentLoaded', () => {
  const { name: collectionName, items } = window.COLLECTION;
  const grid = document.getElementById('outfitGrid');
  let selected = null;

  grid.innerHTML = items.map((o, i) => `
    <div class="card" data-index="${i}">
      <button class="heart" data-wish="${o.name}" title="Add to wishlist">♡</button>
      <div class="img-wrap"><img src="images/${o.img}" alt="${o.name}" onerror="this.style.display='none'"></div>
      <div class="card-body"><h3>${o.name}</h3><p>${o.desc}</p></div>
    </div>`).join('');

  const cards = grid.querySelectorAll('.card');

  // Mark wishlist hearts
  const refreshHearts = () =>
    grid.querySelectorAll('.heart').forEach(h => h.textContent = Wishlist.has(h.dataset.wish) ? '♥' : '♡');
  refreshHearts();
  document.addEventListener('wishlist', refreshHearts);

  // Card selection: one pink border at a time
  cards.forEach(card => card.addEventListener('click', e => {
    if (e.target.classList.contains('heart')) return;
    cards.forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selected = items[card.dataset.index].name;
    WC.set('wc_selected_outfit', { collection: collectionName, outfit: selected });
  }));

  // Wishlist toggle
  grid.querySelectorAll('.heart').forEach(h => h.addEventListener('click', () =>
    Wishlist.toggle(h.dataset.wish).catch(error => alert(error.message))));

  // Start Designing
  document.getElementById('startBtn').addEventListener('click', () => {
    if (!selected) { alert('Please select an outfit before you start designing.'); return; }
    location.href = `customize.html?collection=${encodeURIComponent(collectionName)}&outfit=${encodeURIComponent(selected)}`;
  });
});