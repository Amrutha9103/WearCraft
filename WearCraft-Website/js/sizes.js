/* Shared by the size form and the design page.
   Sizes are saved in MySQL for each account, so the user fills them in only once. */

const Sizes = {
  // Gives the saved sizes in inches, or null when the user has not saved any yet.
  load() { return api('/measurements', { login: true }).catch(sizeError); },
  save(sizes) { return api('/measurements', { method: 'PUT', body: sizes, login: true }).catch(sizeError); }
};

function sizeError(error) {
  throw oldBackend(error);
}

// 63 -> 5 ft 3 in (160 cm)
function heightText(inches) {
  return `${Math.floor(inches / 12)} ft ${inches % 12} in (${Math.round(inches * 2.54)} cm)`;
}

// The outfit picked on a collection page: from the address, or the last one picked before logging in.
function chosenOutfit() {
  return new URLSearchParams(location.search).get('outfit')
    || (WC.get('wc_selected_outfit', null) || {}).outfit
    || null;
}
