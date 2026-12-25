/* Design page. It opens after Start Designing.
   Not logged in -> login page. No saved sizes -> size form. Otherwise the 3D dress form wears the chosen outfit.
   cloth.js, avatar.js, garments.js and outfits.js draw the outfit. options.js makes the 8 boxes and the price box. */

document.addEventListener('DOMContentLoaded', () => {
  if (!Login.token()) { Login.go('customize.html', 'design'); return; }
  const box = document.getElementById('designBox');

  async function openDesign() {
    box.innerHTML = '<p class="empty-note">Loading...</p>';
    try {
      // A saved design has its number in the address, such as customize.html?design=5.
      const designId = new URLSearchParams(location.search).get('design');
      const [sizes, collections, saved] = await Promise.all([Sizes.load(), api('/collections'),
        designId ? api('/designs/' + encodeURIComponent(designId), { login: true }) : null]);
      const name = saved ? saved.outfit : chosenOutfit();
      const outfit = collections.flatMap(c => c.outfits).find(o => o.name === name);

      if (!outfit) { showNoOutfit(); return; }
      if (!sizes) { location.replace('measurements.html' + location.search); return; }
      showDesign(outfit, sizes, await api(`/outfits/${outfit.id}/design`, { login: true }), saved);
    } catch (error) {
      if (error.status === 401) { Login.go('customize.html', 'expired'); return; }
      if (error.status === 404) error = oldBackend(error);
      showLoadError(box, error, openDesign);
    }
  }

  function showNoOutfit() {
    box.innerHTML = `
      <div class="form-box confirm-box">
        <p class="empty-note">Please choose an outfit first.</p>
        <div class="action-row" style="margin-top:10px;"><a class="btn" href="collections.html">See Collections</a></div>
      </div>`;
  }

  function showDesign(outfit, sizes, design, saved) {
    document.getElementById('designTitle').textContent = 'Design Your ' + outfit.name;
    WC.set('wc_selected_outfit', { outfit: outfit.name });   // so the back arrow knows which outfits to show
    document.getElementById('backArrow').href = stepBefore('customize.html')[0];
    box.innerHTML = `
      <div class="studio">
        <div class="option-column" id="leftBoxes"></div>
        <div class="studio-middle">
          <div id="viewer">
            <div class="viewer-tools">
              <button class="tool-btn" data-view="front">Front</button>
              <button class="tool-btn" data-view="side">Side</button>
              <button class="tool-btn" data-view="back">Back</button>
            </div>
            <div class="viewer-hint">Drag to turn. Scroll or pinch to zoom.</div>
            <a class="viewer-total" id="viewerTotal" href="#priceBox" title="See all prices"></a>
          </div>
        </div>
        <div class="option-column" id="rightBoxes"></div>
      </div>
      <div class="form-box price-box" id="priceBox"></div>
      <p class="viewer-note studio-note">This is a simple dress form shaped by your saved sizes. Real cloth will fall a little differently.
        You can change your sizes in <a href="profile.html">My Profile</a>.</p>`;
    startOptions(outfit, design, saved, showAvatar(outfit, sizes));
  }

  // Puts the dress form on the page. Gives null when 3D cannot be shown; the boxes and prices still work then.
  function showAvatar(outfit, sizes) {
    const viewer = document.getElementById('viewer');
    const problem = text => {
      viewer.innerHTML = `<div class="load-error" style="padding:40px 24px;"><div class="form-message error">${text}</div></div>
        <a class="viewer-total" id="viewerTotal" href="#priceBox"></a>`;
      return null;
    };

    // Three.js comes from the internet, so it is missing when the computer is offline.
    if (!window.THREE || !THREE.OrbitControls) {
      return problem('The 3D tool could not be loaded. Please check your internet connection, then refresh this page.');
    }
    try {
      const avatar = Avatar.show(viewer, outfit.name, {
        bust: Number(sizes.bust), waist: Number(sizes.waist), hips: Number(sizes.hips), height: Number(sizes.height)
      });
      viewer.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => avatar.view(b.dataset.view)));
      return avatar;
    } catch (error) {
      console.error(error);
      return problem('The 3D dress form could not be shown. Please try Google Chrome, and check that it is up to date.');
    }
  }

  openDesign();
});
