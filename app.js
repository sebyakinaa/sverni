(() => {
  'use strict';
  const config = window.SVERNI_CONFIG || {};
  const form = document.querySelector('#lead-form');
  const contact = document.querySelector('#contact');
  const label = document.querySelector('#contact-label');
  const error = document.querySelector('#contact-error');
  const consent = form.elements.consent;
  const consentError = document.querySelector('#consent-error');
  const status = document.querySelector('#form-status');
  const submit = form.querySelector('[type=submit]');
  const success = document.querySelector('#success');
  const frame = document.querySelector('#lead-frame');
  let pending = null;
  let timer = null;

  const getChannel = () => form.querySelector('[name=channel]:checked').value;
  const showError = (element, msg) => { element.textContent = msg; element.hidden = !msg; };
  const showStatus = (msg, isError = false) => {
    status.textContent = msg;
    status.hidden = !msg;
    status.classList.toggle('is-error', isError);
  };
  const setBusy = busy => {
    submit.disabled = busy;
    submit.textContent = busy ? 'Отправляем…' : 'Хочу попробовать';
    form.setAttribute('aria-busy', String(busy));
  };
  const fail = msg => {
    clearTimeout(timer);
    pending = null;
    setBusy(false);
    showStatus(msg, true);
  };
  const complete = () => {
    if (!pending) return;
    const confirmedRequestId = pending;
    clearTimeout(timer);
    pending = null;
    setBusy(false);
    form.reset();
    form.hidden = true;
    success.hidden = false;
    success.focus({preventScroll: true});
    try {
      window.SverniAnalytics?.leadSaved(confirmedRequestId);
    } catch {
      // A blocked or broken advertising script must not affect a saved lead.
    }
  };
  function updateContact(reset = false) {
    const telegram = getChannel() === 'telegram';
    contact.type = telegram ? 'text' : 'email';
    contact.inputMode = telegram ? 'text' : 'email';
    contact.autocomplete = telegram ? 'username' : 'email';
    contact.placeholder = telegram ? '@username' : 'name@example.com';
    label.textContent = telegram ? 'Твой Telegram' : 'Твой email';
    if (reset) { contact.value = ''; showStatus(''); }
    showError(error, '');
    contact.removeAttribute('aria-invalid');
  }
  if (['email', 'telegram'].includes(config.contactMode)) {
    form.querySelectorAll('[name=channel]').forEach(radio => {
      radio.checked = radio.value === config.contactMode;
      radio.closest('.option').hidden = radio.value !== config.contactMode;
    });
    form.querySelector('.contact-options').hidden = true;
  }
  updateContact();
  form.querySelectorAll('[name=channel]').forEach(radio => radio.addEventListener('change', () => updateContact(true)));
  contact.addEventListener('input', () => { showError(error, ''); contact.removeAttribute('aria-invalid'); if (!pending) showStatus(''); });
  consent.addEventListener('change', () => showError(consentError, ''));

  window.addEventListener('message', event => {
    if (!pending || config.provider !== 'google-sheets') return;
    if (!event.origin.startsWith('https://')) return;
    let host;
    try { host = new URL(event.origin).hostname; } catch { return; }
    if (!/(^|\.)(googleusercontent\.com|script\.google\.com)$/.test(host)) return;
    const data = event.data;
    if (!data || data.type !== 'sverni-lead-result' || data.requestId !== pending) return;
    if (data.ok === true) complete();
    else fail('Не удалось сохранить контакт. Проверь данные и попробуй ещё раз.');
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    showStatus('');
    const channel = getChannel();
    let value = contact.value.trim();
    const valid = channel === 'email'
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      : /^@?[a-zA-Z0-9_]{5,32}$/.test(value);
    if (!valid || value.length > 120) {
      showError(error, channel === 'email' ? 'Введи корректный email.' : 'Введи имя пользователя Telegram, например @username.');
      contact.setAttribute('aria-invalid', 'true');
      contact.focus();
      return;
    }
    if (!consent.checked) {
      showError(consentError, 'Подтверди согласие, чтобы мы могли связаться с тобой.');
      consent.focus();
      return;
    }
    if (channel === 'telegram' && !value.startsWith('@')) value = '@' + value;
    let endpoint;
    try { endpoint = new URL(config.endpoint); if (endpoint.protocol !== 'https:') throw Error(); }
    catch {
      showStatus('Сбор заявок пока не подключён. Контакт не был отправлен или сохранён.', true);
      return;
    }
    const fields = {
      contact: value,
      channel,
      consent: 'yes',
      website: form.elements.website.value,
      source: 'sverni-landing',
      ...(window.SverniAttribution?.getFields() || {})
    };
    // Не храним персональные данные в localStorage; запись должна быть подтверждена сервером.
    pending = globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
    fields.requestId = pending;
    setBusy(true);
    showStatus('Отправляем заявку…');
    if (config.provider === 'formspree') {
      try {
        const response = await fetch(endpoint.href, {
          method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify(fields), signal:AbortSignal.timeout(20000)
        });
        if (!response.ok) throw Error('request failed');
        complete();
      } catch {
        fail('Не получилось отправить заявку. Попробуй ещё раз.');
      }
    } else if (config.provider === 'google-sheets') {
      if (endpoint.hostname !== 'script.google.com' || !endpoint.pathname.endsWith('/exec')) {
        fail('Форму нужно подключить к сервису сбора заявок. Контакт не отправлен.');
        return;
      }
      // Обычный POST в скрытый iframe исключает проблемы CORS; сервер подтверждает запись postMessage.
      const outbound = document.createElement('form');
      outbound.method = 'post';
      outbound.action = endpoint.href;
      outbound.target = frame.name;
      outbound.hidden = true;
      Object.entries(fields).forEach(([name, val]) => {
        const input = document.createElement('input');
        input.type = 'hidden'; input.name = name; input.value = val;
        outbound.appendChild(input);
      });
      document.body.appendChild(outbound);
      outbound.submit();
      setTimeout(() => outbound.remove(), 1000);
      timer = setTimeout(() => fail('Не удалось подтвердить отправку. Попробуй ещё раз чуть позже.'), 25000);
    } else fail('Сервис сбора заявок не настроен. Контакт не отправлен.');
  });
})();
