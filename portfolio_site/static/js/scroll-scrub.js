(() => {
  'use strict';

  // Scroll scrubbing: each [data-scrub] element exposes its scroll position to CSS.
  //   enter -> --scrub eases 0 -> 1 while the element settles into view (1 = at rest).
  //   exit  -> --scrub runs 1 -> 0 while the element leaves through the top.
  //   pass  -> --scroll-pass runs -1 -> 1 while the element crosses the viewport.
  // Browsers with scroll-driven animations run this in CSS; others use the loop below,
  // which mirrors the ranges and the ease declared in input.css.
  const elements = [...document.querySelectorAll('[data-scrub]')];
  if (!elements.length) return;

  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const native = window.CSS?.supports?.('animation-timeline: view()') && 'registerProperty' in CSS;
  const items = elements.map(element => ({
    element,
    modes: element.dataset.scrub.split(/\s+/),
  }));

  let active = false;
  let frame = 0;
  let needsLayout = true;

  const clamp = value => Math.max(0, Math.min(1, value));
  // Same curve as --scrub-ease: cubic-bezier(.33, 1, .68, 1).
  const easeOut = value => 1 - (1 - value) ** 3;

  function measure() {
    items.forEach(item => {
      const style = getComputedStyle(item.element);
      item.delay = parseFloat(style.getPropertyValue('--scrub-delay')) || 0;
      item.length = parseFloat(style.getPropertyValue('--scrub-length')) || 55;
    });
  }

  function write(item, name, value) {
    const rounded = Math.round(value * 1000) / 1000;
    if (item[name] === rounded) return;
    item[name] = rounded;
    item.element.style.setProperty(name, rounded);
  }

  function update() {
    frame = 0;
    if (!active || native) return;
    if (needsLayout) {
      needsLayout = false;
      measure();
    }
    const viewport = root.clientHeight;
    items.forEach(item => {
      const {top, height} = item.element.getBoundingClientRect();
      const travelled = (viewport - top) / viewport * 100;
      item.modes.forEach(mode => {
        if (mode === 'enter') write(item, '--scrub', easeOut(clamp((travelled - item.delay) / item.length)));
        else if (mode === 'exit') write(item, '--scrub', 1 - clamp(-top / Math.max(1, height)));
        else if (mode === 'pass') write(item, '--scroll-pass', clamp((viewport - top) / (viewport + height)) * 2 - 1);
      });
    });
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function queueLayout() {
    needsLayout = true;
    queueUpdate();
  }

  function sync() {
    const enabled = motion.matches && !root.classList.contains('motion-off');
    if (enabled === active) return;
    active = enabled;
    root.classList.toggle('scrub-on', active);
    root.classList.toggle('scrub-native', active && native);
    if (!active) {
      items.forEach(item => {
        item.element.style.removeProperty('--scrub');
        item.element.style.removeProperty('--scroll-pass');
        delete item['--scrub'];
        delete item['--scroll-pass'];
      });
    }
    queueLayout();
  }

  motion.addEventListener('change', sync);
  new MutationObserver(sync).observe(root, {attributes: true, attributeFilter: ['class']});
  if (!native) {
    window.addEventListener('scroll', queueUpdate, {passive: true});
    window.addEventListener('resize', queueLayout);
    window.addEventListener('pageshow', queueLayout);
  }
  sync();
})();
