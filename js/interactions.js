/**
 * AEGIS NOIR — 3D Tilt, Industry Panels & Service Pre-selection
 */

export function initInteractions() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  // 1. 3D Tilt Interaction on Service Showcases
  if (isFinePointer && !prefersReducedMotion) {
    const tiltCards = document.querySelectorAll('[data-tilt]');
    tiltCards.forEach((card) => {
      const media = card.querySelector('.service-img-wrap');
      if (!media) return;

      card.addEventListener('mousemove', (e) => {
        const rect = media.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        media.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
        media.style.transition = 'transform 0.15s ease-out';
      });

      card.addEventListener('mouseleave', () => {
        media.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
        media.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
      });
    });
  }

  // 3. Industries Expanding Panels (Click & Keyboard Accessible)
  const panels = document.querySelectorAll('.industry-panel');
  panels.forEach((panel) => {
    panel.addEventListener('click', () => {
      panels.forEach((p) => p.classList.remove('is-active'));
      panel.classList.add('is-active');
    });
  });

  // 4. Service Pre-selection into Contact Form
  const serviceLinks = document.querySelectorAll('[data-service]');
  const serviceSelect = document.getElementById('service');

  if (serviceSelect) {
    serviceLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const selected = link.getAttribute('data-service');
        if (selected) {
          serviceSelect.value = selected;
        }
      });
    });
  }

  // 5. Left-Side Scroll-to-Top Button
  const scrollTopBtn = document.getElementById('scroll-to-top');
  if (scrollTopBtn) {
    const toggleScrollBtn = () => {
      if (window.scrollY > 320) {
        scrollTopBtn.classList.remove('is-hidden');
      } else {
        scrollTopBtn.classList.add('is-hidden');
      }
    };
    window.addEventListener('scroll', toggleScrollBtn, { passive: true });
    toggleScrollBtn();

    scrollTopBtn.addEventListener('click', () => {
      if (window.__aegisLenis) {
        window.__aegisLenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // 6. Left-Side Dark / Light Mood Toggle
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    const root = document.documentElement;
    const applyTheme = (theme) => {
      if (theme === 'light') {
        root.setAttribute('data-theme', 'light');
        themeToggleBtn.setAttribute('aria-pressed', 'true');
      } else {
        root.removeAttribute('data-theme');
        themeToggleBtn.setAttribute('aria-pressed', 'false');
      }
    };

    const savedTheme = localStorage.getItem('maruti-theme') || 'dark';
    applyTheme(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme);
      localStorage.setItem('maruti-theme', nextTheme);
    });
  }
}
