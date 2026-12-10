(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('has-js');
  const legacySpaces = {laboratoire:'/projets/',matieres:'/projets/',interfaces:'/projets/',photographie:'/#portrait',project_list:'/projets/',contact:'/contact/',faq:'/contact/',methode:'/#skills'};
  if (location.pathname === '/' && legacySpaces[location.hash.slice(1)]) {
    location.replace(legacySpaces[location.hash.slice(1)]);
    return;
  }
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.home-hero');
  function syncMotion() {
    let savedPreference = false;
    try { savedPreference = localStorage.getItem('antonio-reduced-motion') === 'true'; } catch (_) {}
    root.classList.toggle('motion-off', savedPreference || motionQuery.matches);
    if (!root.classList.contains('motion-off')) return;
    hero?.classList.remove('is-entering');
    document.querySelectorAll('.is-revealing').forEach(element => element.classList.remove('is-revealing'));
  }
  syncMotion();
  motionQuery.addEventListener('change', syncMotion);
  window.addEventListener('pageshow', syncMotion);
  window.addEventListener('storage', event => {
    if (event.key === 'antonio-reduced-motion' || event.key === null) syncMotion();
  });

  const rail = document.querySelector('.space-rail-track');
  const activeSpace = rail?.querySelector('[aria-current=page]');
  if (activeSpace && rail.scrollWidth > rail.clientWidth) {
    const active = activeSpace.getBoundingClientRect();
    rail.scrollLeft += active.left - rail.getBoundingClientRect().left - (rail.clientWidth - active.width) / 2;
  }

  const searchDialog = document.getElementById('portfolio-search');
  function showModal(modal) {
    if (!modal || modal.open) return;
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    modal.showModal();
    document.body.classList.add('modal-open');
  }
  document.querySelectorAll('dialog').forEach(modal => {
    modal.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...modal.querySelectorAll('a[href],button,input,textarea,select,[tabindex]')]
        .filter(element => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (!first) return;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    modal.addEventListener('close', () => {
      if (!document.querySelector('dialog:modal')) document.body.classList.remove('modal-open');
    });
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const box = modal.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
    });
  });

  const searchInput = document.getElementById('portfolio-query');
  const searchResults = [...document.querySelectorAll('[data-search-result]')];
  searchResults.forEach(link => link.addEventListener('click', event => {
    if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) searchDialog.close();
  }));
  const normalized = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
  function filterSearch() {
    const query = normalized(searchInput?.value || '').trim();
    searchResults.forEach(result => { result.hidden = !normalized(result.textContent).includes(query); });
    const count = searchResults.filter(result => !result.hidden).length;
    const status = document.querySelector('[data-search-status]');
    if (status) status.textContent = count ? `${count} résultat${count > 1 ? 's' : ''}` : 'Aucun résultat. Essayez un autre mot.';
  }
  function openSearch() { showModal(searchDialog); searchInput.value = ''; filterSearch(); searchInput.focus(); }
  document.querySelectorAll('[data-open-search]').forEach(button => button.addEventListener('click', openSearch));
  document.querySelector('[data-close-search]')?.addEventListener('click', () => searchDialog.close());
  searchInput?.addEventListener('input', filterSearch);
  searchDialog?.addEventListener('keydown', event => {
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
    const visible = searchResults.filter(result => !result.hidden);
    if (!visible.length) return;
    event.preventDefault();
    const index = visible.indexOf(document.activeElement);
    const next = index < 0 ? 0 : (index + (event.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length;
    visible[next].focus();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input,textarea,select,[contenteditable=true]')) return;
    event.preventDefault(); openSearch();
  });

  // Same-page chapter links retain their native hashes and keyboard behavior.
  const chapters = [...document.querySelectorAll('.case-chapters a')];
  if (chapters.length && 'IntersectionObserver' in window) {
    const chapterObserver = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting);
      if (!current) return;
      chapters.forEach(link => {
        if (link.hash === `#${current.target.id}`) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    }, {rootMargin:'-25% 0px -55% 0px'});
    document.querySelectorAll('.case-section[id]').forEach(section => chapterObserver.observe(section));
  }
  const imageDialog = document.getElementById('image-view');
  document.querySelectorAll('[data-lightbox]').forEach(link=>link.addEventListener('click',event=>{
    if (event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !imageDialog) return;
    event.preventDefault();
    const image = document.createElement('img');
    image.dataset.fullImage = '';
    image.src=link.href; image.alt=link.dataset.caption;
    imageDialog.querySelector('[data-image-canvas]').replaceChildren(image);
    imageDialog.querySelector('[data-image-caption]').textContent=link.dataset.caption;
    showModal(imageDialog);
  }));
  document.querySelector('[data-close-image]')?.addEventListener('click',()=>imageDialog.close());

  const navigationType = performance.getEntriesByType('navigation')[0]?.type;
  if (hero && scrollY === 0 && (!location.hash || location.hash === '#home')
      && navigationType !== 'back_forward' && !hero.matches(':focus-within')
      && !root.classList.contains('motion-off')) {
    hero.classList.add('is-entering');
    hero.addEventListener('focusin', () => hero.classList.remove('is-entering'), {once: true});
    // The intro ends with its last element: the last portfolio link, or the actions without them.
    const lastIntro = hero.querySelector('.hero-doors > :last-child') || hero.querySelector('.hero-actions');
    hero.addEventListener('animationend', event => {
      if (event.target === lastIntro) hero.classList.remove('is-entering');
    });
  }

  if ('IntersectionObserver' in window) {
    let initial = true;
    const revealObserver = new IntersectionObserver(entries => {
      const anchor = document.querySelector(':target');
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        revealObserver.unobserve(element);
        if (initial || root.classList.contains('motion-off') || element.matches(':focus-within')
            || (anchor && (element.contains(anchor) || anchor.contains(element)))) return;
        element.classList.add('is-revealing');
      });
      initial = false;
    });
    document.querySelectorAll('[data-reveal]').forEach(element => revealObserver.observe(element));
    document.addEventListener('animationend', event => {
      if (event.animationName === 'content-reveal') event.target.classList.remove('is-revealing');
    });
    document.addEventListener('focusin', event => {
      event.target.closest('.is-revealing')?.classList.remove('is-revealing');
    });
    window.addEventListener('hashchange', () => {
      const anchor = document.querySelector(':target');
      if (!anchor) return;
      anchor.closest('.is-revealing')?.classList.remove('is-revealing');
      anchor.querySelectorAll('.is-revealing').forEach(element => element.classList.remove('is-revealing'));
    });
  }

  const demo = document.querySelector('[data-project-demo]');
  if (demo) {
    const settings = demo.querySelector('.demo-form');
    const device = demo.querySelector('[data-demo-device]');
    const site = demo.querySelector('[data-demo-site]');
    const size = demo.querySelector('[data-demo-size]');
    const source = demo.querySelector('[data-demo-source]');
    const copy = demo.querySelector('[data-demo-copy]');
    const status = demo.querySelector('[data-demo-status]');
    const views = [...demo.querySelectorAll('[data-demo-view]')];
    const navigation = [...demo.querySelectorAll('.demo-site-header [data-demo-go]')];
    const codePanel = demo.querySelector('.demo-code');
    const codeToggle = demo.querySelector('[data-demo-code-toggle]');
    const codeLabel = demo.querySelector('[data-demo-code-label]');
    let previousLines = [];

    // Writes the CSS of the preview, marking the lines that the last change touched.
    function renderSource(lines) {
      const fragment = document.createDocumentFragment();
      lines.forEach((line, index) => {
        const changed = previousLines.length && previousLines[index] !== line;
        if (changed) {
          const mark = document.createElement('span');
          mark.className = 'demo-code-changed';
          mark.textContent = line;
          fragment.append(mark);
        } else fragment.append(line);
        if (index < lines.length - 1) fragment.append('\n');
      });
      source.replaceChildren(fragment);
      previousLines = lines;
    }

    function updateDemo() {
      const { elements } = settings;
      device.dataset.demoDevice = elements.device.value;
      site.dataset.demoTheme = elements.theme.value;
      site.style.setProperty('--demo-radius', elements.radius.value);
      site.style.setProperty('--demo-space', elements.spacing.value);
      const selectedDevice = settings.querySelector('input[name="device"]:checked');
      size.textContent = selectedDevice.closest('label').textContent.trim();

      const theme = getComputedStyle(site);
      const maxWidth = getComputedStyle(device).getPropertyValue('--demo-width').trim();
      const declarations = ['paper', 'panel', 'ink', 'muted', 'accent', 'on-accent', 'line', 'radius', 'space'].map(name => {
        const property = `--demo-${name}`;
        return `  ${property}: ${theme.getPropertyValue(property).trim()};`;
      });
      renderSource([
        '.demo-device {', `  width: min(100%, ${maxWidth});`, '}',
        '', '.demo-site {', ...declarations, '}',
      ]);
      copy.textContent = 'Copier le CSS';
      status.textContent = '';
    }

    codeToggle?.addEventListener('click', () => {
      const open = codePanel.hidden;
      codePanel.hidden = !open;
      codeToggle.setAttribute('aria-expanded', String(open));
      codeLabel.textContent = open ? 'Masquer le CSS' : 'Voir le CSS';
      if (open && !root.classList.contains('motion-off')) {
        codePanel.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      }
    });

    settings.addEventListener('change', updateDemo);
    settings.addEventListener('submit', event => event.preventDefault());
    demo.querySelectorAll('[data-demo-go]').forEach(button => button.addEventListener('click', () => {
      const page = button.dataset.demoGo;
      views.forEach(view => { view.hidden = view.dataset.demoView !== page; });
      navigation.forEach(item => {
        if (item.dataset.demoGo === page) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
      if (!navigation.includes(button)) navigation.find(item => item.dataset.demoGo === page).focus();
    }));

    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(source.textContent);
        copy.textContent = 'CSS copié';
        status.textContent = 'Code CSS copié.';
      } catch (_) {
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = 'CSS sélectionné';
        status.textContent = 'Code CSS sélectionné. Utilisez la commande Copier de votre navigateur.';
      }
    });

    updateDemo();
    demo.querySelectorAll('[data-demo-controls]').forEach(control => { control.hidden = false; });
  }

  const form = document.querySelector('[data-contact-form]');
  if (form) {
    const fields = ['name', 'email', 'subject', 'message'];
    const submit = form.querySelector('[type=submit]');
    const feedback = form.querySelector('.form-feedback');
    const buttonMarkup = submit.innerHTML;
    let sending = false;
    function fieldError(name, message = '') {
      const input = form.elements.namedItem(name);
      const error = document.getElementById(`${name}-error`);
      if (error) error.textContent = message;
      if (!input) return;
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', [name === 'message' ? 'message-help' : '', error?.id].filter(Boolean).join(' '));
      } else input.removeAttribute('aria-invalid');
    }
    fields.forEach(name => {
      const error = document.getElementById(`${name}-error`);
      if (error?.textContent.trim()) fieldError(name, error.textContent.trim());
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (sending) return;
      fields.forEach(name => fieldError(name));
      if (form.elements.message.value.trim().length < 15) {
        fieldError('message', 'Votre message doit contenir au moins 15 caractères.');
        form.elements.message.focus(); return;
      }
      sending = true; submit.disabled = true; submit.textContent = 'Envoi en cours…';
      feedback.hidden = true; form.setAttribute('aria-busy', 'true');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, credentials: 'same-origin', signal: controller.signal });
        if (!(response.headers.get('content-type') || '').includes('application/json')) throw new Error(response.status === 403 ? 'session' : 'response');
        const result = await response.json();
        if (result.ok) {
          form.reset(); feedback.textContent = result.message;
        } else if (result.errors) {
          Object.entries(result.errors).forEach(([name, errors]) => fieldError(name, errors.map(error => error.message).join(' ')));
          const general = result.errors.__all__ || result.errors.website;
          feedback.textContent = general ? general.map(error => error.message).join(' ') : 'Quelques informations sont à vérifier.';
          form.elements.namedItem(fields.find(name => result.errors[name]))?.focus();
        } else feedback.textContent = result.message || 'Le message n’a pas pu être envoyé. Réessayez dans un instant.';
        feedback.hidden = false;
        if (result.ok || !result.errors) feedback.focus();
      } catch (error) {
        feedback.textContent = error.message === 'session' ? 'La session a expiré. Rechargez la page avant de réessayer. Votre message reste affiché.' : 'La connexion a été interrompue. Votre message est conservé ici ; vous pouvez réessayer.';
        feedback.hidden = false; feedback.focus();
      } finally {
        clearTimeout(timeout); sending = false; submit.disabled = false; submit.innerHTML = buttonMarkup; form.removeAttribute('aria-busy');
      }
    });
  }
  let toastTimer;
  document.querySelector('[data-copy-email]')?.addEventListener('click', async event => {
    const email = event.currentTarget.dataset.copyEmail;
    const toast = document.querySelector('.toast');
    try { await navigator.clipboard.writeText(email); toast.textContent = 'Adresse e-mail copiée.'; }
    catch (_) { toast.textContent = `Adresse e-mail : ${email}`; }
    toast.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
  });
})();
