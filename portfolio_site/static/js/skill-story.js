(() => {
  'use strict';

  // Skills scroll story: the posters sit in a pinned stage and only one is shown at a time.
  // Scrolling picks the poster; the change itself is a timed CSS transition (the old poster
  // leaves completely before the next one arrives), and once scrolling stops the page glides
  // on to the next poster in the scroll direction.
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

  // Share of one step the scroll must travel before the page carries on to the next poster.
  const SNAP_THRESHOLD = .08;
  const SETTLE_DELAY = 160;

  let enabled = false;
  let needsLayout = true;
  let initial = true;
  let frame = 0;
  let pinnedTop = 0;
  let storyTop = 0;
  let scrollStep = 0;
  let position = 0;
  let currentIndex = -1;
  let restingIndex = 0;
  let settleTimer = 0;

  function pageTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
  }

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
        anchor = enabled ? panels[Math.max(0, currentIndex)] : panels.reduce(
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
        slide.classList.remove('is-current', 'is-before', 'is-after');
      });
      if (anchor) alignTo(anchor.stop);
      currentIndex = -1;
      // The first poster shown after a layout change appears without a transition.
      story.classList.add('is-story-instant');
    }

    if (enabled) {
      pinnedTop = parseFloat(getComputedStyle(stage).top);
      storyTop = pageTop(story);
      scrollStep = panels[1].stop.offsetTop - panels[0].stop.offsetTop;
    }
    initial = false;
  }

  function show(index) {
    if (index === currentIndex) return;
    currentIndex = index;
    panels.forEach(({slide}, i) => {
      slide.classList.toggle('is-current', i === index);
      slide.classList.toggle('is-before', i < index);
      slide.classList.toggle('is-after', i > index);
    });
  }

  function update() {
    frame = 0;
    if (needsLayout) {
      needsLayout = false;
      syncLayout();
    }
    if (!enabled || !scrollStep) return;

    const lastIndex = panels.length - 1;
    const scrolled = pinnedTop - (storyTop - scrollY);
    position = Math.max(0, Math.min(lastIndex, scrolled / scrollStep));
    show(Math.round(position));
    if (story.classList.contains('is-story-instant')) {
      requestAnimationFrame(() => requestAnimationFrame(() => story.classList.remove('is-story-instant')));
    }
  }

  // Once scrolling stops between two posters, finish the move in the scroll direction.
  function settle() {
    settleTimer = 0;
    const lastIndex = panels.length - 1;
    if (!enabled || !scrollStep || position <= 0 || position >= lastIndex) {
      restingIndex = Math.round(position);
      return;
    }
    const delta = position - restingIndex;
    let target = restingIndex;
    if (Math.abs(delta) >= 1) target = Math.round(position);
    else if (Math.abs(delta) > SNAP_THRESHOLD) target = restingIndex + Math.sign(delta);
    restingIndex = target;
    const distance = (target - position) * scrollStep;
    if (Math.abs(distance) > 1) window.scrollBy({top: distance, behavior: 'smooth'});
  }

  window.addEventListener('scroll', () => {
    queueUpdate();
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, SETTLE_DELAY);
  }, {passive: true});
  window.addEventListener('resize', queueLayout);
  window.addEventListener('pageshow', queueLayout);
  motion.addEventListener('change', queueLayout);
  new MutationObserver(queueLayout).observe(root, {attributes: true, attributeFilter: ['class']});
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(queueLayout);
    observer.observe(stops);
    observer.observe(document.body);
    panels.forEach(({art}) => observer.observe(art));
  }
  document.fonts?.ready.then(queueLayout);
  stage.addEventListener('focusin', event => {
    if (!enabled) return;
    const panel = panels.find(({slide}) => slide.contains(event.target));
    if (panel && panel !== panels[currentIndex]) alignTo(panel.stop);
  });
  update();
})();
