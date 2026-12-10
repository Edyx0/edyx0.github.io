// Dost · B · Signal. Two jobs only: the forms and the phone menu. Sending is shared: /dost/launch/waitlist.js.

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

for (const form of document.querySelectorAll('form[data-form]')) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = form.querySelector('input[type="email"]');
    const lang = form.querySelector('input[name="language"]');
    const msg = form.querySelector('[data-msg]');
    const note = form.querySelector('[data-note]');

    const fail = (input, text) => {
      input.setAttribute('aria-invalid', 'true');
      msg.textContent = text;
      input.focus();
    };
    if (lang && !lang.value.trim()) return fail(lang, 'Which language would you like? Type it in the first box.');
    if (!email.value.trim()) return fail(email, 'Please type your email address first.');
    if (!EMAIL.test(email.value.trim())) return fail(email, 'That email doesn’t look quite right. Could you check it?');

    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const data = { email: email.value.trim(), language: lang?.value.trim() || 'English', source: form.id };

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await DostWaitlist.send(form, { email: data.email, language: lang ? data.language : '' });
    } catch (error) {
      msg.textContent = DostWaitlist.message(error);
      return;
    } finally {
      button.disabled = false;
    }

    const langSlot = note.querySelector('[data-lang]');
    if (langSlot) langSlot.textContent = data.language;
    // The closing card is a Dost step ("Step 1 of 1"): mark it done and let the orb smile.
    const count = form.querySelector('.island__count');
    if (count) count.textContent = 'Done';
    const orb = form.querySelector('.island__orb');
    if (orb) orb.src = 'img/orb-happy-160.webp';
    form.classList.add('is-done');
    note.hidden = false;
    msg.textContent = '';
    note.setAttribute('tabindex', '-1');
    note.focus({ preventScroll: true });
  });
  // Clear the error as soon as the person starts fixing it.
  form.addEventListener('input', (event) => {
    if (event.target.hasAttribute('aria-invalid')) {
      event.target.removeAttribute('aria-invalid');
      form.querySelector('[data-msg]').textContent = '';
    }
  });
}

// Phone menu: the nav opens under the band like the island expanding.
const menuBtn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
const setMenu = (open) => {
  menuBtn.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
};
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
});
