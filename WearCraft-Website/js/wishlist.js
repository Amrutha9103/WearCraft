/* Wishlist page: every outfit with a heart. Outfits from the Shop can go into the bag, outfits to design open the design page.
   common.js keeps the list, cards.js makes the cards. */

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('wishGrid'), note = document.getElementById('wishNote');
  let products = [], outfits = [];

  async function loadWishlist() {
    grid.innerHTML = '<p class="empty-note" style="grid-column:1/-1;">Loading your wishlist...</p>';
    try {
      const [shop, collections] = await Promise.all([api('/products'), api('/collections'), Wishlist.load()]);
      products = shop;
      outfits = collections.flatMap(c => c.outfits.map(o => ({ ...o, collection: c.name })));
      showWishlist();
      document.addEventListener('wishlist', showWishlist);   // a heart was clicked
    } catch (error) {
      if (error.status === 401) { Login.go('wishlist.html', 'expired'); return; }
      showLoadError(grid, oldBackend(error), loadWishlist);
    }
  }

  function showWishlist() {
    // The newest heart comes first.
    const cards = Wishlist.names().reverse().map(name => {
      const product = products.find(p => p.name === name), outfit = outfits.find(o => o.name === name);
      return product ? productCard(product) : outfit ? outfitCard(outfit) : '';
    }).join('');

    grid.innerHTML = cards || `
      <div class="load-error">
        <p class="empty-note">Your wishlist is empty. Tap ♡ on an outfit you like, and it will wait for you here.</p>
        <a class="btn" href="shop.html">Go to Shop</a>
      </div>`;
    connectCards(grid, products, 'wishlist.html');
    note.hidden = Boolean(Login.token()) || !cards;
  }

  // One of the 12 outfits that can be designed. Its price depends on the choices, so there is no price here.
  function outfitCard(o) {
    return `
      <div class="card shop-card">
        ${heartButton(o.name)}
        ${cardPhoto(o)}
        <div class="card-body">
          <span class="tag">${esc(o.collection)}</span>
          <h3>${esc(o.name)}</h3>
          <p>Design it your way. The price depends on your choices.</p>
          <a class="btn" href="customize.html?collection=${encodeURIComponent(o.collection)}&outfit=${encodeURIComponent(o.name)}">Start Designing</a>
        </div>
      </div>`;
  }

  loadWishlist();
});
