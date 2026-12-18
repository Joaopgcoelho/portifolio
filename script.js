/* ============================================
   PORTFOLIO — INTERACTIONS
   ============================================ */

// ---- Theme Toggle ----
const themeToggle = document.querySelector('.theme-toggle');
const root = document.documentElement;
const pageIsEnglish = document.documentElement.lang === 'en';
// The portfolio palette is applied only to violet areas of project artwork.
// Keep the original image source and use the same treatment at every size.
if (document.querySelector('.gallery, .cover-media')) {
  const definitions = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  definitions.setAttribute('width', '0');
  definitions.setAttribute('height', '0');
  definitions.setAttribute('aria-hidden', 'true');
  definitions.style.position = 'absolute';
  definitions.innerHTML = `<defs>
    <filter id="portfolio-emerald" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" result="cool" values="
        0 0 0 0 0
        0 0 0 0 0
        0 0 0 0 0
        0 -19 19 0 0"/>
      <feColorMatrix in="SourceGraphic" result="violet" values="
        0 0 0 0 0
        0 0 0 0 0
        0 0 0 0 0
        18 -22 4 0 .56"/>
      <feComposite in="cool" in2="violet" operator="in" result="tintArea"/>
      <feColorMatrix in="SourceGraphic" result="emerald" values="
        0 1.35 -.35 0 0
        .18 .25 .57 0 0
        .03 .64 .33 0 0
        0 0 0 1 0"/>
      <feComposite in="emerald" in2="tintArea" operator="in" result="tint"/>
      <feComposite in="tint" in2="SourceGraphic" operator="over"/>
    </filter>
  </defs>`;
  document.body.prepend(definitions);
}


document.querySelector('.header nav')?.setAttribute(
  'aria-label',
  pageIsEnglish ? 'Primary navigation' : 'Navegação principal'
);

// Ensure consistent keyboard access across legacy pages.
const mainContent = document.querySelector('main');
if (mainContent) {
  if (!mainContent.id) mainContent.id = 'main-content';
  if (!document.querySelector('.skip-link')) {
    const skipLink = document.createElement('a');
    skipLink.className = 'skip-link';
    skipLink.href = `#${mainContent.id}`;
    skipLink.textContent = document.documentElement.lang === 'en' ? 'Skip to content' : 'Pular para o conteúdo';
    document.body.prepend(skipLink);
  }
}

document.querySelectorAll('nav a.nav-active').forEach((link) => link.setAttribute('aria-current', 'page'));

// Keep global navigation and footer structure consistent on every legacy page.
const pagePath = path => path.replace(/(?:index)?\.html$/, '').replace(/\/$/, '') || '/';
const currentPath = pagePath(location.pathname);
document.querySelectorAll('.header nav a, .mobile-nav a').forEach((link) => {
  const linkUrl = new URL(link.href, window.location.href);
  const linkPath = linkUrl.pathname === '/' ? '/index.html' : linkUrl.pathname;
  const isCurrentPage = pagePath(linkPath) === currentPath && !linkUrl.hash;
  link.classList.toggle('nav-active', isCurrentPage);
  if (isCurrentPage) link.setAttribute('aria-current', 'page');
  else if (link.getAttribute('aria-current') === 'page') link.removeAttribute('aria-current');
});

document.querySelectorAll('a[target="_blank"]').forEach((link) => {
  const rel = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
  rel.add('noopener');
  rel.add('noreferrer');
  link.setAttribute('rel', [...rel].join(' '));
});

document.querySelectorAll('.site-footer').forEach((footer) => {
  const footerCopy = footer.querySelector('p');
  if (footerCopy) {
    footerCopy.textContent = pageIsEnglish
      ? '© 2026 João Paulo Gonçalves. Built with intention, systems and attention to detail.'
      : '© 2026 João Paulo Gonçalves. Construído com intenção, sistema e atenção aos detalhes.';
  }
  if (footer.querySelector('.footer-links')) return;
  const links = document.createElement('nav');
  links.className = 'footer-links';
  links.setAttribute('aria-label', pageIsEnglish ? 'Footer navigation' : 'Navegação do rodapé');
  links.innerHTML = pageIsEnglish
    ? '<a href="/portifolio/en/index.html">Home</a><a href="/portifolio/en/index.html#projects">Work</a><a href="/portifolio/en/about.html">About</a><a href="/portifolio/en/index.html#contact">Contact</a><a href="/portifolio/en/sitemap.html">Sitemap</a>'
    : '<a href="/portifolio/index.html">Início</a><a href="/portifolio/index.html#projects">Projetos</a><a href="/portifolio/about.html">Sobre</a><a href="/portifolio/index.html#contact">Contato</a><a href="/portifolio/sitemap.html">Mapa do site</a>';
  footer.appendChild(links);
});

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';
  if (themeToggle) {
    const pageIsEnglish = document.documentElement.lang === 'en';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', pageIsEnglish
      ? (isDark ? 'Switch to light theme' : 'Switch to dark theme')
      : (isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'));
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#0A0D12' : '#FFFFFF');
}

// Apply stored theme on load (before paint)
applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') || 'light';
    const choice = current === 'dark' ? 'light' : 'dark';
    applyTheme(choice);
    try { localStorage.setItem('jp-theme-choice', choice); } catch {}
  });
}

// ---- Scroll Progress Bar ----
const progressBar = document.querySelector('.scroll-progress');

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = progress + '%';
}

window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// ---- Header scroll state ----
const header = document.querySelector('.header');

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 8);
}

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

// ---- Mobile menu ----
const menuBtn = document.querySelector('.mobile-menu-btn');
const mobileNav = document.querySelector('.mobile-nav');

if (menuBtn && mobileNav) {
  if (!mobileNav.id) mobileNav.id = 'mobile-navigation';
  menuBtn.setAttribute('aria-controls', mobileNav.id);

  const setMenu = (open) => {
    menuBtn.classList.toggle('active', open);
    mobileNav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    const pageIsEnglish = document.documentElement.lang === 'en';
    menuBtn.setAttribute('aria-label', pageIsEnglish
      ? (open ? 'Close menu' : 'Open menu')
      : (open ? 'Fechar menu' : 'Abrir menu'));
    mobileNav.setAttribute('aria-hidden', String(!open));
    mobileNav.inert = !open;
    document.body.classList.toggle('menu-open', open);
    document.querySelectorAll('main, footer, .skip-link').forEach(el => el.inert = open);
    if (open) mobileNav.querySelector('a')?.focus({preventScroll:true});
  };

  setMenu(false);
  window.addEventListener('pageshow', () => setMenu(false));
  menuBtn.addEventListener('click', () => setMenu(!mobileNav.classList.contains('open')));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileNav.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && mobileNav.classList.contains('open')) setMenu(false);
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      setMenu(false);
    });
  });
}

// Every project remains a direct link on touch screens and without JavaScript.
// ---- Multi-brand token simulator ----
const brandThemes = {
  lift: {
    name: 'Lift',
    primary: '#0B0B0C',
    secondary: '#39393D',
    warning: '#F59E0B',
    error: '#EF4444',
  },
  ibmec: {
    name: 'Ibmec',
    primary: '#003B5C',
    secondary: '#C69A3B',
    warning: '#E8A317',
    error: '#C73E3A',
  },
  estacio: {
    name: 'Estácio',
    primary: '#0057A8',
    secondary: '#E62259',
    warning: '#F5A623',
    error: '#D9363E',
  },
  idomed: {
    name: 'IDOMED',
    primary: '#0B5E55',
    secondary: '#2EC4B6',
    warning: '#F2A900',
    error: '#D64545',
  },
};

document.querySelectorAll('[data-token-simulator]').forEach((simulator) => {
  const brandName = simulator.querySelector('[data-brand-name]');
  const productionBrand = simulator.querySelector('[data-production-brand]');
  const brandButtons = [...simulator.querySelectorAll('[data-brand]')];
  const tokenRows = [...simulator.querySelectorAll('[data-token]')];
  const pageIsEnglish = document.documentElement.lang === 'en';

  const updateBrandLabel = (name) => {
    if (brandName) brandName.textContent = name;
    if (productionBrand) productionBrand.textContent = name;
  };

  const setToken = (token, value) => {
    const row = tokenRows.find((item) => item.dataset.token === token);
    if (!row) return;
    const colorInput = row.querySelector('input[type="color"]');
    const textInput = row.querySelector('input[type="text"]');
    const normalized = value.toUpperCase();
    if (colorInput) colorInput.value = normalized;
    if (textInput) {
      textInput.value = normalized;
      textInput.classList.remove('is-invalid'); textInput.removeAttribute('aria-invalid');
    }
    simulator.style.setProperty(`--sim-${token}`, normalized);
  };

  const setCustomState = () => {
    brandButtons.forEach((button) => {
      button.classList.remove('is-active');
      button.setAttribute('aria-pressed', 'false');
    });
    updateBrandLabel(pageIsEnglish ? 'Custom' : 'Personalizado');
  };

  const applyBrand = (brandKey) => {
    const theme = brandThemes[brandKey];
    if (!theme) return;
    ['primary', 'secondary', 'warning', 'error'].forEach((token) => setToken(token, theme[token]));
    brandButtons.forEach((button) => {
      const isActive = button.dataset.brand === brandKey;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    updateBrandLabel(theme.name);
  };

  brandButtons.forEach((button) => {
    button.addEventListener('click', () => applyBrand(button.dataset.brand));
  });

  tokenRows.forEach((row) => {
    const token = row.dataset.token;
    const colorInput = row.querySelector('input[type="color"]');
    const textInput = row.querySelector('input[type="text"]');
    if (!token || !colorInput || !textInput) return;

    colorInput.addEventListener('input', () => {
      setToken(token, colorInput.value);
      setCustomState();
    });

    const hint = document.createElement('span');
    hint.id = 'hint-' + token;
    hint.className = 'hex-hint';
    hint.textContent = pageIsEnglish ? 'Use six digits, e.g. #0B0B0C' : 'Use seis dígitos, como #0B0B0C';
    row.after(hint);
    textInput.setAttribute('aria-describedby', hint.id);
    textInput.addEventListener('focus', () => textInput.select());
    textInput.addEventListener('input', () => {
      const value = '#' + textInput.value.trim().toUpperCase().replace(/^#/, '');
      const isValid = /^#[0-9A-F]{6}$/.test(value);
      textInput.classList.toggle('is-invalid', !isValid);
      textInput.setAttribute('aria-invalid', String(!isValid));
      if (!isValid) return;
      colorInput.value = value;
      simulator.style.setProperty(`--sim-${token}`, value);
      setCustomState();
    });
    textInput.addEventListener('blur', () => {
      setToken(token, colorInput.value);
    });
    textInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') textInput.blur();
    });
  });

  applyBrand('lift');
});

// ---- Case reading navigation ----
const caseArticle = document.querySelector('.case-body');
const caseSections = caseArticle ? [...caseArticle.querySelectorAll('.case-section')].filter(el => el.querySelector('h2')) : [];

if (caseArticle && caseSections.length >= 3) {
  const nav = document.createElement('nav');
  nav.className = 'case-contents';
  nav.setAttribute('aria-label', pageIsEnglish ? 'Case study sections' : 'Seções do case');
  nav.innerHTML = `<span>${pageIsEnglish ? 'In this case' : 'Neste case'}</span><div></div>`;
  const linksWrap = nav.querySelector('div');

  caseSections.forEach((section, index) => {
    const heading = section.querySelector('h2');
    if (!heading) return;
    if (!section.id) section.id = `case-section-${index + 1}`;
    const link = document.createElement('a');
    link.href = `#${section.id}`;
    link.textContent = section.querySelector('.case-section-label')?.textContent.trim() || heading.textContent;
    link.title = heading.textContent;
    linksWrap.appendChild(link);
  });

  const layout = document.createElement('div');
  layout.className = 'reading-layout container';
  caseArticle.before(layout);
  layout.append(nav,caseArticle);
  const compact = matchMedia('(max-width: 960px)');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.textContent = nav.firstElementChild.textContent;
  linksWrap.id = 'reading-links';
  toggle.setAttribute('aria-controls',linksWrap.id);
  nav.prepend(toggle);
  function expand(open) {
    toggle.setAttribute('aria-expanded',String(open));
    linksWrap.hidden = !open;
  }
  expand(!compact.matches);
  compact.addEventListener('change', () => expand(!compact.matches));
  toggle.onclick = () => expand(linksWrap.hidden);
  linksWrap.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !compact.matches) return;
    const target = document.getElementById(link.hash.slice(1));
    expand(false);
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  });

  const sectionLinks = [...linksWrap.querySelectorAll('a')];
  const setCurrentSection = (section) => {
    sectionLinks.forEach((link) => {
      const isCurrent = link.getAttribute('href') === `#${section.id}`;
      if (isCurrent) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  let last;
  function updateContents() {
    const current = caseSections.findLast(el => el.getBoundingClientRect().top <= 195) || caseSections[0];
    if (current === last) return;
    last = current;
    setCurrentSection(current);
    const link = linksWrap.querySelector('[aria-current]');
    if (link && !compact.matches) {
      const rect = link.getBoundingClientRect();
      const area = linksWrap.getBoundingClientRect();
      if (rect.top < area.top || rect.bottom > area.bottom) {
        linksWrap.scrollTop += rect.top - area.top - (area.height - rect.height) / 2;
      }
    }
  }
  window.addEventListener('scroll', updateContents, {passive:true});
  updateContents();
}

// ---- Unified portfolio journey ----
const caseCatalog = [
  { slug: 'lift-case', title: 'Lift 2.0', category: pageIsEnglish ? 'Design Systems · Governance' : 'Design Systems · Governança' },
  { slug: 'case', title: pageIsEnglish ? 'New SAVA Home' : 'Nova Home da SAVA', category: 'Product Design · EdTech' },
  { slug: 'lxd-creator', title: 'LXD Creator', category: pageIsEnglish ? 'Internal product · CMS' : 'Produto interno · CMS' },
  { slug: 'lab-virtual', title: pageIsEnglish ? 'Virtual Lab' : 'Laboratório Virtual', category: pageIsEnglish ? 'Product Design · Impact' : 'Product Design · Impacto' },
  { slug: 'lumi', title: 'Lumi', category: pageIsEnglish ? 'Strategy · Gamification' : 'Estratégia · Gamificação' },
  { slug: 'cubicare', title: 'CubiCare', category: pageIsEnglish ? 'Own product · Mobile' : 'Produto próprio · Mobile' },
];

const casePage = document.querySelector('.case-page');
const focusOrders = {"design-systems":['lift-case', 'case', 'lxd-creator', 'lumi', 'lab-virtual', 'cubicare'],"product-design":['case', 'cubicare', 'lumi', 'lab-virtual', 'lxd-creator', 'lift-case'],"design-ops":['lift-case', 'lxd-creator', 'case', 'lab-virtual', 'lumi', 'cubicare'],"freelance":['lxd-creator', 'cubicare', 'lift-case', 'case', 'lab-virtual', 'lumi']};
const activeOrder=focusOrders[new URLSearchParams(location.search).get('focus')];
if(Array.isArray(activeOrder))caseCatalog.sort((a,b)=>activeOrder.indexOf(a.slug)-activeOrder.indexOf(b.slug));
const currentSlug = window.location.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/, '') ?? '';
const currentCaseIndex = caseCatalog.findIndex((item) => item.slug === currentSlug);

if (casePage && currentCaseIndex >= 0) {
  const currentCase = caseCatalog[currentCaseIndex];
  const previousCase = caseCatalog[(currentCaseIndex - 1 + caseCatalog.length) % caseCatalog.length];
  const nextCase = caseCatalog[(currentCaseIndex + 1) % caseCatalog.length];
  const languagePrefix = pageIsEnglish ? '/portifolio/en' : '/portifolio';
  const cover = casePage.querySelector('.case-cover');
  const backLink = cover?.querySelector('.back-link');

  casePage.dataset.caseIndex = String(currentCaseIndex + 1).padStart(2, '0');
  casePage.dataset.caseSlug = currentCase.slug;

  if (cover && backLink && !cover.querySelector('.case-position')) {
    const topLine = document.createElement('div');
    topLine.className = 'case-topline';
    const position = document.createElement('div');
    position.className = 'case-position';
    position.innerHTML = `<span>${String(currentCaseIndex + 1).padStart(2, '0')} / ${String(caseCatalog.length).padStart(2, '0')}</span><strong>${currentCase.category}</strong>`;
    backLink.insertAdjacentElement('beforebegin', topLine);
    topLine.append(backLink, position);
  }

  document.querySelectorAll('.case-next').forEach((section) => {
    if (section.querySelector('.case-next-link')) section.classList.add('case-next--legacy');
  });

  const pagination = document.createElement('nav');
  pagination.className = 'case-pagination container reveal';
  pagination.setAttribute('aria-label', pageIsEnglish ? 'Portfolio project sequence' : 'Sequência de projetos do portfólio');
  pagination.innerHTML = `
    <a class="case-pagination-link case-pagination-link--previous" href="${languagePrefix}/${previousCase.slug}.html">
      <span>${pageIsEnglish ? 'Previous project' : 'Projeto anterior'}</span>
      <strong>${previousCase.title}</strong>
    </a>
    <a class="case-pagination-all" href="${languagePrefix}/index.html#projects">
      <span>${String(currentCaseIndex + 1).padStart(2, '0')} / ${String(caseCatalog.length).padStart(2, '0')}</span>
      ${pageIsEnglish ? 'All projects' : 'Todos os projetos'}
    </a>
    <a class="case-pagination-link case-pagination-link--next" href="${languagePrefix}/${nextCase.slug}.html">
      <span>${pageIsEnglish ? 'Next project' : 'Próximo projeto'}</span>
      <strong>${nextCase.title}</strong>
    </a>`;
  const contact = document.createElement('div');
  contact.className = 'case-contact container';
  contact.innerHTML = '<a class="btn-outline" href="https://www.linkedin.com/in/jpgoncalvesc/" target="_blank" rel="noopener noreferrer">' + (pageIsEnglish ? 'Connect on LinkedIn' : 'Conversar no LinkedIn') + '</a>';
  casePage.append(contact, pagination);

  document.querySelectorAll('.header nav a, .mobile-nav a').forEach((link) => {
    link.classList.remove('nav-active');
    link.removeAttribute('aria-current');
  });
  document.querySelectorAll('.header nav a[href*="#projects"], .mobile-nav a[href*="#projects"]').forEach((link) => {
    link.classList.add('nav-active');
    link.setAttribute('aria-current', 'location');
  });
}

if (document.querySelector('.hero') && ['#about', '#notes'].includes(location.hash)) {
  location.replace(location.hash === '#about' ? (pageIsEnglish ? '/portifolio/en/about.html' : '/portifolio/about.html') : '#expertise');
}
const language = document.querySelector('.lang-toggle');
function syncLanguage() {
  if (!language) return;
  const section = location.hash.match(/^#case-section-(\d+)$/);
  const targets = {
    case: pageIsEnglish ? [1,2,3,4,5,6,8] : [1,2,3,4,5,6,6,7],
    cubicare: pageIsEnglish ? [1,2,3,4,7,10,12,14] : [1,2,3,4,5,5,5,6,6,6,6,7,7,8]
  };
  const number = section && targets[currentSlug]?.[Number(section[1]) - 1];
  language.hash = number ? 'case-section-' + number : document.getElementById(location.hash.slice(1)) ? location.hash : '';
}
syncLanguage();
window.addEventListener('hashchange', syncLanguage);

if (document.querySelector('.hero')) {
  const links = [...document.querySelectorAll('.header nav a, .mobile-nav a')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  function updateActive() {
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const section = sections.findLast(el => el.getBoundingClientRect().top <= Math.max(130,innerHeight * .3))?.id;
    const active = bottom ? 'contact' : section;
    links.forEach(link => {
      const selected =
        pagePath(link.pathname) === currentPath && link.hash === (active ? '#' + active : '');
      link.classList.toggle('nav-active', selected);
      if (selected) link.setAttribute('aria-current', active ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', updateActive, {passive:true});
  addEventListener('resize', updateActive);
  updateActive();
}

// ---- Scroll Reveal ----
const revealElements = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealObserver = !reduceMotion && 'IntersectionObserver' in window ? new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0, rootMargin: '0px 0px -48px 0px' }
): null;

revealElements.forEach((el) => revealObserver ? revealObserver.observe(el) : el.classList.add('visible'));


document.addEventListener('focusin', event => {
  event.target.closest('.reveal')?.classList.add('visible');
});
document.querySelectorAll('main,main section[id]').forEach(el => el.tabIndex = -1);

const media = document.querySelectorAll('.cover-media img, .case-figure img, .case-img-real img, .cubicare-outcome img');
if (media.length && typeof HTMLDialogElement !== 'undefined') {
  const viewer = document.createElement('dialog');
  viewer.className = 'media-view';
  const close = document.createElement('button');
  close.textContent = pageIsEnglish ? 'Close' : 'Fechar';
  const full = document.createElement('img');
  viewer.append(close, full);
  document.body.append(viewer);
  close.onclick = () => viewer.close();
  viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
  media.forEach(image => {
    const trigger = document.createElement('button');
    trigger.className = 'zoom-media';
    trigger.setAttribute('aria-label', (pageIsEnglish ? 'Enlarge image: ' : 'Ampliar imagem: ') + image.alt);
    image.replaceWith(trigger);
    trigger.append(image);
    trigger.onclick = () => {
      full.classList.toggle('cover-preview', Boolean(image.closest('.cover-media')));
      full.src = image.src;
      full.alt = image.alt;
      viewer.setAttribute('aria-label', image.alt);
      viewer.showModal();
      viewer.scrollTo(0, 0);
    };
  });
}
