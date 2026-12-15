(() => {
  const header = document.querySelector('.site');
  const toggle = header.querySelector('.toggle');
  const links = [...header.querySelectorAll('nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  const compact = matchMedia('(max-width: 920px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelector('#year').textContent = new Date().getFullYear();

  // Mobile navigation
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    if (open) links[0].focus({ preventScroll: true });
  }
  function updateMenu() {
    setMenu(false);
    toggle.hidden = !compact.matches;
  }
  toggle.addEventListener('click', () => setMenu(!isOpen()));
  document.addEventListener('click', event => {
    if (isOpen() && !toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setMenu(false);
      toggle.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  compact.addEventListener('change', updateMenu);
  updateMenu();

  // Keep sections without a nav link grouped with the previous one.
  function highlight() {
    const nearBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
    const line = header.offsetHeight + 50;
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line || nearBottom) active = i;
    });
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlight, {passive: true});
  window.addEventListener('resize', highlight);
  window.addEventListener('pageshow', highlight);
  highlight();

  // The static HTML includes every quote. Only add the chooser when JS is available.
  const authors = document.querySelector('.authors');
  const quotes = document.querySelector('.quotes');
  const reviews = [...quotes.children];
  function selectReview(index) {
    reviews.forEach((review, i) => {
      authors.children[i].setAttribute('aria-pressed', String(index === i));
      review.setAttribute('aria-hidden', String(index !== i));
    });
    highlight();
  }
  reviews.forEach((review, i) => {
    const button = document.createElement('button');
    const name = review.querySelector('strong').textContent;
    const names = name.split(' ');
    button.textContent = name;
    button.dataset.initials = names[0][0] + names[names.length - 1][0];
    button.setAttribute('aria-label', name);
    button.addEventListener('click', () => selectReview(i));
    authors.append(button);
  });
  authors.hidden = false;
  quotes.setAttribute('aria-live', 'polite');
  selectReview(0);

  // Pointer tilt complements the continuous CSS animation.
  const hero = document.querySelector('.hero');
  const stack = hero.querySelector('.stack');
  hero.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    stack.style.setProperty('--rx', (0.5 - (event.clientY - rect.top) / rect.height) * 12 + 'deg');
    stack.style.setProperty('--ry', (event.clientX / rect.width - 0.5) * 15 + 'deg');
  });
  hero.addEventListener('pointerleave', () => {
    stack.style.removeProperty('--rx');
    stack.style.removeProperty('--ry');
  });

  if ('IntersectionObserver' in window && !reduced.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('revealed');
        reveal.unobserve(entry.target);
      }
    }, {rootMargin: '0px 0px 40px'});
    for (const el of document.querySelectorAll('[data-reveal]')) {
      if (el.getBoundingClientRect().top > innerHeight) {
        reveal.observe(el);
      }
    }
  }
})();
