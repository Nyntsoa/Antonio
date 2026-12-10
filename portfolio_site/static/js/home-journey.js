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

// Hero light: a pool of light follows the pointer across the wall of projects, easing toward it,
// and names the project it falls on. It sweeps the wall once with the page-load intro, and rests
// on the wall when the pointer leaves. Only transforms change; sizes are read on resize, not on
// scroll or pointer moves.
(() => {
  'use strict';

  const hero = document.querySelector('[data-hero-light]');
  const shade = hero?.querySelector('[data-hero-shade]');
  if (!shade) return;

  const root = document.documentElement;
  const caption = hero.querySelector('[data-wall-caption]');
  const captionTitle = caption?.querySelector('[data-wall-caption-title]');
  const captionCategory = caption?.querySelector('[data-wall-caption-category]');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const narrow = matchMedia('(max-width: 760px)');
  const LAG = 380;
  let width = 0;
  let height = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let frame = 0;
  let lastTime = 0;
  let bounds = null;
  let following = false;
  let sweeping = hero.classList.contains('is-entering');

  const restPoint = () => narrow.matches ? [width * .6, height * .13] : [width * .74, height * .36];

  function measure() {
    width = hero.offsetWidth;
    height = hero.offsetHeight;
  }

  function place() {
    shade.style.transform = `translate3d(${x - width}px, ${y - height}px, 0)`;
    if (caption) caption.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  function step(now) {
    const elapsed = Math.min(64, now - (lastTime || now));
    lastTime = now;
    const ease = 1 - Math.exp(-elapsed / LAG);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    if (Math.abs(targetX - x) < .4 && Math.abs(targetY - y) < .4) {
      x = targetX;
      y = targetY;
      frame = 0;
      lastTime = 0;
      sweeping = false;
    } else {
      frame = requestAnimationFrame(step);
    }
    place();
  }

  function moveTo(nextX, nextY) {
    targetX = nextX;
    targetY = nextY;
    if (root.classList.contains('motion-off')) {
      x = targetX;
      y = targetY;
      place();
    } else if (!frame) {
      frame = requestAnimationFrame(step);
    }
  }

  function rest() {
    following = false;
    caption?.classList.remove('is-visible');
    moveTo(...restPoint());
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !finePointer.matches) return;
    bounds ||= hero.getBoundingClientRect();
    following = true;
    moveTo(event.clientX - bounds.left, event.clientY - bounds.top);
  }, {passive: true});
  hero.addEventListener('pointerleave', () => {
    bounds = null;
    rest();
  });
  hero.addEventListener('pointerover', event => {
    if (!caption || !finePointer.matches) return;
    const tile = event.target.closest('[data-wall-tile]');
    if (tile) {
      captionTitle.textContent = tile.dataset.title;
      captionCategory.textContent = tile.dataset.category;
    }
    caption.classList.toggle('is-visible', Boolean(tile));
  });
  window.addEventListener('scroll', () => { bounds = null; }, {passive: true});

  // Size changes (resize, fonts, layout) re-seat the light at rest unless it is following.
  function relayout() {
    measure();
    bounds = null;
    if (following) return place();
    if (sweeping) {
      if (frame) [targetX, targetY] = restPoint();
      return place();
    }
    [x, y] = restPoint();
    [targetX, targetY] = [x, y];
    place();
  }
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(hero);
  else window.addEventListener('resize', relayout);

  measure();
  if (sweeping) {
    // The intro: the light enters from the left edge and sweeps across to rest on the wall.
    x = targetX = -width * .1;
    y = targetY = height * .62;
    place();
    setTimeout(() => {
      if (following) sweeping = false;
      else moveTo(...restPoint());
    }, 320);
  } else {
    [x, y] = restPoint();
    [targetX, targetY] = [x, y];
    place();
  }
})();
