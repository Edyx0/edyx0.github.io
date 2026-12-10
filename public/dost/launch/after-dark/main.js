// Dost · After Dark. Progressive enhancement only: every section reads and works without this file.
const motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;

// Waitlist and language forms. Sending and error wording are shared: /dost/launch/waitlist.js.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

for (const form of document.querySelectorAll('form.waitlist')) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const { email, language } = form.elements;
    const status = form.querySelector('.form-status');
    const fail = (field, message) => {
      field.setAttribute('aria-invalid', 'true');
      status.textContent = message;
      field.focus();
    };
    email.removeAttribute('aria-invalid');
    language?.removeAttribute('aria-invalid');
    status.textContent = '';

    const values = { email: email.value.trim(), language: language?.value.trim() };
    if (language && !values.language) return fail(language, 'Which language would you like? Type it in your own words.');
    if (!values.email) return fail(email, 'Please add your email address, and we’ll write when Dost is ready.');
    if (!EMAIL.test(values.email)) return fail(email, 'That doesn’t look like an email address yet. Could you check it?');

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await DostWaitlist.send(form, values);
    } catch (error) {
      status.textContent = DostWaitlist.message(error);
      button.disabled = false;
      return;
    }
    showDone(form, values);
  });
}

function showDone(form, values) {
  const done = document.createElement('div');
  done.className = 'waitlist-done';
  done.setAttribute('role', 'status');
  done.tabIndex = -1;
  done.innerHTML = '<img src="/dost/img/orb-happy-320.webp" alt="" width="64" height="64"><p><strong></strong><span></span></p>';
  done.querySelector('strong').textContent = form.classList.contains('waitlist--lang') ? 'Noted. Thank you.' : 'You’re on the list.';
  done.querySelector('span').textContent = form.dataset.success.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  form.replaceChildren(done);
  done.focus();
}

// "Join the waitlist" in the header: bring the hero field into view and put the cursor in it.
for (const link of document.querySelectorAll('[data-focus]')) {
  link.addEventListener('click', (event) => {
    const field = document.getElementById(link.dataset.focus);
    if (!field) return; // already joined: the plain #join anchor shows the thank-you
    event.preventDefault();
    field.scrollIntoView({ behavior: motionOK ? 'smooth' : 'auto', block: 'center' });
    field.focus({ preventScroll: true });
  });
}

// Subtitle tracks: choosing a language fills in the form.
const langField = document.getElementById('lang-name');
for (const button of document.querySelectorAll('button[data-lang]')) {
  button.addEventListener('click', () => {
    if (!langField?.isConnected) return;
    langField.value = button.dataset.lang;
    langField.removeAttribute('aria-invalid');
    document.getElementById('email-lang')?.focus();
  });
}

// The credit roll: rolls only when motion is welcome, and can always be paused (WCAG 2.2.2).
const roll = document.querySelector('[data-roll]');
if (roll && motionOK) {
  const track = roll.querySelector('.roll__track');
  const list = track.querySelector('.roll__list');
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  track.append(copy);
  roll.classList.add('is-rolling');
  track.style.setProperty('--roll-time', `${Math.round(list.offsetHeight / 28)}s`);
  const toggle = roll.querySelector('.roll__toggle');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const paused = roll.classList.toggle('is-paused');
    toggle.textContent = paused ? 'Play the credits' : 'Pause the credits';
  });
}

// Lights down: when the safety scene comes into view, Dost closes its eyes and the room darkens.
// Without motion (or if it's already on screen) the closed-eyes state is simply shown.
const safety = document.querySelector('.safety');
const safetyHead = safety?.querySelector('.safety__head');
if (safetyHead && motionOK && 'IntersectionObserver' in window && safetyHead.getBoundingClientRect().top > innerHeight * 0.6) {
  safety.classList.add('is-awake');
  const watcher = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    safety.classList.remove('is-awake');
    watcher.disconnect();
  }, { threshold: 0.55 });
  watcher.observe(safetyHead);
}
