// Shared by the four Dost launch-idea pages (/dost/launch/<idea>/). Each page keeps its own form design and
// script; this does the sending and the error wording, so all twelve forms behave alike.
// The endpoint comes from <meta name="dost-waitlist-endpoint">, set at build time from PUBLIC_DOST_WAITLIST_ENDPOINT.
(() => {
  const endpoint = document.querySelector('meta[name="dost-waitlist-endpoint"]')?.content.trim() || '';
  const closed = () => Object.assign(new Error('Sign-ups are not open yet'), { status: 0 });

  window.DostWaitlist = {
    // Resolves when the endpoint accepts the sign-up; throws with .status otherwise (0 = no endpoint set).
    async send(form, { email, language }) {
      if (!endpoint) throw closed();
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email,
          // Same shape as the /dost/signup/ form and dost-server's language requests.
          ...(language ? { language: `other:${language}` } : {}),
          source: `edizyl.com${location.pathname}#${form.id || form.dataset.source || 'form'}`,
        }),
      });
      if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });
    },

    message(error) {
      const status = error?.status;
      if (status === 0) return 'Sign-ups aren’t open yet. Please come back soon.';
      if (status === 429) return 'That’s a lot of tries from here. Please wait a few minutes and try again.';
      if (status >= 400 && status < 500) return 'We couldn’t add that address. Please check it and try again.';
      if (status >= 500) return 'Something went wrong on our side. Please try again in a minute.';
      return 'We couldn’t reach the waitlist. Please check your connection and try again.';
    },
  };

  // Test-only switcher between the ideas: hide it for this visit if it's in the way.
  const switcher = document.querySelector('.dw-switch');
  try { if (sessionStorage.getItem('dw-switch-hidden')) switcher?.remove(); } catch {}
  switcher?.querySelector('.dw-switch__hide')?.addEventListener('click', () => {
    try { sessionStorage.setItem('dw-switch-hidden', '1'); } catch {}
    switcher.remove();
  });
})();
