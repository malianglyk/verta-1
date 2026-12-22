// Let the copy enter in reading order. Keep the model, images and page layout still.
(() => {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const groups = [
    '.hero .copy > *', '.mission .copy > *',
    '.mechIntro > *, .mechInfo, #openFigure, .inspect',
    '.results > h2, .results > p, .records > details, .results > .watch',
    '.impactIntro > *, .outcomes > div',
    '.pilot .copy > *', '.teamIntro > *, .member figcaption'
  ];
  const targets = groups.flatMap(selector => [...document.querySelectorAll(selector)]);
  const enter = new IntersectionObserver(entries => {
    // Delay only siblings that actually arrive together. A later scroll starts immediately.
    const batch = new Map();
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || !target.classList.contains('waiting')) continue;
      const section = target.closest('section');
      const index = batch.get(section) || 0;
      batch.set(section, index + 1);
      const lag = index === 0 ? 0 : Math.min(320, 110 + (index - 1) * 62);
      target.style.setProperty('--lag', lag + 'ms');
      target.classList.replace('waiting', 'entering');
    }
  }, {rootMargin: '10px 0px'});
  // Rearm only after leaving by a comfortable margin, so small reversals never flash.
  const leave = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) target.classList.replace('entering', 'waiting');
    }
  }, {rootMargin: '128px 0px'});
  function configure() {
    enter.disconnect();
    leave.disconnect();
    for (const el of targets) {
      el.classList.remove('entering', 'waiting');
      if (reduced.matches) continue;
      el.classList.add('waiting');
      enter.observe(el);
      leave.observe(el);
    }
  }
  configure();
  reduced.addEventListener('change', configure);
  document.addEventListener('focusin', event => {
    // Never make keyboard users wait for a control to become visible.
    const active = event.target.closest('.entering, .waiting');
    if (active) {
      active.classList.replace('waiting', 'entering');
      active.getAnimations().forEach(animation => animation.finish());
    }
  });
})();
