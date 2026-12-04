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
  const skillPosters = [...journey.querySelectorAll('[data-skill-poster]')];
  const skillMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  const desktopMotion = matchMedia('(min-width: 1001px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const chapters = [...rail.querySelectorAll('[data-home-anchor]')].map(link => ({
    link,
    section: document.getElementById(link.dataset.homeAnchor),
  })).filter(({section}) => journey.contains(section)).reverse();
  const firstChapter = chapters[chapters.length - 1];
  let activeLink;
  let railWidth;
  let frame = 0;

  function updateJourney() {
    frame = 0;
    const headerBottom = header.getBoundingClientRect().bottom;
    const current = chapters.find(({section}) => section.getBoundingClientRect().top <= headerBottom + 40) || firstChapter;
    const nextWidth = rail.clientWidth;
    const moved = current && (current.link !== activeLink || nextWidth !== railWidth);
    let railDestination;
    if (moved && rail.scrollWidth > nextWidth) {
      const bounds = current.link.getBoundingClientRect();
      railDestination = rail.scrollLeft + bounds.left - rail.getBoundingClientRect().left - (nextWidth - bounds.width) / 2;
    }
    const maxScroll = root.scrollHeight - root.clientHeight;
    const position = Math.max(0, scrollY);
    const heroTravel = atmosphere && desktopMotion.matches ? Math.max(1, hero.offsetHeight) : 0;
    const viewportHeight = root.clientHeight;
    const readingHeight = Math.max(1, viewportHeight - headerBottom);
    const posterReveals = skillMotion.matches ? skillPosters.map(poster => {
      const {top} = poster.getBoundingClientRect();
      return Math.max(0, Math.min(1, (viewportHeight - top) / (readingHeight * .4)));
    }) : [];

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
    posterReveals.forEach((reveal, index) => {
      skillPosters[index].style.setProperty('--poster-reveal', reveal);
    });
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(updateJourney);
  }

  window.addEventListener('scroll', queueUpdate, {passive: true});
  window.addEventListener('resize', queueUpdate);
  window.addEventListener('pageshow', queueUpdate);
  desktopMotion.addEventListener('change', queueUpdate);
  skillMotion.addEventListener('change', queueUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(queueUpdate).observe(document.body);
  queueUpdate();

  if (orbits) {
    function resetOrbits() {
      orbits.style.removeProperty('--orbit-x');
      orbits.style.removeProperty('--orbit-y');
    }

    hero.addEventListener('pointermove', event => {
      if (!desktopMotion.matches || root.classList.contains('motion-off') || event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      orbits.style.setProperty('--orbit-x', `${(event.clientX / innerWidth - .5) * 22}px`);
      orbits.style.setProperty('--orbit-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 18}px`);
    }, {passive: true});
    hero.addEventListener('pointerleave', resetOrbits);
    hero.addEventListener('pointercancel', resetOrbits);
    desktopMotion.addEventListener('change', resetOrbits);
    window.addEventListener('blur', resetOrbits);
  }
})();
