(() => {
  const section = document.querySelector('.statement-reveal');
  const heading = section?.querySelector('.reveal-text');
  if (!section || !heading || !('requestAnimationFrame' in window)) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Static white text remains readable with reduced motion or JavaScript disabled.
  if (motion.matches) return;
  // Convert the actual text nodes, leaving the inline mascot and its wrapper intact.
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.textContent.trim() && !node.parentElement.closest('.reveal-mascot')) nodes.push(node);
  }
  const words = [];
  for (const node of nodes) {
    const original = node.textContent;
    const tokens = original.trim().split(/\s+/);
    const groups = [];
    for (let i = 0; i < tokens.length; i++) {
      if (/^(и|а|но|в|к|с|у|о|от|до|за|на|по|из|не)$/i.test(tokens[i]) && i + 1 < tokens.length) {
        groups.push(tokens[i] + '\u00A0' + tokens[++i]);
      } else groups.push(tokens[i]);
    }
    const fragment = document.createDocumentFragment();
    if (/^\s/.test(original)) fragment.append(document.createTextNode(' '));
    groups.forEach((text, index) => {
      const word = document.createElement('span');
      word.className = 'reveal-word';
      word.textContent = text;
      fragment.append(word);
      if (index < groups.length - 1) fragment.append(document.createTextNode(' '));
      words.push({el: word, length: text.length});
    });
    if (/\s$/.test(original)) fragment.append(document.createTextNode(' '));
    node.replaceWith(fragment);
  }
  const total = words.reduce((n, word) => n + word.length, 0);
  let queued = false;
  function render() {
    queued = false;
    const bounds = section.getBoundingClientRect();
    const viewport = window.innerHeight;
    // Begin as the text enters the viewport, reach full white before the sticky block releases.
    const start = viewport * 0.35;
    const distance = Math.max(viewport * 0.5, bounds.height - viewport + start);
    const progress = Math.min(1, Math.max(0, (start - bounds.top) / distance));
    const surface = section.querySelector('.statement-inner');
    const reveal = Math.min(1, progress / .8);
    const radius = Math.hypot(surface.clientWidth, surface.clientHeight) * reveal;
    section.style.setProperty('--bloom-radius', radius.toFixed(1) + 'px');
    // Keep dark lettering legible as the blue surface reaches the text.
    const inkProgress = Math.min(1, Math.max(0, (reveal - .3) / .25));
    const ink = [16, 39, 72].map(channel => Math.round(255 + (channel - 255) * inkProgress));
    section.style.setProperty('--bloom-ink', 'rgb(' + ink.join(',') + ')');
    let chars = (0.04 + 0.96 * progress) * (total + 0.7);
    for (const word of words) {
      const fill = Math.max(0, Math.min(1, chars / word.length));
      word.el.style.setProperty('--word-fill', (fill * 100).toFixed(2) + '%');
      chars -= word.length;
    }
  }
  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(render); }
  }
  section.classList.add('reveal-active');
  render();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  motion.addEventListener?.('change', () => {
    if (motion.matches) section.classList.remove('reveal-active');
    else {section.classList.add('reveal-active'); schedule();}
  });
})();
