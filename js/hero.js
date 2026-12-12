/**
 * MARUTI BOUNCER SERVICES — Hero Entrance, Kinetic Text Animation & Preloader
 */

function splitHeadlineChars(container) {
  const chars = [];
  const text = container.textContent || '';
  const words = text.trim().split(/\s+/);
  container.textContent = '';

  words.forEach((word, wIdx) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'word-wrap';

    for (const ch of word) {
      const mask = document.createElement('span');
      mask.className = 'char-mask';
      const inner = document.createElement('span');
      inner.className = 'char-inner';
      inner.textContent = ch;
      mask.appendChild(inner);
      wordSpan.appendChild(mask);
      chars.push(inner);
    }

    container.appendChild(wordSpan);
    if (wIdx < words.length - 1) {
      container.appendChild(document.createTextNode(' '));
    }
  });

  return chars;
}

export function initHeroAnimations() {
  const preloader = document.getElementById('preloader');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const dismissPreloader = () => {
    document.body.classList.remove('is-loading');
    if (preloader) {
      preloader.classList.add('is-done');
    }
  };

  if (prefersReducedMotion || typeof window.gsap === 'undefined') {
    dismissPreloader();
    return;
  }

  const gsap = window.gsap;

  // Split hero headline lines into animated characters
  const allChars = [];
  document.querySelectorAll('.hero-headline .line-inner').forEach((line) => {
    allChars.push(...splitHeadlineChars(line));
  });

  gsap.set(allChars, { yPercent: 120, opacity: 0, rotateX: -35 });
  gsap.set('.hero-reveal', { y: 24, opacity: 0 });
  gsap.set('.scroll-indicator', { opacity: 0, y: 12 });
  gsap.set('.hero-reviews-pill', { opacity: 0, x: 40 });

  // Dismiss preloader first so the character reveal is clearly visible
  setTimeout(dismissPreloader, 350);

  const tl = gsap.timeline({
    delay: 0.6,
  });

  tl.to(allChars, {
    yPercent: 0,
    opacity: 1,
    rotateX: 0,
    duration: 0.9,
    stagger: 0.025,
    ease: 'power4.out',
    clearProps: 'transform,opacity',
  })
    .to(
      '.hero-reveal',
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      },
      '-=0.5'
    )
    .to(
      '.scroll-indicator',
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        ease: 'power2.out',
      },
      '-=0.45'
    )
    .to(
      '.hero-reviews-pill',
      {
        opacity: 1,
        x: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform',
      },
      '-=0.5'
    );

  // Periodic subtle kinetic wave across the hero headline characters
  if (allChars.length) {
    gsap.to(allChars, {
      y: -6,
      duration: 0.35,
      stagger: { each: 0.03, yoyo: true, repeat: 1 },
      ease: 'sine.inOut',
      repeat: -1,
      repeatDelay: 4.5,
      delay: 2.2,
    });
  }
}
