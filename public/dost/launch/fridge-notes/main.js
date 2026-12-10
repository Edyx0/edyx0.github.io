// C · Fridge Notes: forms (front end only), marker reveals, small conveniences.
(() => {
  const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

  const say = (msg, text, isError) => {
    msg.textContent = text;
    msg.classList.toggle('is-error', Boolean(isError));
  };

  function checkEmail(input, msg) {
    const value = input.value.trim();
    if (EMAIL.test(value)) {
      input.removeAttribute('aria-invalid');
      return value;
    }
    input.setAttribute('aria-invalid', 'true');
    say(msg, value ? 'That email doesn’t look quite right. Could you check it?' : 'Please type your email address first.', true);
    input.focus();
    return null;
  }

  function showDone(form, title, line) {
    form.classList.add('is-done');
    const note = document.createElement('p');
    note.className = 'sticky done-note';
    note.tabIndex = -1;
    const strong = document.createElement('strong');
    strong.textContent = title;
    note.append(strong, line);
    form.querySelector('.form-msg').before(note);
    note.focus({ preventScroll: true });
  }

  async function send(form, payload, onDone) {
    const msg = form.querySelector('.form-msg');
    // Sending and error wording are shared: /dost/launch/waitlist.js.
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await DostWaitlist.send(form, payload);
      say(msg, '');
      onDone();
    } catch (error) {
      say(msg, DostWaitlist.message(error), true);
    } finally {
      button.disabled = false;
    }
  }

  // Waitlist forms (hero and back cover).
  document.querySelectorAll('form.waitlist').forEach(form => {
    const input = form.querySelector('input[type="email"]');
    const msg = form.querySelector('.form-msg');
    input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); say(msg, ''); });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const email = checkEmail(input, msg);
      if (!email) return;
      send(form, { email, source: form.id }, () =>
        showDone(form, 'You’re on the list.', ` We’ll write to ${email} when Dost is ready for your iPhone.`));
    });
  });

  // Language request (the tear-off flyer).
  const langForm = document.getElementById('language-form');
  if (langForm) {
    const msg = langForm.querySelector('.form-msg');
    const email = langForm.querySelector('input[type="email"]');
    const otherBox = langForm.querySelector('.other-lang');
    const otherInput = langForm.querySelector('#lang-other');
    langForm.addEventListener('change', event => {
      if (event.target.name !== 'language') return;
      otherBox.hidden = event.target.value !== 'other';
      if (!otherBox.hidden) otherInput.focus();
      say(msg, '');
    });
    email.addEventListener('input', () => { email.removeAttribute('aria-invalid'); say(msg, ''); });
    langForm.addEventListener('submit', event => {
      event.preventDefault();
      const picked = langForm.querySelector('input[name="language"]:checked');
      let language = picked ? picked.value : '';
      if (language === 'other') language = otherInput.value.trim();
      if (!language) {
        say(msg, picked ? 'Which language? Type it in the box.' : 'Please tear off a language first.', true);
        (picked ? otherInput : langForm.querySelector('input[name="language"]')).focus();
        return;
      }
      const address = checkEmail(email, msg);
      if (!address) return;
      send(langForm, { email: address, language, source: 'language' }, () =>
        showDone(langForm, `Noted: ${language}.`, ` We’ll write to ${address} when Dost can speak it.`));
    });
  }

  // Header button: go to the hero form and put the cursor in the email field.
  document.querySelectorAll('[data-jump-email]').forEach(link => {
    link.addEventListener('click', event => {
      const field = document.getElementById(link.dataset.jumpEmail);
      if (!field) return;
      event.preventDefault();
      field.focus({ preventScroll: true });
      field.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });

  // TODO(links): Privacy, Terms and Contact pages don't exist yet; keep the placeholders from jumping to the top.
  document.querySelectorAll('a[data-todo]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

  // Marker marks draw on as they come into view (only when motion is allowed).
  const root = document.documentElement;
  const targets = document.querySelectorAll('[data-reveal]');
  if (!root.classList.contains('motion') || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -15% 0px' });
  targets.forEach(el => io.observe(el));
})();
