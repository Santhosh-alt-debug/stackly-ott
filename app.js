/* ============================================================
   STACKLY OTT — App Logic v2
   ============================================================ */

// ─── State ────────────────────────────────────────────────────
let loginRole  = 'user';
let signupRole = 'user';
let selectedPlan = 'basic';
let currentPage = 'home';

// ─── SPLASH ───────────────────────────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('splash').classList.add('hidden');
  }, 2700);
});

// ─── LOGO RELOAD ──────────────────────────────────────────────
function reloadSite(e) {
  if (e) e.preventDefault();
  closeMenu();
  const splash = document.getElementById('splash');
  splash.classList.remove('hidden');
  // Re-trigger the progress bar animation by replacing the element
  const bar = splash.querySelector('.splash-progress');
  if (bar) {
    bar.style.animation = 'none';
    void bar.offsetWidth; // reflow
    bar.style.animation = '';
  }
  setTimeout(() => splash.classList.add('hidden'), 2700);
  navigateTo('home', false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setActiveNav('home');
  pushState('home');
}

// ─── PAGE ROUTING ─────────────────────────────────────────────
function showPage(name, e) {
  if (e) e.preventDefault();
  closeMenu();
  navigateTo(name, true);
}

function show404() {
  closeMenu();
  navigateTo('404', true);
}

function goHome() {
  navigateTo('home', true);
  setActiveNav('home');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateTo(name, push) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  const map = {
    home:            'page-home',
    '404':           'page-404',
    login:           'page-login',
    signup:          'page-signup',
    'user-dashboard':'page-user-dashboard',
    'admin-dashboard':'page-admin-dashboard',
  };

  const id = map[name] || 'page-404';
  const target = document.getElementById(id);
  if (target) target.classList.add('active');

  currentPage = name;

  const isAuth  = name === 'login' || name === 'signup';
  const isDash  = name === 'user-dashboard' || name === 'admin-dashboard';
  const is404   = name === '404';

  document.getElementById('header').style.display = isDash ? 'none' : '';
  document.getElementById('footer').style.display = (isAuth || isDash || is404) ? 'none' : '';

  if (push) pushState(name);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Trigger admin counters when admin dash opens
  if (name === 'admin-dashboard') {
    setTimeout(animateCounters, 300);
  }
}

// ─── SECTION SCROLL ───────────────────────────────────────────
function showSection(section, el) {
  if (event) event.preventDefault();
  closeMenu();

  if (currentPage !== 'home') navigateTo('home', false);

  setActiveNav(section);
  selectedSection = section;

  const sectionMap = {
    home:    'section-home',
    movies:  'section-movies',
    series:  'section-series',
    live:    'section-live',
    pricing: 'section-pricing',
  };

  const target = document.getElementById(sectionMap[section]);
  if (target) {
    const top = target.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  pushState('home', section);
}

function setActiveNav(section) {
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.getAttribute('data-section') === section || l.textContent.toLowerCase() === section);
  });
  // fallback: set first link active for 'home'
  if (section === 'home') {
    const links = document.querySelectorAll('.nav-link');
    if (links.length) {
      links.forEach(l => l.classList.remove('active'));
      links[0].classList.add('active');
    }
  }
}

// ─── BROWSER HISTORY ──────────────────────────────────────────
function pushState(page, section) {
  const state = { page, section: section || null };
  const url   = page === 'home' ? (section ? '#' + section : '#home') : '#' + page;
  history.pushState(state, '', url);
}

window.addEventListener('popstate', (e) => {
  if (e.state) {
    navigateTo(e.state.page, false);
    if (e.state.section && e.state.page === 'home') {
      setTimeout(() => {
        const el = document.getElementById('section-' + e.state.section);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  } else {
    navigateTo('home', false);
  }
});

// ─── INIT ON LOAD ─────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const hash  = window.location.hash.replace('#', '');
  const pages = ['404', 'login', 'signup', 'user-dashboard', 'admin-dashboard'];
  if (pages.includes(hash)) {
    navigateTo(hash, false);
  } else {
    navigateTo('home', false);
    pushState('home');
  }
  initScrollReveal();
  initFooterLinks();
});

// ─── MOBILE MENU ──────────────────────────────────────────────
function toggleMenu() {
  const nav = document.getElementById('nav');
  const ham = document.getElementById('hamburger');
  nav.classList.toggle('open');
  ham.classList.toggle('open');
}

function closeMenu() {
  document.getElementById('nav').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
}

document.addEventListener('click', (e) => {
  const nav = document.getElementById('nav');
  const ham = document.getElementById('hamburger');
  if (!nav.contains(e.target) && !ham.contains(e.target)) closeMenu();
});

// ─── HEADER SCROLL ────────────────────────────────────────────
window.addEventListener('scroll', () => {
  document.getElementById('header').classList.toggle('scrolled', window.scrollY > 60);
});

// ─── LOGIN ────────────────────────────────────────────────────
function setLoginRole(role) {
  loginRole = role;
  document.getElementById('login-user-tab').classList.toggle('active',  role === 'user');
  document.getElementById('login-admin-tab').classList.toggle('active', role === 'admin');
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value.trim();

  if (!email) { showAuthError('Please enter your email address.'); return; }
  if (!pass)  { showAuthError('Please enter your password.'); return; }
  if (!isValidEmail(email)) { showAuthError('Please enter a valid email address.'); return; }

  if (loginRole === 'admin') {
    navigateTo('admin-dashboard', true);
  } else {
    const name = capitalize(email.split('@')[0].replace(/[._]/g, ' '));
    document.getElementById('dash-username').textContent = name;
    document.getElementById('dash-name').textContent     = name;
    navigateTo('user-dashboard', true);
  }
}

// ─── SIGNUP ───────────────────────────────────────────────────
function setSignupRole(role) {
  signupRole = role;
  document.getElementById('signup-user-tab').classList.toggle('active',  role === 'user');
  document.getElementById('signup-admin-tab').classList.toggle('active', role === 'admin');
}

function selectPlan(plan) {
  selectedPlan = plan;
  ['basic', 'standard', 'premium'].forEach(p => {
    document.getElementById('pick-' + p).classList.toggle('active', p === plan);
  });
}

function doSignup() {
  const name  = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const pass  = document.getElementById('signup-pass').value.trim();

  if (!name)  { showAuthError('Please enter your full name.'); return; }
  if (!email) { showAuthError('Please enter your email address.'); return; }
  if (!isValidEmail(email)) { showAuthError('Please enter a valid email address.'); return; }
  if (!pass)  { showAuthError('Please create a password.'); return; }
  if (pass.length < 6) { showAuthError('Password must be at least 6 characters.'); return; }

  if (signupRole === 'admin') {
    navigateTo('admin-dashboard', true);
  } else {
    document.getElementById('dash-username').textContent = name.split(' ')[0];
    document.getElementById('dash-name').textContent     = name.split(' ')[0];
    navigateTo('user-dashboard', true);
  }
}

// ─── LOGOUT ───────────────────────────────────────────────────
function doLogout() {
  document.getElementById('login-email').value = '';
  document.getElementById('login-pass').value  = '';
  navigateTo('home', true);
  setActiveNav('home');
}

// ─── HELPERS ──────────────────────────────────────────────────
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function capitalize(str) {
  return str.replace(/\b\w/g, c => c.toUpperCase());
}

function showAuthError(msg) {
  alert(msg); // simple — could be replaced with a toast
}

// ─── COUNTER ANIMATION (admin stats) ──────────────────────────
function animateCounters() {
  document.querySelectorAll('.counter').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1200;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current).toLocaleString('en-IN');
      if (current >= target) clearInterval(timer);
    }, 16);
  });
}

// ─── SCROLL REVEAL ────────────────────────────────────────────
function initScrollReveal() {
  const cards = document.querySelectorAll(
    '.card, .live-card, .pricing-card, .why-card, .testi-card, ' +
    '.originals-banner, .faq-item, .user-stat-card, .admin-stat-card'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.animationDelay = (i % 6) * 0.06 + 's';
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  cards.forEach(el => {
    el.classList.add('scroll-hidden');
    observer.observe(el);
  });
}

// ─── FOOTER LINKS → 404 ───────────────────────────────────────
function initFooterLinks() {
  document.querySelectorAll('#footer a:not(.logo):not(.footer-logo)').forEach(a => {
    a.addEventListener('click', (e) => { e.preventDefault(); show404(); });
  });
}

// ─── GENRE PILL TOGGLE ────────────────────────────────────────
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('genre-pill')) {
    document.querySelectorAll('.genre-pill').forEach(p => p.classList.remove('active'));
    e.target.classList.add('active');
    if (!e.target.textContent.includes('All')) show404();
  }
});