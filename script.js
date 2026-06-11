/* ===================================================
   CHIMEX STORE — script.js
   =================================================== */

// ─── NAVBAR: scroll state + hamburger ──────────────
const navbar     = document.getElementById('navbar');
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');
const navAnchors = document.querySelectorAll('.nav-link');

// Scroll shadow
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
  highlightActiveSection();
});

// Hamburger toggle
hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

// Close menu on link click (mobile)
navAnchors.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  });
});

// Close menu on outside tap
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
  }
});

// Active nav highlight on scroll
function highlightActiveSection() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY  = window.scrollY + 100;

  sections.forEach(section => {
    const top    = section.offsetTop;
    const height = section.offsetHeight;
    const id     = section.getAttribute('id');
    const link   = document.querySelector(`.nav-link[href="#${id}"]`);

    if (link) {
      link.classList.toggle('active', scrollY >= top && scrollY < top + height);
    }
  });
}

// ─── CAROUSEL ──────────────────────────────────────
const track    = document.getElementById('carouselTrack');
const prevBtn  = document.getElementById('prevBtn');
const nextBtn  = document.getElementById('nextBtn');
const dotsWrap = document.getElementById('carouselDots');
const viewport = document.getElementById('carouselViewport');

let currentIndex  = 0;
let autoPlayTimer = null;

const cards = track.querySelectorAll('.jersey-card');
const cardW = () => cards[0].offsetWidth + 20; // card + gap
const visibleCount = () => Math.max(1, Math.floor(viewport.offsetWidth / cardW()));
const maxIndex = () => Math.max(0, cards.length - visibleCount());

// Build dots
function buildDots() {
  dotsWrap.innerHTML = '';
  const total = maxIndex() + 1;
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === currentIndex ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }
}

function updateDots() {
  dotsWrap.querySelectorAll('.carousel-dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentIndex);
  });
}

function goTo(index) {
  currentIndex = Math.max(0, Math.min(index, maxIndex()));
  track.style.transform = `translateX(-${currentIndex * cardW()}px)`;
  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex >= maxIndex();
  updateDots();
}

prevBtn.addEventListener('click', () => { goTo(currentIndex - 1); resetAutoPlay(); });
nextBtn.addEventListener('click', () => { goTo(currentIndex + 1); resetAutoPlay(); });

function startAutoPlay() {
  autoPlayTimer = setInterval(() => {
    if (currentIndex >= maxIndex()) {
      goTo(0);
    } else {
      goTo(currentIndex + 1);
    }
  }, 3800);
}

function resetAutoPlay() {
  clearInterval(autoPlayTimer);
  startAutoPlay();
}

// Touch / swipe support
let touchStartX = 0;
let touchEndX   = 0;

track.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });

track.addEventListener('touchend', (e) => {
  touchEndX = e.changedTouches[0].clientX;
  const diff = touchStartX - touchEndX;
  if (Math.abs(diff) > 40) {
    if (diff > 0) goTo(currentIndex + 1);
    else          goTo(currentIndex - 1);
    resetAutoPlay();
  }
});

// Keyboard arrow support
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') { goTo(currentIndex + 1); resetAutoPlay(); }
  if (e.key === 'ArrowLeft')  { goTo(currentIndex - 1); resetAutoPlay(); }
});

// Init carousel
function initCarousel() {
  buildDots();
  goTo(0);
  startAutoPlay();
}

// Recompute on resize
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    buildDots();
    goTo(Math.min(currentIndex, maxIndex()));
  }, 180);
});

// ─── SCROLL REVEAL ─────────────────────────────────
const reveals = document.querySelectorAll(
  '.jersey-card, .cat-card, .why-card, .contact-card, .about-text, .about-visual, .section-header'
);

reveals.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

reveals.forEach(el => revealObserver.observe(el));

// ─── SMOOTH SCROLL for anchor links ────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ─── INIT ──────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  initCarousel();
  highlightActiveSection();

  // Animate hero elements in on load
  document.querySelectorAll('.hero-eyebrow, .hero-title, .hero-sub, .hero-cta').forEach((el, i) => {
    el.style.animationDelay = `${i * 0.15}s`;
  });
});
