(() => {
  'use strict';
  if (window.SverniAttribution) return;

  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];
  const storageKey = 'sverni:attribution:v1';
  const search = new URLSearchParams(location.search);
  let saved = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(storageKey) || '{}') || {};
  } catch {
    // URL attribution still works when storage is disabled.
  }
  const incomingCampaign = keys.some(key => search.has(key));
  const fields = Object.fromEntries(keys.map(key => {
    const value = incomingCampaign ? search.get(key) : saved[key];
    return [key, typeof value === 'string' ? value.slice(0, 500) : ''];
  }));
  try {
    // Store campaign labels only, never the visitor's contact or form values.
    sessionStorage.setItem(storageKey, JSON.stringify(fields));
  } catch {
    // The form can use this in-memory copy.
  }
  window.SverniAttribution = Object.freeze({
    getFields: () => ({ ...fields })
  });
})();
