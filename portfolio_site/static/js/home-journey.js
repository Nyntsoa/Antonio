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

// Hero inspector: outlines an element of the hero with its tag and real size, like a browser's
// dev tools. It tours the hero once after the intro, then follows the pointer and keyboard focus.
(() => {
  'use strict';

  const hero = document.querySelector('[data-hero]');
  const box = hero?.querySelector('[data-hero-inspector]');
  if (!box) return;

  const tag = box.querySelector('[data-inspector-tag]');
  const selector = box.querySelector('[data-inspector-selector]');
  const size = box.querySelector('[data-inspector-size]');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let current = null;
  let hideTimer = 0;
  let tourTimers = [];

  function show(element) {
    clearTimeout(hideTimer);
    const area = hero.getBoundingClientRect();
    const bounds = element.getBoundingClientRect();
    const x = bounds.left - area.left;
    const y = bounds.top - area.top;
    tag.textContent = element.tagName.toLowerCase();
    selector.textContent = element.id ? `#${element.id}` : [...element.classList].map(name => `.${name}`).join('');
    size.textContent = `${Math.round(bounds.width)} × ${Math.round(bounds.height)}`;
    // Appearing from hidden, the box jumps into place; between elements it glides.
    box.classList.toggle('is-jump', !current);
    box.classList.toggle('is-below', y < 44);
    box.classList.toggle('is-end', x + box.firstElementChild.offsetWidth > area.width - 8);
    box.style.translate = `${x}px ${y}px`;
    box.style.width = `${bounds.width}px`;
    box.style.height = `${bounds.height}px`;
    box.classList.add('is-visible');
    current = element;
  }

  function hide() {
    clearTimeout(hideTimer);
    box.classList.remove('is-visible');
    current = null;
  }

  // A short delay keeps the box from flickering out while the pointer crosses a gap.
  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 160);
  }

  function stopTour() {
    tourTimers.forEach(clearTimeout);
    tourTimers = [];
  }

  hero.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch' || !finePointer.matches) return;
    stopTour();
    const target = event.target.closest('[data-inspect]');
    if (target) {
      if (target !== current) show(target);
      else clearTimeout(hideTimer);
    } else if (current) {
      scheduleHide();
    }
  });
  hero.addEventListener('pointerleave', () => { if (!tourTimers.length) scheduleHide(); });
  hero.addEventListener('focusin', event => {
    stopTour();
    const target = event.target.closest('[data-inspect]');
    if (target && event.target.matches(':focus-visible')) show(target);
  });
  hero.addEventListener('focusout', scheduleHide);
  // The box is placed in hero coordinates and the copy moves on scroll, so it steps aside.
  window.addEventListener('scroll', () => {
    if (!current && !tourTimers.length) return;
    stopTour();
    hide();
  }, {passive: true});
  window.addEventListener('resize', () => { if (current) hide(); });

  // The tour runs only with the page-load intro, once each line has settled.
  if (hero.classList.contains('is-entering')) {
    const steps = ['.hero-name', 'h1', '.hero-description', '.button-accent']
      .map(query => hero.querySelector(query)).filter(Boolean);
    let time = 1700;
    steps.forEach(step => {
      tourTimers.push(setTimeout(() => show(step), time));
      time += 850;
    });
    tourTimers.push(setTimeout(() => { tourTimers = []; hide(); }, time + 500));
  }
})();
