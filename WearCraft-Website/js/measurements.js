/* Size form: asks for bust, waist, hips and height, and saves them to the account.
   The same form is used later to edit the saved sizes. */

// The smallest and largest size we accept, in inches. The backend checks the same limits.
const SIZE_LIMITS = {
  bust:  { label: 'Bust',  min: 26, max: 60 },
  waist: { label: 'Waist', min: 20, max: 56 },
  hips:  { label: 'Hips',  min: 28, max: 66 }
};
const SHORTEST = 48, TALLEST = 78;   // 4 ft 0 in to 6 ft 6 in

document.addEventListener('DOMContentLoaded', () => {
  if (!Login.token()) { Login.go('measurements.html', 'design'); return; }

  const form = document.getElementById('sizesForm');
  const status = document.getElementById('sizesStatus');
  // Goes back to the profile if the form was opened there. Otherwise to the design page, with the chosen outfit.
  const nextPage = new URLSearchParams(location.search).get('from') === 'profile'
    ? 'profile.html' : 'customize.html' + location.search;

  const height = document.getElementById('height');
  for (let inches = SHORTEST; inches <= TALLEST; inches++) {
    height.add(new Option(heightText(inches), inches));
  }

  async function openForm() {
    status.innerHTML = '<p class="empty-note">Loading...</p>';
    try {
      const saved = await Sizes.load();
      if (saved) {
        Object.keys(SIZE_LIMITS).forEach(f => document.getElementById(f).value = saved[f]);
        height.value = Math.round(saved.height);
        document.getElementById('sizesIntro').textContent = 'Change anything you like, then save.';
        document.getElementById('cancelLink').href = nextPage;
        document.getElementById('cancelRow').hidden = false;
      }
      status.innerHTML = '';
      document.getElementById('sizesCard').hidden = false;
    } catch (error) {
      if (error.status === 401) { Login.go('measurements.html', 'expired'); return; }
      showLoadError(status, error, openForm);
    }
  }

  // Gives the text to show under a field, or '' when the size is fine.
  function checkSize(field, text) {
    const { label, min, max } = SIZE_LIMITS[field];
    if (!text) return `Please enter your ${label.toLowerCase()} size.`;
    if (!/^\d+(\.\d{1,2})?$/.test(text)) return 'Please enter a number, such as 32 or 32.5.';
    if (Number(text) < min || Number(text) > max) {
      return `${label} must be ${min} to ${max} inches.` +
        (Number(text) > max ? ' If you measured in cm, divide by 2.54.' : '');
    }
    return '';
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    clearErrors([...Object.keys(SIZE_LIMITS), 'height']);

    const sizes = {};
    let firstWrong = null;
    Object.keys(SIZE_LIMITS).forEach(field => {
      const text = document.getElementById(field).value.trim();
      const problem = checkSize(field, text);
      setError(field, problem);
      if (problem) firstWrong = firstWrong || field;
      sizes[field] = Number(text);
    });
    if (!height.value) {
      setError('height', 'Please choose your height.');
      firstWrong = firstWrong || 'height';
    }
    sizes.height = Number(height.value);
    if (firstWrong) { document.getElementById(firstWrong).focus(); return; }

    const button = form.querySelector('button');
    button.disabled = true;
    try {
      await Sizes.save(sizes);
      location.href = nextPage;
    } catch (error) {
      if (error.status === 401) { Login.go('measurements.html', 'expired'); return; }
      showApiError(error);
      button.disabled = false;
    }
  });

  openForm();
});
