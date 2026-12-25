/* Small pieces to show a saved design, boutique stars and delivery dates.
   Used by My Profile, the boutique page and the order page. */

// The photo of the dress form. Designs without one show the photo of the outfit.
function designPhoto(design) {
  return `<img src="${design.picture ? esc(design.picture) : 'images/' + esc(design.img)}" alt="${esc(design.outfit)}">`;
}

// All 8 choices, one per line. Boxes where nothing is picked are left out.
function choiceLines(design, withPrices) {
  return design.choices.map(c => `
    <div class="choice-line"><span>${esc(c.label)}</span><span>${esc(c.name)}${withPrices ? ` <em>${rupees(c.price)}</em>` : ''}</span></div>`).join('');
}

// 4.5 -> five stars, filled up to the middle of the last one
function starsPicture(stars) {
  return `<span class="stars" role="img" aria-label="${stars} out of 5 stars"><i style="width:${stars * 20}%">★★★★★</i>★★★★★</span>`;
}

// '2027-01-06' -> 6 January 2027. The time keeps it on the same day everywhere.
const dayText = day => longDate(day + 'T12:00:00');
