(() => {
  'use strict';

  const journey = document.querySelector('[data-home-journey]');
  const header = document.querySelector('.app-header');
  const rail = header?.querySelector('.space-rail-track');
  if (!journey || !rail) return;

  const root = document.documentElement;
  const progress = header.querySelector('[data-journey-progress]');
  const hero = journey.querySelector('#home');
  const chapters = [...rail.querySelectorAll('[data-home-anchor]')].map(link => ({
    link,
    section: document.getElementById(link.dataset.homeAnchor),
  })).filter(({section}) => journey.contains(section)).reverse();
  const firstChapter = chapters[chapters.length - 1];
  let activeLink;
  let railWidth;
  let frame = 0;
  let needsLayout = true;
  let headerHeight = 0;
  let maxScroll = 0;

  function pageTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
  }

  // Layout is read only when it changes, so scrolling never forces a style or layout pass.
  function measure() {
    headerHeight = header.offsetHeight;
    maxScroll = root.scrollHeight - root.clientHeight;
    chapters.forEach(chapter => { chapter.top = pageTop(chapter.section); });
  }

  function queueLayout() {
    needsLayout = true;
    queueUpdate();
  }

  function updateJourney() {
    frame = 0;
    const layoutChanged = needsLayout;
    if (needsLayout) {
      needsLayout = false;
      measure();
    }
    const position = Math.max(0, scrollY);
    const current = chapters.find(({top}) => top - position <= headerHeight + 40) || firstChapter;
    const nextWidth = layoutChanged ? rail.clientWidth : railWidth;
    const moved = current && (current.link !== activeLink || nextWidth !== railWidth);
    let railDestination;
    if (moved && rail.scrollWidth > nextWidth) {
      const bounds = current.link.getBoundingClientRect();
      railDestination = rail.scrollLeft + bounds.left - rail.getBoundingClientRect().left - (nextWidth - bounds.width) / 2;
    }

    if (moved) {
      activeLink = current.link;
      railWidth = nextWidth;
      chapters.forEach(({link, section}) => {
        if (link === activeLink) link.setAttribute('aria-current', section === hero ? 'page' : 'location');
        else link.removeAttribute('aria-current');
      });
      if (railDestination !== undefined) rail.scrollLeft = railDestination;
    }
    progress?.style.setProperty('--journey-progress', maxScroll > 0 ? Math.min(1, position / maxScroll) : 0);
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(updateJourney);
  }

  window.addEventListener('scroll', queueUpdate, {passive: true});
  window.addEventListener('resize', queueLayout);
  window.addEventListener('pageshow', queueLayout);
  if ('ResizeObserver' in window) new ResizeObserver(queueLayout).observe(document.body);
  document.fonts?.ready.then(queueLayout);
  queueLayout();
})();

// Hero stage: the project names switch which project is lit, and on a fine pointer the light
// swings a few degrees toward the pointer. Only transforms change, and the hero's bounds are
// read on entry, never while scrolling.
(() => {
  'use strict';

  const stage = document.querySelector('[data-hero-stage]');
  if (!stage) return;

  const hero = stage.closest('.home-hero');
  const slides = [...stage.querySelectorAll('[data-stage-slide]')];
  const links = [...stage.querySelectorAll('[data-stage-link]')];
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  function select(index) {
    slides.forEach((slide, position) => slide.classList.toggle('is-current', position === index));
    links.forEach((link, position) => link.classList.toggle('is-current', position === index));
  }

  links.forEach((link, index) => {
    link.addEventListener('pointerenter', () => select(index));
    link.addEventListener('focus', () => select(index));
  });

  let bounds = null;
  let frame = 0;
  let tilt = 0;
  hero.addEventListener('pointerenter', () => { bounds = null; });
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !finePointer.matches) return;
    bounds ||= hero.getBoundingClientRect();
    // The lamp hangs above the stage: the pointer on its left swings the beam left.
    tilt = ((event.clientX - bounds.left) / bounds.width - .62) * -9;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      stage.style.setProperty('--beam-tilt', `${tilt.toFixed(2)}deg`);
    });
  }, {passive: true});
  hero.addEventListener('pointerleave', () => stage.style.removeProperty('--beam-tilt'));
  window.addEventListener('scroll', () => { bounds = null; }, {passive: true});
  window.addEventListener('resize', () => { bounds = null; });
})();
