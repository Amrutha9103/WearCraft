/* The 8 boxes with choices (4 on the left, 4 on the right), and the price box at the bottom with Save and Order.
   The boxes, choices, prices and metres of cloth come from MySQL through the backend. */

const PHONE = matchMedia('(max-width: 900px)');   // the same width as in style.css

// design = { metres, boxes: [{ position, label, type, soldByMetre, firstOptionId, options: [{ id, name, hexCode, price }] }] }
// saved = the saved design that was opened, or null for a new one.
// avatar = the dress form, or null when 3D cannot be shown. It wears the new design after every change.
function startOptions(outfit, design, saved, avatar) {
  const boxes = design.boxes, metres = Number(design.metres);

  // What is picked in each box: { position: option id }.
  // Changes that are not saved yet are kept in the browser, so they are still there after a refresh or the back arrow.
  const draftName = () => saved ? 'saved design ' + saved.id : outfit.name;
  const savedPicks = () => Object.fromEntries(saved.choices.map(c => [c.position, c.optionId]));
  const start = WC.get('wc_designs', {})[draftName()] || (saved ? savedPicks() : {});
  const picked = {};
  const pickFirst = () => boxes.forEach(b => picked[b.position] = b.firstOptionId);
  pickFirst();
  // An empty box of a saved design stays empty.
  if (saved) boxes.forEach(b => picked[b.position] = null);
  boxes.forEach(b => { if (b.options.some(o => o.id === start[b.position])) picked[b.position] = start[b.position]; });

  // True when everything on the page is already in Saved Designs.
  const isSaved = () => Boolean(saved) && boxes.every(b => (picked[b.position] || null) === (savedPicks()[b.position] || null));

  const chosen = box => box.options.find(o => o.id === picked[box.position]) || null;
  // Cloth costs the price of 1 metre x the metres this outfit needs. Everything else has one price.
  const priceOf = (box, option) => Number(option.price) * (box.soldByMetre ? metres : 1);

  /* ---------- The boxes ---------- */

  // The choices of a box in groups: [{ title, options }]. Laces and colours are sorted by colour, the other boxes are one group.
  function groupsOf(box) {
    const sorted = { LACE: LACE_COLOURS, COLOUR: COLOUR_GROUPS, DENIM_COLOUR: { 'Blue and Teal': [], ...COLOUR_GROUPS } }[box.type];   // jeans start with blue
    if (!sorted) return [{ title: '', options: box.options }];
    const left = new Map(box.options.map(o => [o.name, o]));
    const take = names => names.filter(n => left.has(n)).map(n => { const o = left.get(n); left.delete(n); return o; });
    const none = { title: '', options: take(['No Lace']) };
    const byColour = Object.entries(sorted).map(([title, names]) => ({ title, options: take(names) }));
    return [none, ...byColour, { title: 'More', options: [...left.values()] }].filter(g => g.options.length);
  }

  // The dot in front of a choice. A lace with two colours has a dot with both.
  function dotOf(box, option) {
    const lace = box.type === 'LACE' && LACES[option.name];
    if (lace) return `<i style="background:linear-gradient(90deg, ${lace.colour} 50%, ${lace.net || lace.colour} 50%)"></i>`;
    return option.hexCode ? `<i style="background:${esc(option.hexCode)}"></i>` : '';
  }

  const columns = [document.getElementById('leftBoxes'), document.getElementById('rightBoxes')];
  boxes.forEach(box => {
    const el = document.createElement('div');
    el.className = 'option-box';
    el.innerHTML = `
      <button class="option-head" aria-expanded="false"><strong>${esc(box.label)}<small>▾</small></strong><span></span></button>
      <div class="option-list">
        ${box.options.length > 24 ? `<input class="option-search" type="search" placeholder="Find in ${box.options.length} choices" aria-label="Find a choice">` : ''}${groupsOf(box).map(group => `<div class="option-group">
        ${group.title ? `<h4>${group.title}</h4>` : ''}${group.options.map(o => `
        <button class="option-row" data-id="${o.id}" data-name="${esc((o.name + (group.title && ' ' + group.title)).toLowerCase())}">
          ${dotOf(box, o)}${esc(o.name)}
          <em>${Number(o.price) ? rupees(o.price) + (box.soldByMetre ? ' / m' : '') : 'Free'}</em>
        </button>`).join('')}</div>`).join('')}
      </div>`;
    const column = columns[box.position <= 4 ? 0 : 1];
    column.appendChild(el);
    box.element = el;

    // A click opens the box and closes the other boxes on that side. A second click closes it again.
    el.querySelector('.option-head').addEventListener('click', () => {
      const open = !el.classList.contains('open');
      const group = PHONE.matches ? document.querySelector('.studio') : column;   // on a phone only one box is open
      group.querySelectorAll('.option-box').forEach(other => {
        other.classList.toggle('open', open && other === el);
        other.querySelector('.option-head').setAttribute('aria-expanded', open && other === el);
      });
      if (open) showPicked(el);
      // On a phone the open box moves up, so it is right under the dress form.
      if (open && PHONE.matches) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Long lists have a search field: only the names with these letters stay. For laces and colours a heading works too, such as "pink".
    const search = el.querySelector('.option-search');
    if (search) search.addEventListener('input', () => {
      const letters = search.value.trim().toLowerCase();
      el.querySelectorAll('.option-row').forEach(row =>
        row.hidden = !row.dataset.name.includes(letters));
      // A heading without choices under it goes away too.
      el.querySelectorAll('.option-group').forEach(group => group.hidden = !group.querySelector('.option-row:not([hidden])'));
    });
    el.querySelectorAll('.option-row').forEach(row => row.addEventListener('click', () => {
      picked[box.position] = Number(row.dataset.id);
      update();
    }));
  });

  // Scrolls the list, not the page, to the choice that is picked.
  function showPicked(el) {
    const row = el.querySelector('.selected'), list = el.querySelector('.option-list');
    if (row) list.scrollTop = row.offsetTop - list.offsetTop - 40;
  }

  /* ---------- After every change ---------- */

  function update() {
    keepDraft();

    boxes.forEach(box => {
      const option = chosen(box);
      box.element.querySelector('.option-head span').textContent = option ? option.name : 'Not chosen yet';
      box.element.querySelectorAll('.option-row').forEach(row =>
        row.classList.toggle('selected', Number(row.dataset.id) === picked[box.position]));
    });
    showPrices();
    try {
      if (avatar) avatar.wear(choicesForDressForm());
    } catch (error) {
      console.error(error);   // the dress form keeps the last design, and the prices are still right
    }
  }

  function keepDraft() {
    const all = WC.get('wc_designs', {});
    if (isSaved()) delete all[draftName()];
    else all[draftName()] = { ...picked };
    WC.set('wc_designs', all);
  }

  // The names of all choices, such as { SLEEVE: 'Puff' }, and the colour codes.
  // A saree has two colour boxes, so the second one becomes COLOUR2 and hex2.
  function choicesForDressForm() {
    const choices = {};
    boxes.forEach(box => {
      const second = box.type in choices ? '2' : '', option = chosen(box);
      choices[box.type + second] = option ? option.name : null;
      if (option && option.hexCode) choices['hex' + second] = option.hexCode;
    });
    return choices;
  }

  function showPrices() {
    let total = 0;
    const lines = boxes.map(box => {
      const option = chosen(box);
      if (!option) return `<div class="price-line empty"><span><b>${esc(box.label)}:</b> not chosen yet</span><strong>–</strong></div>`;
      const price = priceOf(box, option);
      total += price;
      const sum = box.soldByMetre ? `, ${rupees(option.price)} × ${metres} metres` : '';
      return `<div class="price-line"><span><b>${esc(box.label)}:</b> ${esc(option.name)}${sum}</span><strong>${rupees(price)}</strong></div>`;
    });
    const missing = boxes.filter(box => !chosen(box)).map(box => box.label.toLowerCase());

    const priceBox = document.getElementById('priceBox');
    priceBox.innerHTML = `
      <h2 style="margin-bottom:10px;">Your Price</h2>
      <div class="price-lines">${lines.join('')}</div>
      <div class="price-end">
        <div class="total-price">Total: ${rupees(total)}</div>
        <div class="btn-row">
          <button class="btn btn-outline" id="startAgain">Start Again</button>
          <button class="btn btn-outline" id="saveBtn" ${isSaved() ? 'disabled' : ''}>${isSaved() ? 'Saved ♥' : saved ? 'Save Changes' : 'Save Design'}</button>
          <button class="btn" id="orderBtn">Order This Outfit</button>
        </div>
      </div>
      ${missing.length ? `<p class="price-tip">Still to choose: ${esc(missing.join(' and '))}.</p>` : ''}
      ${isSaved() ? '<p class="price-tip">This design is in <a href="profile.html#savedDesigns">Saved Designs</a> in My Profile.</p>' : ''}
      <div class="form-message" id="designMessage"></div>`;
    document.getElementById('startAgain').addEventListener('click', () => { pickFirst(); update(); });
    document.getElementById('saveBtn').addEventListener('click', save);
    document.getElementById('orderBtn').addEventListener('click', order);
    document.getElementById('viewerTotal').textContent = 'Total ' + rupees(total);
  }

  /* ---------- Save and order ---------- */

  function showProblem(text) {
    const message = document.getElementById('designMessage');
    message.textContent = text;
    message.className = 'form-message error';
    message.scrollIntoView({ block: 'nearest' });
  }

  // Saves the design to the account. Gives true when it worked.
  async function save() {
    const buttons = document.querySelectorAll('#priceBox button');
    buttons.forEach(b => b.disabled = true);   // stops a double click from saving twice

    const choices = {};
    boxes.forEach(b => { if (picked[b.position]) choices[b.position] = picked[b.position]; });
    const drafts = WC.get('wc_designs', {});
    try {
      const body = { outfitId: outfit.id, choices, picture: avatar ? avatar.picture() : null };
      const answer = await api(saved ? '/designs/' + saved.id : '/designs', { method: saved ? 'PUT' : 'POST', login: true, body });
      delete drafts[draftName()];
      WC.set('wc_designs', drafts);
      saved = answer;
      // From now on this page belongs to the saved design, also after a refresh.
      const address = new URLSearchParams(location.search);
      address.set('design', saved.id);
      history.replaceState(null, '', '?' + address);
      update();
      return true;
    } catch (error) {
      if (error.status === 401) {
        // The login is too old. The choices stay in the browser, so nothing is lost after logging in again.
        WC.set('wc_designs', { ...drafts, [outfit.name]: { ...picked } });
        WC.set('wc_selected_outfit', { outfit: outfit.name });
        Login.go('customize.html', 'expired');
        return false;
      }
      buttons.forEach(b => b.disabled = false);
      showProblem(error.message);
      return false;
    }
  }

  async function order() {
    const empty = boxes.find(box => !chosen(box));
    if (empty) {
      if (!empty.element.classList.contains('open')) empty.element.querySelector('.option-head').click();
      showProblem(`Please choose ${empty.label.toLowerCase()} first. That box is open now.`);
      return;
    }
    if (isSaved() || await save()) location.href = 'order-design.html?design=' + saved.id;
  }

  update();
}
