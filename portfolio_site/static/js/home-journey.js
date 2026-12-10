(() => {
  'use strict';

  const journey = document.querySelector('[data-home-journey]');
  const header = document.querySelector('.app-header');
  const rail = header?.querySelector('.space-rail-track');
  if (!journey || !rail) return;

  const root = document.documentElement;
  const progress = header.querySelector('[data-journey-progress]');
  const hero = journey.querySelector('#home');
  const atmosphere = hero?.querySelector('[data-hero-atmosphere]');
  const orbits = hero?.querySelector('[data-hero-orbits]');
  const desktopMotion = matchMedia('(min-width: 1001px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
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
  let heroHeight = 1;

  function pageTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
  }

  // Layout is read only when it changes, so scrolling never forces a style or layout pass.
  function measure() {
    headerHeight = header.offsetHeight;
    maxScroll = root.scrollHeight - root.clientHeight;
    heroHeight = Math.max(1, hero?.offsetHeight || 1);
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
    const heroTravel = atmosphere && desktopMotion.matches ? heroHeight : 0;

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
    if (heroTravel) {
      atmosphere.style.setProperty('--hero-drift', `${Math.min(1, position / heroTravel) * 36}px`);
    }
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(updateJourney);
  }

  window.addEventListener('scroll', queueUpdate, {passive: true});
  window.addEventListener('resize', queueLayout);
  window.addEventListener('pageshow', queueLayout);
  desktopMotion.addEventListener('change', queueLayout);
  if ('ResizeObserver' in window) new ResizeObserver(queueLayout).observe(document.body);
  document.fonts?.ready.then(queueLayout);
  queueLayout();

  if (orbits) {
    // Set on the hero so both the orbits and the project cards (which drift the other way) follow.
    function resetOrbits() {
      hero.style.removeProperty('--orbit-x');
      hero.style.removeProperty('--orbit-y');
    }

    hero.addEventListener('pointermove', event => {
      if (!desktopMotion.matches || root.classList.contains('motion-off') || event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      hero.style.setProperty('--orbit-x', `${(event.clientX / innerWidth - .5) * 22}px`);
      hero.style.setProperty('--orbit-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 18}px`);
    }, {passive: true});
    hero.addEventListener('pointerleave', resetOrbits);
    hero.addEventListener('pointercancel', resetOrbits);
    desktopMotion.addEventListener('change', resetOrbits);
    window.addEventListener('blur', resetOrbits);
  }
})();
