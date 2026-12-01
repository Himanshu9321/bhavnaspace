import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js-ready');
if (reducedMotion) document.documentElement.classList.add('reduce-motion');

// ─── Header ────────────────────────────────────────────────────────────────
const header = document.querySelector<HTMLElement>('[data-header]');
let lastY = 0;
let menuIsOpen = false;
let isMobile = window.matchMedia('(max-width: 1023px)').matches;

window.matchMedia('(max-width: 1023px)').addEventListener('change', (e) => {
  isMobile = e.matches;
  if (!isMobile && menuIsOpen) closeMenu();
});

function onScroll() {
  if (!header) return;
  const y = window.scrollY;
  if (y > 40) header.classList.add('is-solid');
  else header.classList.remove('is-solid');

  if (isMobile && !menuIsOpen && !reducedMotion) {
    if (y > lastY && y > 140) header.classList.add('is-hidden');
    else header.classList.remove('is-hidden');
  } else {
    header.classList.remove('is-hidden');
  }
  lastY = y;
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ─── Mobile menu ───────────────────────────────────────────────────────────
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const mobileMenu = document.querySelector<HTMLElement>('[data-mobile-menu]');
const mobileLinks = document.querySelectorAll<HTMLElement>('[data-mobile-link]');

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
  );
}

function trapFocus(e: KeyboardEvent) {
  if (!mobileMenu) return;
  const focusable = getFocusable(mobileMenu);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.key === 'Tab') {
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

function openMenu() {
  menuIsOpen = true;
  menuButton?.setAttribute('aria-expanded', 'true');
  menuButton?.setAttribute('aria-label', 'Close menu');
  mobileMenu?.removeAttribute('inert');
  mobileMenu?.setAttribute('aria-hidden', 'false');
  document.body.classList.add('menu-open');
  header?.classList.remove('is-hidden');

  if (!reducedMotion && mobileMenu) {
    gsap.fromTo(
      mobileMenu.querySelectorAll('.menu-link'),
      { y: 28, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power2.out', delay: 0.05 }
    );
  }

  setTimeout(() => mobileMenu?.querySelector<HTMLElement>('a, button')?.focus(), 60);
  document.addEventListener('keydown', onKeyDown);
}

function closeMenu() {
  menuIsOpen = false;
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open menu');
  mobileMenu?.setAttribute('inert', '');
  mobileMenu?.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('menu-open');
  menuButton?.focus();
  document.removeEventListener('keydown', onKeyDown);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    closeMenu();
    return;
  }
  trapFocus(e);
}

menuButton?.addEventListener('click', () => (menuIsOpen ? closeMenu() : openMenu()));
mobileLinks.forEach((link) => link.addEventListener('click', () => menuIsOpen && closeMenu()));
mobileMenu?.setAttribute('inert', '');

// ─── Hero entrance ─────────────────────────────────────────────────────────
function runHero() {
  const hero = document.querySelector('#hero');
  if (!hero || reducedMotion) return;

  const img = hero.querySelector<HTMLElement>('[data-hero-img]');
  const brand = hero.querySelector('[data-hero-brand]');
  const lines = hero.querySelectorAll('[data-hero-line]');
  const lead = hero.querySelector('[data-hero-lead]');
  const actions = hero.querySelector('[data-hero-actions]');
  const scroll = hero.querySelector('[data-hero-scroll]');

  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

  if (img) {
    tl.fromTo(img, { scale: 1.14, opacity: 0.7 }, { scale: 1.08, opacity: 1, duration: 1.35 }, 0);
  }
  if (brand) tl.fromTo(brand, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.25);
  lines.forEach((line, i) => {
    tl.fromTo(line, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75 }, 0.35 + i * 0.12);
  });
  if (lead) tl.fromTo(lead, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, 0.7);
  if (actions) tl.fromTo(actions, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0.85);
  if (scroll) {
    tl.fromTo(scroll, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.05);
    const line = scroll.querySelector('.hero-scroll-line');
    if (line) {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.2, ease: 'power2.inOut', repeat: -1, yoyo: true, delay: 1.2 }
      );
    }
  }

  // Desktop parallax
  if (window.matchMedia('(min-width: 768px)').matches) {
    const parallaxTarget = hero.querySelector('[data-hero-parallax]');
    if (parallaxTarget) {
      gsap.to(parallaxTarget, {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }
  }
}

runHero();

// ─── Scroll reveals ────────────────────────────────────────────────────────
if (!reducedMotion) {
  gsap.utils.toArray<HTMLElement>('.will-reveal, .reveal-up').forEach((el) => {
    const stagger = Number(getComputedStyle(el).getPropertyValue('--stagger')) || 0;
    gsap.fromTo(
      el,
      { y: 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        delay: Math.min(stagger * 0.08, 0.45),
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.mask-reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(12% 12% 12% 12%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.05,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.image-reveal img').forEach((img) => {
    gsap.fromTo(
      img,
      { scale: 1.08 },
      {
        scale: 1,
        duration: 1.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: img,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });

  const band = document.querySelector('[data-parallax-band] img');
  if (band && window.matchMedia('(min-width: 768px)').matches) {
    gsap.to(band, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: '.material-band',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
}
