import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js-ready');
if (reducedMotion) document.documentElement.classList.add('reduce-motion');

const mm = gsap.matchMedia();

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

// ─── Page animations (scoped + cleaned up) ─────────────────────────────────
const ctx = gsap.context(() => {
  if (reducedMotion) {
    prepareReducedMotionFinalStates();
    return;
  }

  runHero();
  runSpaceReveal();
  runScrollReveals();
  runParallaxBands();
});

function prepareReducedMotionFinalStates() {
  const reveal = document.querySelector<HTMLElement>('[data-space-reveal]');
  if (!reveal) return;
  reveal.classList.add('is-photo-phase');
  const paths = reveal.querySelectorAll<SVGPathElement>('[data-plan-path]');
  paths.forEach((path) => {
    path.style.strokeDasharray = 'none';
    path.style.strokeDashoffset = '0';
  });
}

// ─── Hero entrance ─────────────────────────────────────────────────────────
function runHero() {
  const hero = document.querySelector('#hero');
  if (!hero) return;

  const mask = hero.querySelector<HTMLElement>('[data-hero-mask]');
  const img = hero.querySelector<HTMLElement>('[data-hero-img]');
  const brand = hero.querySelector('[data-hero-brand]');
  const lines = hero.querySelectorAll('.hero-line-inner');
  const lead = hero.querySelector('[data-hero-lead]');
  const actions = hero.querySelector('[data-hero-actions]');
  const scroll = hero.querySelector('[data-hero-scroll]');

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (mask) {
    tl.fromTo(
      mask,
      { clipPath: 'inset(12% 14% 12% 14%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.55, ease: 'power3.inOut' },
      0
    );
  }

  if (img) {
    tl.fromTo(
      img,
      { scale: 1.18 },
      { scale: 1.06, duration: 1.7, ease: 'power2.out' },
      0
    );
  }

  if (brand) tl.fromTo(brand, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75 }, 0.35);

  lines.forEach((line, i) => {
    tl.fromTo(line, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power3.out' }, 0.45 + i * 0.12);
  });

  if (lead) tl.fromTo(lead, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.85);
  if (actions) tl.fromTo(actions, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, 1);

  if (scroll) {
    tl.fromTo(scroll, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.2);
    const line = scroll.querySelector('.hero-scroll-line');
    if (line) {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.25, ease: 'power2.inOut', repeat: -1, yoyo: true, delay: 1.35 }
      );
    }
  }

  mm.add('(min-width: 768px)', () => {
    const parallaxTarget = hero.querySelector('[data-hero-parallax]');
    if (!parallaxTarget) return;
    gsap.to(parallaxTarget, {
      yPercent: 16,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  });
}

// ─── Signature: The Space Comes to Life ────────────────────────────────────
function runSpaceReveal() {
  const section = document.querySelector<HTMLElement>('[data-space-reveal]');
  if (!section) return;

  const sticky = section.querySelector<HTMLElement>('[data-space-sticky]');
  const plan = section.querySelector<HTMLElement>('[data-space-plan]');
  const planCaption = section.querySelector<HTMLElement>('[data-space-plan-caption]');
  const photo = section.querySelector<HTMLElement>('[data-space-photo]');
  const photoImg = section.querySelector<HTMLElement>('[data-space-photo-img]');
  const veil = section.querySelector<HTMLElement>('.space-photo-veil');
  const labels = section.querySelectorAll<HTMLElement>('[data-space-label]');
  const copy = section.querySelector<HTMLElement>('[data-space-copy]');
  const paths = Array.from(section.querySelectorAll<SVGGeometryElement>('[data-plan-path]'));

  paths.forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });
  });

  gsap.set(photo, { clipPath: 'inset(50% 50% 50% 50%)' });
  gsap.set(photoImg, { scale: 1.14 });
  gsap.set(veil, { opacity: 0 });
  gsap.set(labels, { opacity: 0, y: 10 });
  gsap.set(copy, { opacity: 0, y: 28 });
  if (planCaption) gsap.set(planCaption, { opacity: 0.85 });

  const isDesktop = window.matchMedia('(min-width: 768px)').matches;
  // Mobile: longer plan hold so architectural lines stay readable before photo
  const drawDur = isDesktop ? 1.2 : 1.45;
  const photoAt = isDesktop ? 1.15 : 1.85;
  const copyAt = isDesktop ? 1.85 : 2.35;

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: isDesktop ? '+=220%' : '+=170%',
      scrub: 0.65,
      pin: sticky,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const photoThreshold = isDesktop ? 0.42 : 0.48;
        const planDoneThreshold = isDesktop ? 0.58 : 0.62;
        section.classList.toggle('is-photo-phase', self.progress > photoThreshold);
        section.classList.toggle('is-plan-done', self.progress > planDoneThreshold);
      },
    },
  });

  // 1. Draw architectural lines
  tl.to(paths, {
    strokeDashoffset: 0,
    duration: drawDur,
    stagger: isDesktop ? 0.05 : 0.07,
    ease: 'power1.inOut',
  });

  // Brief hold on the completed plan (stronger on mobile)
  tl.to({}, { duration: isDesktop ? 0.15 : 0.45 });

  // 2. Fade plan out as photo takes over (photo sits above plan in z-order)
  if (planCaption) tl.to(planCaption, { opacity: 0, duration: 0.25 }, photoAt - 0.05);
  tl.to(plan, { opacity: 0, duration: 0.35, ease: 'power1.in' }, photoAt);

  // 3. Clip-path photograph reveal — covers the lines cleanly
  tl.to(
    photo,
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.1,
      ease: 'power2.inOut',
    },
    photoAt
  );

  tl.to(photoImg, { scale: 1.04, duration: 1.4, ease: 'power1.out' }, photoAt);
  tl.to(veil, { opacity: 1, duration: 0.6 }, photoAt + 0.2);

  // 4. Material labels (desktop)
  if (labels.length && isDesktop) {
    tl.to(
      labels,
      { opacity: 0.95, y: 0, duration: 0.45, stagger: 0.08, ease: 'power2.out' },
      photoAt + 0.6
    );
  }

  // 5. Editorial copy + project link
  tl.to(copy, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, copyAt);

  // 6. Gentle depth settle
  tl.to(photoImg, { scale: 1.02, duration: 0.8, ease: 'none' }, copyAt + 0.35);
}

// ─── Scroll reveals ────────────────────────────────────────────────────────
function runScrollReveals() {
  gsap.utils.toArray<HTMLElement>('.will-reveal, .reveal-up').forEach((el) => {
    // Skip elements inside the pinned space-reveal (handled by its timeline)
    if (el.closest('[data-space-reveal]')) return;

    const stagger = Number(getComputedStyle(el).getPropertyValue('--stagger')) || 0;
    gsap.fromTo(
      el,
      { y: 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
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
    if (el.closest('[data-space-reveal]') || el.closest('#hero')) return;

    gsap.fromTo(
      el,
      { clipPath: 'inset(10% 10% 10% 10%)' },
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
    if (img.closest('[data-space-reveal]') || img.closest('#hero') || img.closest('.final-cta')) return;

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
}

// ─── Soft parallax (desktop only) ──────────────────────────────────────────
function runParallaxBands() {
  mm.add('(min-width: 768px)', () => {
    const ctaImg = document.querySelector<HTMLElement>('[data-cta-parallax]');
    if (ctaImg) {
      gsap.to(ctaImg, {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.final-cta',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    gsap.utils.toArray<HTMLElement>('[data-material-media] img').forEach((img) => {
      gsap.to(img, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: img.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });
  });
}

window.addEventListener('load', () => ScrollTrigger.refresh());

// Expose cleanup for HMR / future SPA use
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    ctx.revert();
    mm.revert();
  });
}
