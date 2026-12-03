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
  gsap.matchMedia().add({
    motion: '(prefers-reduced-motion: no-preference)',
    wide: '(min-width: 761px)',
  }, context => {
    const {motion, wide} = context.conditions;
    if (!motion) return;
    const portrait = journey.querySelector('.hero-portrait');
    const hero = journey.querySelector('#home');
    const progress = header.querySelector('[data-journey-progress]');
    const backgrounds = journey.querySelectorAll('[data-journey-atmosphere]');
    const skills = journey.querySelectorAll('[data-journey-card]');

    if (scrollY < 100 && (!location.hash || location.hash === '#home')) {
      gsap.timeline({defaults: {ease: 'power3.out'}})
        .from(journey.querySelectorAll('[data-hero-intro]'), {y: 32, opacity: 0, duration: .78, stagger: .09, clearProps: 'transform,opacity'})
        .from(portrait, {y: 38, rotate: wide ? 6 : 0, scale: .9, opacity: 0, duration: 1, clearProps: 'transform,opacity'}, .12);
    }

    gsap.fromTo(progress, {scaleX: 0}, {
      scaleX: 1, ease: 'none', scrollTrigger: {trigger: journey, start: 0, end: 'bottom center', scrub: .36},
    });
    gsap.timeline({
      defaults: {ease: 'none'}, scrollTrigger: {trigger: hero, start: 'top top', end: 'bottom top', scrub: .65},
    })
      .to(hero.querySelector('[data-hero-atmosphere]'), {xPercent: -24, yPercent: 22, scale: 1.42, rotate: 28}, 0)
      .to(portrait.querySelector('img'), {yPercent: -6, scale: 1.14}, 0);
    backgrounds.forEach((background, index) => {
      gsap.fromTo(background, {xPercent: index ? -21 : 19, yPercent: -18, rotate: -18, scale: .8}, {
        xPercent: index ? 18 : -13, yPercent: 29, rotate: 32, scale: 1.25, ease: 'none',
        scrollTrigger: {trigger: background.closest('[data-journey-chapter]'), start: 'top bottom', end: 'bottom top', scrub: .65},
      });
    });

    journey.querySelectorAll('[data-journey-heading]').forEach(heading => {
      gsap.fromTo(heading.querySelector('h2'), {y: 31, opacity: .3, clipPath: 'inset(0 42% 0 0)'}, {
        y: 0, opacity: 1, clipPath: 'inset(0 0 0 0)', duration: .85, ease: 'power3.out',
        clearProps: 'transform,opacity,clipPath', scrollTrigger: {trigger: heading, start: 'top 84%', once: true},
      });
    });
    gsap.fromTo(journey.querySelector('[data-journey-portrait]'), {scale: .86, clipPath: 'inset(12% 46% 12% 0 round 22px)'}, {
      scale: 1, clipPath: 'inset(0 0 0 0 round 22px)', duration: 1.05, ease: 'power3.out',
      clearProps: 'transform,clipPath', scrollTrigger: {trigger: '#about', start: 'top 77%', once: true},
    });
    gsap.from(journey.querySelector('[data-journey-story]'), {
      x: wide ? 38 : 0, y: wide ? 0 : 28, opacity: .2, duration: .85, ease: 'power3.out',
      clearProps: 'transform,opacity', scrollTrigger: {trigger: '[data-journey-story]', start: 'top 87%', once: true},
    });
    if (!skills.length) return;
    ScrollTrigger.batch(skills, {
      start: 'top 90%', once: true, interval: .08, batchMax: wide ? 3 : 2,
      onEnter: cards => context.add(() => gsap.from(cards, {
        y: wide ? 48 : 22, rotateX: wide ? -20 : 0, transformPerspective: 900, scale: .96,
        opacity: .35, duration: .78, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity',
      })),
    });
  }, journey);
})();
