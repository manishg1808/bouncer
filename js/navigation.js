/**
 * AEGIS NOIR — Navigation, Scroll State & Mobile Fullscreen Menu
 */

export function initNavigation() {
  const navbar = document.getElementById('navbar');
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const allAnchorLinks = document.querySelectorAll('a[href^="#"]');

  let isMenuOpen = false;

  // 1. Navbar scroll state
  const handleScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 40) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile menu open/close with GSAP stagger
  const setMenuState = (open) => {
    isMenuOpen = open;
    if (!toggleBtn || !mobileMenu) return;

    toggleBtn.classList.toggle('is-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));

    if (open) {
      document.body.style.overflow = 'hidden';
      if (window.__aegisLenis) window.__aegisLenis.stop();
      if (typeof window.gsap !== 'undefined') {
        window.gsap.to(mobileLinks, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          delay: 0.12,
        });
      } else {
        mobileLinks.forEach((link) => {
          link.style.opacity = '1';
          link.style.transform = 'none';
        });
      }
    } else {
      document.body.style.overflow = '';
      if (window.__aegisLenis) window.__aegisLenis.start();
      if (typeof window.gsap !== 'undefined') {
        window.gsap.set(mobileLinks, { opacity: 0, y: 20 });
      }
    }
  };

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => setMenuState(!isMenuOpen));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMenuOpen) {
      setMenuState(false);
    }
  });

  // 3. Smooth anchor scrolling (Lenis-aware)
  allAnchorLinks.forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      if (isMenuOpen) {
        setMenuState(false);
      }

      if (window.__aegisLenis) {
        window.__aegisLenis.scrollTo(targetEl, { offset: -64 });
      } else {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // 4. Active nav link highlighting
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-links .nav-link');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  return () => {
    window.removeEventListener('scroll', handleScroll);
  };
}
