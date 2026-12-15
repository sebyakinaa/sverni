(() => {
  'use strict';

  // This account also hosts a portfolio. Track only the Sverni landing page.
  if (location.origin !== 'https://sebyakinaa.github.io' ||
      !/^\/sverni\/(?:index\.html)?$/.test(location.pathname) ||
      !document.querySelector('#lead-form') ||
      window.SverniAnalytics) return;

  const pixelId = '3829420';
  const debug = new URLSearchParams(location.search).get('vk_debug') === '1';
  const confirmedSubmissions = new Set();
  const handledClicks = new WeakSet();
  const pageUrl = location.origin + location.pathname;
  let referrer = '';
  try {
    const previousPage = new URL(document.referrer);
    referrer = previousPage.origin + previousPage.pathname;
  } catch {
    // An empty referrer is normal for direct visits.
  }

  function push(event) {
    try {
      const queue = window._tmr || (window._tmr = []);
      // Explicit URLs omit query parameters and fragments that may contain PII.
      const hit = { ...event, url: pageUrl, referrer };
      queue.push(hit);
      if (debug) console.info('[Сверни VK]', JSON.stringify(hit));
    } catch {
      // Analytics failures must never interrupt navigation or form submission.
    }
  }

  window.SverniAnalytics = Object.freeze({
    leadSaved(requestId) {
      if (!requestId || confirmedSubmissions.has(requestId)) return;
      confirmedSubmissions.add(requestId);
      push({ type: 'reachGoal', id: pixelId, goal: 'early_access_submit' });
    }
  });

  // Standard Top.Mail.Ru / VK pageView. Hash navigation does not add views.
  push({ id: pixelId, type: 'pageView', start: Date.now() });
  if (!document.getElementById('tmr-code')) {
    const script = document.createElement('script');
    script.id = 'tmr-code';
    script.async = true;
    script.src = 'https://top-fwz1.mail.ru/js/code.js';
    script.referrerPolicy = 'origin';
    document.head.append(script);
  }

  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || handledClicks.has(event)) return;
    let destination;
    try {
      destination = new URL(link.href, location.href);
    } catch {
      return;
    }
    if (destination.origin !== location.origin ||
        destination.pathname !== location.pathname ||
        destination.hash !== '#early-access') return;
    handledClicks.add(event);
    push({ type: 'reachGoal', id: pixelId, goal: 'early_access_click' });
  }, { capture: true });
})();
