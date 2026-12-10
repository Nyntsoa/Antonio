(() => {
  'use strict';

  // Scroll scrubbing: each [data-scrub] element exposes its scroll position to CSS.
  //   enter -> --scrub eases 0 -> 1 while the element settles into view (1 = at rest).
  //   exit  -> --scrub runs 1 -> 0 while the element leaves through the top.
  //   pass  -> --scroll-pass runs -1 -> 1 while the element crosses the viewport.
  // Browsers with scroll-driven animations run this in CSS (cheapest, and tied to their own
  // smooth scrolling). Others use the loop below, which mirrors the ranges and the ease declared
  // in input.css: positions come from the layout (measured once per layout change, never from
  // the moving element itself), and every value glides towards its target so motion stays
  // fluid between mouse-wheel steps instead of jumping.
  const elements = [...document.querySelectorAll('[data-scrub]')];
  if (!elements.length) return;

  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const native = window.CSS?.supports?.('animation-timeline: view()') && 'registerProperty' in CSS;
  const items = elements.map(element => ({
    element,
    modes: element.dataset.scrub.split(/\s+/),
    values: {},
  }));
  // Time constant of the glide, in ms: higher feels heavier and calmer.
  const GLIDE = 170;

  let active = false;
  let frame = 0;
  let needsLayout = true;
  let snap = true;
  let lastTime = 0;
  let viewport = 0;

  const clamp = value => Math.max(0, Math.min(1, value));
  // Soft ease-out for the settle, matching --scrub-ease in input.css.
  const easeOut = value => 1 - (1 - value) ** 3;

  function pageTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
  }

  function measure() {
    viewport = root.clientHeight;
    items.forEach(item => {
      const style = getComputedStyle(item.element);
      item.delay = parseFloat(style.getPropertyValue('--scrub-delay')) || 0;
      item.length = parseFloat(style.getPropertyValue('--scrub-length')) || 55;
      item.top = pageTop(item.element);
      item.height = Math.max(1, item.element.offsetHeight);
    });
  }

  function targets(item, scroll) {
    const top = item.top - scroll;
    const result = {};
    item.modes.forEach(mode => {
      if (mode === 'enter') {
        const travelled = (viewport - top) / viewport * 100;
        result['--scrub'] = easeOut(clamp((travelled - item.delay) / item.length));
      } else if (mode === 'exit') {
        result['--scrub'] = 1 - clamp(-top / item.height);
      } else if (mode === 'pass') {
        result['--scroll-pass'] = clamp((viewport - top) / (viewport + item.height)) * 2 - 1;
      }
    });
    return result;
  }

  function update(time) {
    frame = 0;
    if (!active || native) return;
    if (needsLayout) {
      needsLayout = false;
      measure();
    }
    const elapsed = lastTime ? Math.min(100, time - lastTime) : 16;
    lastTime = time;
    const blend = snap ? 1 : 1 - Math.exp(-elapsed / GLIDE);
    const scroll = scrollY;
    let moving = false;

    items.forEach(item => {
      const goal = targets(item, scroll);
      Object.entries(goal).forEach(([name, target]) => {
        const current = item.values[name] ?? target;
        let next = current + (target - current) * blend;
        if (Math.abs(target - next) < .0015) next = target;
        else moving = true;
        item.values[name] = next;
        const rounded = Math.round(next * 1000) / 1000;
        if (item[name] === rounded) return;
        item[name] = rounded;
        item.element.style.setProperty(name, rounded);
      });
    });
    snap = false;
    if (moving) frame = requestAnimationFrame(update);
    else lastTime = 0;
  }

  function queueUpdate() {
    if (!frame && active && !native) frame = requestAnimationFrame(update);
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
      cancelAnimationFrame(frame);
      frame = 0;
      items.forEach(item => {
        item.element.style.removeProperty('--scrub');
        item.element.style.removeProperty('--scroll-pass');
        delete item['--scrub'];
        delete item['--scroll-pass'];
        item.values = {};
      });
    }
    snap = true;
    queueLayout();
  }

  motion.addEventListener('change', sync);
  new MutationObserver(sync).observe(root, {attributes: true, attributeFilter: ['class']});
  if (!native) {
    window.addEventListener('scroll', queueUpdate, {passive: true});
    window.addEventListener('resize', queueLayout);
    window.addEventListener('pageshow', () => {
      snap = true;
      queueLayout();
    });
    if ('ResizeObserver' in window) new ResizeObserver(queueLayout).observe(document.body);
    document.fonts?.ready.then(queueLayout);
  }
  sync();
})();
