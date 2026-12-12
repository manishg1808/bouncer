/**
 * AEGIS NOIR — Lenis Smooth Scroll & GSAP ScrollTrigger Choreography
 */

export function initScrollAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
    return () => {};
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  document.documentElement.classList.add('js-ready');

  // 1. Initialize Lenis Smooth Scrolling (synchronized with GSAP ScrollTrigger)
  let lenis = null;
  if (!prefersReducedMotion && typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Expose Lenis instance for smooth anchor navigation
  window.__aegisLenis = lenis;

  if (prefersReducedMotion) {
    return () => {};
  }

  const ctx = gsap.context(() => {
    // 2. Staggered Reveal-Up Elements (never stuck invisible)
    gsap.utils.toArray('.reveal-up').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0.15, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            once: true,
          },
        }
      );
    });

    // 3. Editorial Heading Reveals
    gsap.utils.toArray('.reveal-heading').forEach((heading) => {
      gsap.fromTo(
        heading,
        { opacity: 0.15, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: heading,
            start: 'top 95%',
            once: true,
          },
        }
      );
    });

    // 4. Brand Intro Image Curtain & Parallax
    const introCurtain = document.querySelector('.image-curtain');
    if (introCurtain) {
      gsap.to(introCurtain, {
        scaleY: 0,
        duration: 1.15,
        ease: 'power4.inOut',
        scrollTrigger: {
          trigger: '.intro-image-frame',
          start: 'top 80%',
          once: true,
        },
      });
    }

    const introImg = document.querySelector('.intro-img');
    if (introImg) {
      gsap.to(introImg, {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.intro-image-frame',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // 5. Animated Metrics Counters (24/7, 100%, 360°)
    document.querySelectorAll('.counter').forEach((counter) => {
      const target = parseInt(counter.getAttribute('data-target') || '0', 10);
      const state = { val: 0 };
      gsap.to(state, {
        val: target,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: counter,
          start: 'top 88%',
          once: true,
        },
        onUpdate: () => {
          counter.textContent = Math.round(state.val).toString();
        },
      });
    });

    // 5b. Section 03: Sticky Stacking Service Cards (1 -> 6 overlap depth)
    const serviceCards = gsap.utils.toArray('.service-showcase');
    serviceCards.forEach((card, idx) => {
      if (idx === serviceCards.length - 1) return;
      const nextCard = serviceCards[idx + 1];
      gsap.to(card, {
        scale: 0.95,
        filter: 'brightness(0.6)',
        ease: 'none',
        scrollTrigger: {
          trigger: nextCard,
          start: 'top 80%',
          end: 'top 20%',
          scrub: true,
        },
      });
    });

    // 6. Section 04: Signature Cinematic Pinned Scroll Experience
    const sigSection = document.querySelector('#signature-experience');
    const sigStage = document.querySelector('.signature-pin-stage');
    if (sigSection && sigStage) {
      const sigTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#signature-experience',
          start: 'top top',
          end: '+=180%',
          pin: sigStage,
          pinSpacing: true,
          scrub: 1.1,
          anticipatePin: 1,
        },
      });

      sigTl
        // Gradually move camera closer & brighten dramatic lighting
        .to(
          '.signature-subject-img',
          {
            scale: 1.24,
            filter: 'brightness(0.98) contrast(1.12)',
            duration: 1,
            ease: 'none',
          },
          0
        )
        .to(
          '.signature-light-sweep',
          {
            opacity: 0.95,
            duration: 0.7,
            ease: 'none',
          },
          0.1
        )
        .to(
          '.depth-grid',
          {
            scale: 1.25,
            opacity: 0.65,
            duration: 1,
            ease: 'none',
          },
          0
        )
        // Parallax editorial words around the character
        .to('.sig-word-1', { xPercent: 12, opacity: 0.85, duration: 1 }, 0)
        .to('.sig-word-2', { xPercent: -14, opacity: 0.95, duration: 1 }, 0)
        .to('.sig-word-3', { xPercent: 10, opacity: 0.85, duration: 1 }, 0)
        .to('.sig-word-4', { xPercent: -10, opacity: 0.95, duration: 1 }, 0)
        // Progress bar & narrative phases
        .to('.sig-progress-fill', { scaleX: 1, duration: 1, ease: 'none' }, 0)
        .to('.sig-phase-1', { opacity: 0.25, y: -12, duration: 0.45 }, 0.45)
        .to('.sig-phase-2', { opacity: 1, y: 0, duration: 0.45 }, 0.5);
    }
  });

  // Refresh ScrollTrigger after all lazy images & fonts settle
  const onLoadRefresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', onLoadRefresh);

  // Cleanup on teardown
  return () => {
    window.removeEventListener('load', onLoadRefresh);
    ctx.revert();
    if (lenis) {
      lenis.destroy();
    }
  };
}
