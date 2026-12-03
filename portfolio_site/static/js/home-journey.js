(() => {
  'use strict';

  const journey = document.querySelector('[data-home-journey]');
  if (!journey) return;

  const header = document.querySelector('.app-header');
  const rail = header.querySelector('.space-rail-track');
  const links = [...rail.querySelectorAll('[data-home-anchor]')];
  const sections = links.map(link => journey.querySelector(`#${link.dataset.homeAnchor}`));
  let current = null;
  let frame = 0;

  function updateCurrentSection() {
    frame = 0;
    const threshold = header.getBoundingClientRect().bottom + 48;
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold) active = index;
    });
    if (current === active) return;

    current = active;
    links.forEach((link, index) => {
      if (active === index) link.setAttribute('aria-current', index ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    });
    if (rail.scrollWidth > rail.clientWidth) {
      const bounds = links[active].getBoundingClientRect();
      rail.scrollLeft += bounds.left - rail.getBoundingClientRect().left - (rail.clientWidth - bounds.width) / 2;
    }
  }

  function queueNavigationUpdate() {
    if (!frame) frame = requestAnimationFrame(updateCurrentSection);
  }

  window.addEventListener('scroll', queueNavigationUpdate, {passive: true});
  window.addEventListener('resize', queueNavigationUpdate);
  window.addEventListener('pageshow', queueNavigationUpdate);
  queueNavigationUpdate();

  const {gsap, ScrollTrigger} = window;
  if (!gsap || !ScrollTrigger) return;
  try { if (localStorage.getItem('antonio-reduced-motion') === 'true') return; } catch (_) {}

  gsap.registerPlugin(ScrollTrigger);
  let playedEntrance = false;
  gsap.matchMedia().add({
    motion: '(prefers-reduced-motion: no-preference)',
    wide: '(min-width: 761px)',
    finePointer: '(min-width: 761px) and (hover: hover) and (pointer: fine)',
  }, context => {
    const {motion, wide, finePointer} = context.conditions;
    if (!motion) return;
    const listeners = new AbortController();
    const hero = journey.querySelector('#home');
    const atmosphere = hero.querySelector('[data-hero-atmosphere]');
    const orbits = hero.querySelector('[data-hero-orbits]');
    const keywords = hero.querySelector('[data-hero-keywords]');
    const progress = header.querySelector('[data-journey-progress]');
    const backgrounds = journey.querySelectorAll('[data-journey-atmosphere]');
    const skills = journey.querySelectorAll('[data-journey-card]');

    if (!playedEntrance && scrollY < 100 && (!location.hash || location.hash === '#home')) {
      playedEntrance = true;
      const intro = gsap.timeline({defaults: {ease: 'power3.out'}})
        .from(atmosphere, {opacity: .2, duration: 1.05, clearProps: 'opacity'}, 0)
        .from(hero.querySelector('[data-hero-name]'), {y: 12, opacity: .3, duration: .45, clearProps: 'transform,opacity'}, .03)
        .from(hero.querySelectorAll('[data-hero-line]'), {
          yPercent: 72, opacity: .35, duration: .7, stagger: .09, clearProps: 'transform,opacity',
        }, .09)
        .from(hero.querySelectorAll('[data-hero-intro]'), {y: 15, opacity: .35, duration: .52, stagger: .07, clearProps: 'transform,opacity'}, .33);
      hero.addEventListener('focusin', () => intro.progress(1), {once: true, signal: listeners.signal});
    }

    if (finePointer) {
      const moveX = gsap.quickTo(orbits, 'x', {duration: .55, ease: 'power3.out'});
      const moveY = gsap.quickTo(orbits, 'y', {duration: .55, ease: 'power3.out'});
      hero.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        moveX((event.clientX / innerWidth - .5) * 40);
        moveY((event.clientY / innerHeight - .5) * 30);
      }, {passive: true, signal: listeners.signal});
      hero.addEventListener('pointerleave', () => {
        moveX(0);
        moveY(0);
      }, {signal: listeners.signal});
    }

    gsap.fromTo(progress, {scaleX: 0}, {
      scaleX: 1, ease: 'none', scrollTrigger: {trigger: journey, start: 0, end: 'bottom center', scrub: .24},
    });
    const heroScroll = gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {trigger: hero, start: 'top top', end: 'bottom top', scrub: .48},
    });
    heroScroll.to(atmosphere, {
      xPercent: wide ? -17 : -7, yPercent: wide ? 20 : 9, scale: wide ? 1.26 : 1.1,
      rotate: wide ? 33 : 12,
    }, 0);
    if (keywords) heroScroll.to(keywords, {y: wide ? 42 : 14, opacity: .35}, 0);
    backgrounds.forEach((background, index) => {
      gsap.fromTo(background, {xPercent: index ? -21 : 19, yPercent: -18, rotate: -18, scale: .8}, {
        xPercent: index ? 18 : -13, yPercent: 29, rotate: 32, scale: 1.25, ease: 'none',
        scrollTrigger: {trigger: background.closest('[data-journey-chapter]'), start: 'top bottom', end: 'bottom top', scrub: .65},
      });
    });

    journey.querySelectorAll('[data-journey-heading]').forEach(heading => {
      gsap.fromTo(heading.querySelector('h2'), {y: 24, clipPath: 'inset(85% -4% -22%)'}, {
        y: 0, clipPath: 'inset(-20% -4% -22%)', duration: .75, ease: 'power3.out',
        clearProps: 'transform,clipPath', scrollTrigger: {trigger: heading, start: 'top 88%', once: true},
      });
    });
    const portrait = journey.querySelector('[data-journey-portrait]');
    gsap.fromTo(portrait, {scale: .94, clipPath: 'inset(0 72% 0 0 round 22px)'}, {
      scale: 1, clipPath: 'inset(0 0 0 0 round 22px)', duration: .9, ease: 'power3.out',
      clearProps: 'transform,clipPath', scrollTrigger: {trigger: portrait, start: 'top 90%', once: true},
    });
    gsap.from(journey.querySelector('[data-journey-story]'), {
      x: wide ? 23 : 0, y: 15, opacity: .55, duration: .72, ease: 'power3.out',
      clearProps: 'transform,opacity', scrollTrigger: {trigger: '[data-journey-story]', start: 'top 87%', once: true},
    });
    if (skills.length) {
      gsap.set(skills, {y: wide ? 30 : 18, rotateX: wide ? -12 : 0, transformPerspective: 900, opacity: .55});
      ScrollTrigger.batch(skills, {
        start: 'top 96%', once: true, interval: .08, batchMax: wide ? 3 : 2,
        onEnter: cards => context.add(() => gsap.to(cards, {
          y: 0, rotateX: 0, opacity: 1, duration: .66, stagger: .08,
          ease: 'power3.out', clearProps: 'transform,transformPerspective,opacity',
        })),
      });
    }
    return () => listeners.abort();
  }, journey);
})();
