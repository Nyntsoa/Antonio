(() => {
  'use strict';

  // Scroll stories ([data-story]): the panels sit in a pinned stage and only one is shown at a time.
  // Scrolling picks the panel; the change itself is a timed CSS transition (the old panel leaves
  // completely before the next one arrives), and once scrolling stops the page glides on to the next
  // panel in the scroll direction. With [data-story-reveal], the first panel only arrives once the
  // story has come well into view, through the same transition.
  //   [data-story-stage]  pinned container     [data-story-panel]  one panel (holds a .story-stop)
  //   [data-story-art]    part that must fit   [data-story-dot]    progress marks, one per panel
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  // Share of one step the scroll must travel before the page carries on to the next panel.
  const SNAP_THRESHOLD = .08;
  const SETTLE_DELAY = 160;
  // With [data-story-reveal]: the first panel arrives when the story's top passes this share of the viewport.
  const REVEAL_LINE = .7;

  function pageTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
  }

  function createStory(story) {
    const stage = story.querySelector('[data-story-stage]');
    const slides = [...(stage?.querySelectorAll('[data-story-panel]') || [])];
    if (slides.length < 2) return;

    const reveal = story.hasAttribute('data-story-reveal');
    const dots = [...story.querySelectorAll('[data-story-dot]')];
    const stops = document.createElement('div');
    stops.className = 'story-stops';
    stops.setAttribute('aria-hidden', 'true');
    const panels = slides.map((slide, index) => {
      const stop = slide.querySelector('.story-stop');
      stop.style.setProperty('--story-index', index);
      return {slide, stop, art: slide.querySelector('[data-story-art]') || slide};
    });
    story.prepend(stops);
    story.style.setProperty('--story-steps', panels.length - 1);

    let enabled = false;
    let needsLayout = true;
    let initial = true;
    let frame = 0;
    let pinnedTop = 0;
    let storyTop = 0;
    let scrollStep = 0;
    let position = 0;
    let currentIndex = -2;
    let restingIndex = 0;
    let settleTimer = 0;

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
          anchor = panels.find(({stop}) => stop.id && location.hash === `#${stop.id}`);
        } else if (inside) {
          anchor = enabled ? panels[Math.max(0, currentIndex)] : panels.reduce(
            (current, panel) => panel.slide.getBoundingClientRect().top <= readingLine ? panel : current,
            panels[0],
          );
        }
        enabled = canPin;
        story.classList.toggle('is-scroll-story', enabled);
        // Keep each fragment at its reading position, or on its panel in list view.
        panels.forEach(({slide, stop}) => {
          if (enabled) stops.append(stop);
          else slide.prepend(stop);
          slide.classList.remove('is-current', 'is-before', 'is-after');
        });
        dots.forEach(dot => dot.classList.remove('is-current'));
        if (anchor) alignTo(anchor.stop);
        currentIndex = -2;
        // The first panel shown after a layout change appears without a transition.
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
        slide.classList.toggle('is-before', index >= 0 && i < index);
        slide.classList.toggle('is-after', index < 0 || i > index);
      });
      dots.forEach((dot, i) => dot.classList.toggle('is-current', i === index));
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
      const arrived = !reveal || storyTop - scrollY < innerHeight * REVEAL_LINE;
      show(arrived ? Math.round(position) : -1);
      if (story.classList.contains('is-story-instant')) {
        requestAnimationFrame(() => requestAnimationFrame(() => story.classList.remove('is-story-instant')));
      }
    }

    // Once scrolling stops between two panels, finish the move in the scroll direction.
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
  }

  document.querySelectorAll('[data-story]').forEach(createStory);
})();
