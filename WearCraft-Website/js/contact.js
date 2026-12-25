/* Contact form: checks the fields, then sends the message to the backend,
   which saves it in the MySQL "contact_messages" table. */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');

  form.addEventListener('submit', async event => {
    event.preventDefault();   // stop the page from reloading

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    clearErrors(['name', 'email', 'subject', 'message']);

    // Check each field
    let ok = true;
    if (name.length < 2) { setError('name', 'Please enter your name.'); ok = false; }
    if (!validEmail(email)) { setError('email', 'Please enter a valid email address.'); ok = false; }
    if (subject.length < 3) { setError('subject', 'Please enter a subject.'); ok = false; }
    if (message.length < 10) { setError('message', 'Message must be at least 10 characters.'); ok = false; }
    if (!ok) return;

    const button = form.querySelector('button');
    button.disabled = true;
    try {
      await api('/contact', { method: 'POST', body: { name, email, subject, message } });
      form.reset();
      showMessage('Thank you, ' + name + '! Your message has been received. We will get back to you soon.', 'success');
    } catch (error) {
      showApiError(error);
    }
    button.disabled = false;
  });
});
