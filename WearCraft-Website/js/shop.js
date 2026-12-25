/* Shop page logic: gets the ready-made outfits from the backend and filters them.
   cards.js makes the cards with the heart and the Add to Cart button. */

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('shopGrid');
  const filterButtons = document.querySelectorAll('.filter-btn');
  let products = [];
  let filter = 'All';

  async function loadProducts() {
    grid.innerHTML = '<p class="empty-note" style="grid-column:1/-1;">Loading outfits...</p>';
    try {
      products = await api('/products');
      renderProducts();
    } catch (error) {
      showLoadError(grid, error, loadProducts);
    }
  }

  function renderProducts() {
    const list = filter === 'All' ? products : products.filter(p => p.collection === filter + ' Wear');
    grid.innerHTML = list.map(productCard).join('');
    connectCards(grid, products, 'shop.html');
  }

  filterButtons.forEach(btn => btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    if (products.length) renderProducts();
  }));

  loadProducts();
});
