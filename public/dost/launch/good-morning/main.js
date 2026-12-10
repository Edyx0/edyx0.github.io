// Dost · A · Good Morning. Small, dependency-free behaviour for the single page.

// Greet the reader the way the app greets Margaret: by the time of day.
const greeting = document.querySelector('[data-greeting]');
if (greeting) {
  const h = new Date().getHours();
  greeting.textContent = h >= 5 && h < 12 ? 'Good morning.' : h >= 12 && h < 18 ? 'Good afternoon.' : 'Good evening.';
}

// The header is transparent over the morning light at the top, and white with a hairline once the page moves.
const header = document.querySelector('[data-header]');
const onScroll = () => header.classList.toggle('is-top', window.scrollY <= 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Scroll reveals. Content is visible by default; .is-in starts a short entrance just before an element scrolls into view.
const motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
if (motionOK && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('motion');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px 8% 0px', threshold: 0 });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}

// Waitlist and language forms. Sending and error wording are shared: /dost/launch/waitlist.js.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const check = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9.5l3.6 3.4L14.5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function say(msg, state, parts) {
  msg.dataset.state = state;
  msg.textContent = '';
  if (state === 'done') {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.innerHTML = check; // static markup, no user input
    tag.append(parts.tag);
    msg.append(tag, document.createElement('br'));
    const strong = document.createElement('strong');
    strong.textContent = parts.title;
    msg.append(strong, ' ', parts.text);
  } else {
    msg.textContent = parts;
  }
}

document.querySelectorAll('form[data-waitlist]').forEach((form) => {
  const email = form.querySelector('input[type="email"]');
  const language = form.querySelector('input[name="language"]');
  const msg = form.querySelector('[data-msg]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const address = email.value.trim();
    const lang = language ? language.value.trim() : '';

    if (language && !lang) {
      language.setAttribute('aria-invalid', 'true');
      say(msg, 'error', 'Please tell us which language you’d like.');
      language.focus();
      return;
    }
    if (!EMAIL.test(address)) {
      email.setAttribute('aria-invalid', 'true');
      say(msg, 'error', address
        ? 'That email doesn’t look quite right. It should look like name@example.com.'
        : 'Please type your email address first.');
      email.focus();
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await DostWaitlist.send(form, { email: address, language: lang });
    } catch (error) {
      say(msg, 'error', DostWaitlist.message(error));
      msg.focus();
      return;
    } finally {
      button.disabled = false;
    }

    form.classList.add('is-done');
    if (language) {
      say(msg, 'done', { tag: 'Noted', title: 'Thank you.', text: `We’ve added ${lang} to the list, and we’ll write to you if it’s coming.` });
    } else {
      say(msg, 'done', { tag: 'On the list', title: 'Thank you.', text: 'We’ll write to you when Dost is ready.' });
    }
    msg.focus();
  });

  form.addEventListener('input', (event) => {
    if (event.target.getAttribute('aria-invalid') === 'true') {
      event.target.removeAttribute('aria-invalid');
      msg.textContent = '';
      delete msg.dataset.state;
    }
  });
});

// The step card: show the next step on request (no auto-advance, so nothing moves on its own).
const island = document.querySelector('[data-island]');
const next = document.querySelector('[data-island-next]');
if (island && next) {
  const steps = [
    { count: 'Step 1 of 4', text: 'Open David’s chat' },
    { count: 'Step 2 of 4', text: 'Tap the plus sign at the bottom left' },
    { count: 'Step 3 of 4', text: 'Choose the photo of the roses' },
    { count: 'Step 4 of 4', text: 'Press send' },
    { count: 'Done', text: 'Your photo is on its way. Nicely done.', pills: ['Something else', 'That’s all'] },
  ];
  const count = island.querySelector('[data-island-count]');
  const step = island.querySelector('[data-island-step]');
  const pills = island.querySelectorAll('.island-pill');
  const orb = island.querySelector('.island-orb');
  let i = 1;
  next.hidden = false;
  next.addEventListener('click', () => {
    i = (i + 1) % steps.length;
    const s = steps[i];
    island.classList.add('is-changing');
    window.setTimeout(() => {
      count.textContent = s.count;
      step.textContent = s.text;
      const [a, b] = s.pills || ['Say it again', 'Stop'];
      pills[0].textContent = a;
      pills[1].textContent = b;
      orb.src = s.pills ? 'img/dost-happy.png' : 'img/dost-listening.png';
      next.textContent = s.pills ? 'Start again' : 'Show the next step';
      island.classList.remove('is-changing');
    }, motionOK ? 280 : 0);
  });
}
