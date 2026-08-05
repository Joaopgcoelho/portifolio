/* ============================================
   PORTFOLIO — INTERACTIONS
   ============================================ */

// ---- Theme Toggle ----
const themeToggle = document.querySelector('.theme-toggle');
const root = document.documentElement;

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
const githubPagesBase = '/portifolio';
const currentPath = window.location.pathname === `${githubPagesBase}/`
  ? `${githubPagesBase}/index.html`
  : window.location.pathname;
document.querySelectorAll('.header nav a, .mobile-nav a').forEach((link) => {
  const linkUrl = new URL(link.href, window.location.href);
  const linkPath = linkUrl.pathname === `${githubPagesBase}/`
    ? `${githubPagesBase}/index.html`
    : linkUrl.pathname;
  const isCurrentPage = linkPath === currentPath && !linkUrl.hash;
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
  if (footer.querySelector('.footer-links')) return;
  const pageIsEnglish = document.documentElement.lang === 'en';
  const links = document.createElement('nav');
  links.className = 'footer-links';
  links.setAttribute('aria-label', pageIsEnglish ? 'Footer navigation' : 'Navegação do rodapé');
  links.innerHTML = pageIsEnglish
    ? '<a href="/portifolio/en/index.html">Home</a><a href="/portifolio/en/index.html#projects">Work</a><a href="/portifolio/en/about.html">About</a><a href="/portifolio/en/sitemap.html">Sitemap</a>'
    : '<a href="/portifolio/index.html">Início</a><a href="/portifolio/index.html#projects">Projetos</a><a href="/portifolio/about.html">Sobre</a><a href="/portifolio/sitemap.html">Mapa do site</a>';
  footer.appendChild(links);
});

function getStoredTheme() {
  const stored = localStorage.getItem('theme');
  if (stored) return stored;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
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
applyTheme(getStoredTheme());

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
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
    document.body.classList.toggle('menu-open', open);
  };

  menuBtn.addEventListener('click', () => setMenu(!mobileNav.classList.contains('open')));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileNav.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && mobileNav.classList.contains('open')) setMenu(false);
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      setMenu(false);
    });
  });
}

// ---- Interactive project showcase ----
document.querySelectorAll('[data-projects-showcase]').forEach((showcase) => {
  const preview = showcase.querySelector('[data-project-preview]');
  const selectors = [...showcase.querySelectorAll('.project-select')];
  if (!preview || !selectors.length) return;

  const previewTag = preview.querySelector('[data-preview-tag]');
  const previewIndex = preview.querySelector('[data-preview-index]');
  const previewTitle = preview.querySelector('[data-preview-title]');
  const previewDescription = preview.querySelector('[data-preview-description]');
  const previewArtLabel = preview.querySelector('[data-preview-art-label]');
  const previewArtMeta = preview.querySelector('[data-preview-art-meta]');
  const pageIsEnglish = document.documentElement.lang === 'en';

  const activateProject = (selector) => {
    selectors.forEach((item) => item.classList.toggle('is-active', item === selector));

    [...preview.classList]
      .filter((className) => className.startsWith('project-preview--'))
      .forEach((className) => preview.classList.remove(className));

    preview.classList.add(`project-preview--${selector.dataset.project}`);
    preview.href = selector.href;
    preview.setAttribute('aria-label', `${pageIsEnglish ? 'Open case study' : 'Abrir case'}: ${selector.dataset.title}`);
    if (previewTag) previewTag.textContent = selector.dataset.tag;
    if (previewIndex) previewIndex.textContent = selector.dataset.index;
    if (previewTitle) previewTitle.textContent = selector.dataset.title;
    if (previewDescription) previewDescription.textContent = selector.dataset.description;
    if (previewArtLabel) previewArtLabel.textContent = selector.dataset.artLabel;
    if (previewArtMeta) previewArtMeta.textContent = selector.dataset.artMeta;
  };

  selectors.forEach((selector) => {
    selector.addEventListener('pointerenter', () => activateProject(selector));
    selector.addEventListener('focus', () => activateProject(selector));
  });
});

// ---- Multi-brand token simulator ----
const brandThemes = {
  lift: {
    name: 'Lift',
    primary: '#047857',
    secondary: '#3B82F6',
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
      textInput.classList.remove('is-invalid');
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

    textInput.addEventListener('focus', () => textInput.select());
    textInput.addEventListener('input', () => {
      const value = textInput.value.trim().toUpperCase();
      const isValid = /^#[0-9A-F]{6}$/.test(value);
      textInput.classList.toggle('is-invalid', !isValid);
      if (!isValid) return;
      colorInput.value = value;
      simulator.style.setProperty(`--sim-${token}`, value);
      setCustomState();
    });
    textInput.addEventListener('blur', () => {
      if (textInput.classList.contains('is-invalid')) setToken(token, colorInput.value);
    });
    textInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') textInput.blur();
    });
  });

  applyBrand('lift');
});

// ---- Case reading navigation ----
const caseArticle = document.querySelector('.case-body');
const caseSections = caseArticle ? [...caseArticle.querySelectorAll('.case-section')] : [];

if (caseArticle && caseSections.length >= 3) {
  const pageIsEnglish = document.documentElement.lang === 'en';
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
    link.textContent = heading.textContent;
    linksWrap.appendChild(link);
  });

  caseArticle.insertAdjacentElement('beforebegin', nav);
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
  { threshold: 0.1, rootMargin: '0px 0px -48px 0px' }
): null;

revealElements.forEach((el) => revealObserver ? revealObserver.observe(el) : el.classList.add('visible'));

// ---- Smooth scroll for anchor links ----
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight - 24;

      window.scrollTo({
        top: targetPosition,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });

      if (menuBtn && mobileNav) {
        menuBtn.classList.remove('active');
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('menu-open');
      }
    }
  });
});
