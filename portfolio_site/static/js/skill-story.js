(() => {
  'use strict';

  const story = document.querySelector('[data-skill-story]');
  const stage = story?.querySelector('[data-skill-stage]');
  const slides = [...(stage?.querySelectorAll('[data-skill-poster]') || [])];
  if (slides.length < 2) return;

  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const stops = document.createElement('div');
  stops.className = 'skill-story-stops';
  stops.setAttribute('aria-hidden', 'true');
  const panels = slides.map((slide, index) => {
    const stop = slide.querySelector('.skill-story-stop');
    stop.style.setProperty('--story-index', index);
    return {slide, stop, art: slide.querySelector('.skill-poster-art')};
  });
  story.prepend(stops);
  story.style.setProperty('--story-steps', panels.length - 1);

  let enabled = false;
  let needsLayout = true;
  let initial = true;
  let frame = 0;
  let pinnedTop = 0;
  let scrollStep = 0;
  let lastPosition = -1;
  let currentIndex = 0;

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function queueLayout() {
    needsLayout = true;
    queueUpdate();
  }

  function alignTo(element) {
    element.scrollIntoView({block: 'start', behavior: 'instant'});
  }

  function syncLayout() {
    const availableHeight = stops.clientHeight;
    const canPin = motion.matches && !root.classList.contains('motion-off')
      && panels.every(({art}) => art.offsetHeight <= availableHeight);

    if (canPin !== enabled) {
      const bounds = story.getBoundingClientRect();
      const readingLine = parseFloat(getComputedStyle(root).scrollPaddingTop) + 14;
      const inside = bounds.top <= readingLine && bounds.bottom > readingLine;
      let anchor;
      if (initial) {
        anchor = panels.find(({stop}) => location.hash === `#${stop.id}`);
      } else if (inside) {
        anchor = enabled ? panels[currentIndex] : panels.reduce(
          (current, panel) => panel.slide.getBoundingClientRect().top <= readingLine ? panel : current,
          panels[0],
        );
      }
      enabled = canPin;
      story.classList.toggle('is-scroll-story', enabled);
      // Keep each fragment at its reading position, or on its article in list view.
      panels.forEach(({slide, stop}) => {
        if (enabled) stops.append(stop);
        else slide.prepend(stop);
      });
      if (anchor) alignTo(anchor.stop);
      lastPosition = -1;
    }

    if (enabled) {
      pinnedTop = parseFloat(getComputedStyle(stage).top);
      scrollStep = panels[1].stop.getBoundingClientRect().top - panels[0].stop.getBoundingClientRect().top;
    }
    initial = false;
  }

  function update() {
    frame = 0;
    if (needsLayout) {
      needsLayout = false;
      syncLayout();
    }
    if (!enabled || !scrollStep) return;

    const lastIndex = panels.length - 1;
    const scrolled = pinnedTop - story.getBoundingClientRect().top;
    const position = Math.max(0, Math.min(lastIndex, scrolled / scrollStep));
    if (position === lastPosition) return;

    const start = Math.floor(position);
    // Hold each poster at rest, then crossfade over most of the scroll interval.
    const fraction = Math.max(0, Math.min(1, (position - start - .14) / .72));
    const blend = fraction * fraction * (3 - 2 * fraction);
    const progress = start + blend;
    currentIndex = Math.round(progress);
    panels.forEach((panel, index) => {
      const shift = Math.max(-1, Math.min(1, index - progress));
      if (shift === panel.shift) return;
      panel.shift = shift;
      const {slide} = panel;
      slide.style.setProperty('--poster-opacity', 1 - Math.abs(shift));
      slide.style.setProperty('--poster-shift', shift);
      slide.style.setProperty('--poster-scale', 1 - Math.abs(shift) * .035);
      slide.classList.toggle('is-current', index === currentIndex);
    });
    lastPosition = position;
  }

  window.addEventListener('scroll', queueUpdate, {passive: true});
  window.addEventListener('resize', queueLayout);
  window.addEventListener('pageshow', queueLayout);
  motion.addEventListener('change', queueLayout);
  new MutationObserver(queueLayout).observe(root, {attributes: true, attributeFilter: ['class']});
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(queueLayout);
    observer.observe(stops);
    panels.forEach(({art}) => observer.observe(art));
  }
  stage.addEventListener('focusin', event => {
    if (!enabled) return;
    const panel = panels.find(({slide}) => slide.contains(event.target));
    if (panel && panel !== panels[currentIndex]) alignTo(panel.stop);
  });
  update();
})();
