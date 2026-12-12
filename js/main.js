/**
 * AEGIS NOIR — Application Entry Point
 */

import { initHeroThreeScene } from './three-scene.js';
import { initHeroAnimations } from './hero.js';
import { initScrollAnimations } from './scroll-animations.js';
import { initNavigation } from './navigation.js';
import { initInteractions } from './interactions.js';
import { initContactForm } from './contact.js';

document.addEventListener('DOMContentLoaded', () => {
  // Set current year in footer
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Initialize subsystems
  const cleanupThree = initHeroThreeScene();
  initHeroAnimations();
  const cleanupScroll = initScrollAnimations();
  const cleanupNav = initNavigation();
  initInteractions();
  initContactForm();

  // Clean up timelines, WebGL context, and listeners on unload
  window.addEventListener('beforeunload', () => {
    if (typeof cleanupThree === 'function') cleanupThree();
    if (typeof cleanupScroll === 'function') cleanupScroll();
    if (typeof cleanupNav === 'function') cleanupNav();
  });
});
