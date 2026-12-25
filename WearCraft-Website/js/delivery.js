/* The delivery form. Used by the checkout page (bag) and the boutique page (designs). */

const DELIVERY_FIELDS = ['name', 'phone', 'address', 'city', 'pincode'];

// Checks the form and shows what is wrong under each field.
// Gives { name, phone, address, city, pincode, paymentMethod }, or null when something is wrong.
function readDelivery(form) {
  const order = { paymentMethod: form.elements.paymentMethod.value };
  DELIVERY_FIELDS.forEach(f => order[f] = document.getElementById(f).value.trim());

  clearErrors([...DELIVERY_FIELDS, 'paymentMethod']);

  let ok = true;
  if (order.name.length < 2) { setError('name', 'Please enter your name.'); ok = false; }
  if (!/^[6-9][0-9]{9}$/.test(order.phone)) { setError('phone', 'Please enter a 10-digit mobile number.'); ok = false; }
  if (order.address.length < 5) { setError('address', 'Please enter your full address.'); ok = false; }
  if (order.city.length < 2) { setError('city', 'Please enter your city.'); ok = false; }
  if (!/^[1-9][0-9]{5}$/.test(order.pincode)) { setError('pincode', 'Please enter a 6-digit pincode.'); ok = false; }
  return ok ? order : null;
}
