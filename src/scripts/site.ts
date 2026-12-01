import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── Header Scroll Behavior ────────────────────────────────────────────────
const header = document.querySelector<HTMLElement>('[data-header]');
const SHRINK_AT = 50;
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

  if (y > SHRINK_AT) {
    header.classList.add('is-shrunk');
  } else {
    header.classList.remove('is-shrunk');
  }

  if (isMobile && !menuIsOpen && !reducedMotion) {
    if (y > lastY && y > 120) {
      header.classList.add('is-hidden');
    } else {
      header.classList.remove('is-hidden');
    }
  }

  lastY = y;
}

window.addEventListener('scroll', onScroll, { passive: true });

// ─── Mobile Menu Drawer Management ─────────────────────────────────────────
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const mobileMenu = document.querySelector<HTMLElement>('[data-mobile-menu]');
const mobileLinks = document.querySelectorAll<HTMLElement>('[data-mobile-link]');

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.closest('[inert]'));
}

function trapFocus(e: KeyboardEvent) {
  if (!mobileMenu) return;
  const focusable = getFocusable(mobileMenu);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (e.key === 'Tab') {
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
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

  const firstLink = mobileMenu?.querySelector<HTMLElement>('a, button');
  setTimeout(() => firstLink?.focus(), 60);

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

menuButton?.addEventListener('click', () => {
  if (menuIsOpen) {
    closeMenu();
  } else {
    openMenu();
  }
});

mobileLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (menuIsOpen) closeMenu();
  });
});

// Ensure menu starts inert
mobileMenu?.setAttribute('inert', '');

// ─── GSAP Scroll Animations (transform + opacity only) ─────────────────────
if (!reducedMotion) {
  gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((elem) => {
    const stagger = Number(elem.style.getPropertyValue('--stagger') || 0);
    gsap.fromTo(
      elem,
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        delay: Math.min(stagger * 0.08, 0.4),
        ease: 'power2.out',
        scrollTrigger: {
          trigger: elem,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.stagger-child').forEach((elem) => {
    if (elem.classList.contains('reveal-up')) return;
    const stagger = Number(elem.style.getPropertyValue('--stagger') || 0);
    gsap.fromTo(
      elem,
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        delay: Math.min(stagger * 0.1, 0.5),
        ease: 'power2.out',
        scrollTrigger: {
          trigger: elem,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.image-reveal').forEach((elem) => {
    const img = elem.querySelector('img');
    if (img) {
      gsap.fromTo(
        img,
        { scale: 1.05, opacity: 0.92 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: elem,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }
  });

  // Subtle hero parallax — desktop only
  const heroParallax = document.querySelector<HTMLElement>('[data-hero-parallax]');
  const canParallax = window.matchMedia('(min-width: 768px)').matches;
  if (heroParallax && canParallax) {
    gsap.to(heroParallax.querySelector('.hero-img'), {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
}
