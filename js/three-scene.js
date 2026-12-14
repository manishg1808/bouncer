/**
 * AEGIS NOIR — Three.js Cinematic 3D Hero Scene
 * ---------------------------------------------------------------------------
 * Configured with full GLTFLoader + RoomEnvironment + PCFSoftShadowMap
 * infrastructure. Currently renders an identified architectural 3D guardian
 * monolith fallback because no .glb model file is present in assets/models/.
 *
 * To activate a real 3D bodyguard model:
 *   1. Place your optimized .glb file in ./assets/models/ (e.g. guardian.glb)
 *   2. Set SCENE_CONFIG.modelUrl = './assets/models/guardian.glb'
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const SCENE_CONFIG = {
  // Set to './assets/models/your-bodyguard.glb' when a GLB asset is supplied
  modelUrl: null,
  mobileBreakpoint: 768,
};

export function initHeroThreeScene() {
  const heroSection = document.getElementById('hero');
  const container = document.getElementById('hero-canvas-container');
  const statusLabel = document.querySelector('#three-status-badge .status-label');

  if (!heroSection || !container) return null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < SCENE_CONFIG.mobileBreakpoint;

  // Use optimized imagery fallback on mobile or reduced-motion devices
  if (prefersReducedMotion || isMobile) {
    heroSection.classList.add('use-fallback');
    return null;
  }

  // Verify WebGL support cleanly
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    heroSection.classList.add('use-fallback');
    return null;
  }

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Scene & Fog
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08090b);
  scene.fog = new THREE.FogExp2(0x08090b, 0.085);

  // Camera
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
  const baseCamPos = { x: 0, y: 1.45, z: 6.4 };
  camera.position.set(baseCamPos.x, baseCamPos.y, baseCamPos.z);

  // Environment Lighting for realistic metallic & obsidian reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  scene.environmentIntensity = 0.55;

  // Cinematic 3-Point Lighting
  const ambientLight = new THREE.AmbientLight(0x14171f, 0.8);
  scene.add(ambientLight);

  const keySpot = new THREE.SpotLight(0xffe1b0, 42, 22, Math.PI / 5, 0.55, 1.4);
  keySpot.position.set(4.5, 5.8, 4.2);
  keySpot.castShadow = true;
  keySpot.shadow.mapSize.set(1024, 1024);
  keySpot.shadow.bias = -0.0004;
  scene.add(keySpot);

  const rimLight = new THREE.DirectionalLight(0x4d6b94, 2.2);
  rimLight.position.set(-4.5, 3.2, -3.5);
  scene.add(rimLight);

  const goldUnderLight = new THREE.PointLight(0xc5a46d, 5.5, 9);
  goldUnderLight.position.set(1.6, 0.35, 1.4);
  scene.add(goldUnderLight);

  // Architectural Reflective Floor
  const floorGeo = new THREE.PlaneGeometry(36, 36);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x090a0d,
    roughness: 0.28,
    metalness: 0.72,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.45;
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle Architectural Pillars in Background Depth
  const pillarGeo = new THREE.BoxGeometry(0.45, 9, 0.45);
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x0e1015,
    roughness: 0.6,
    metalness: 0.3,
  });
  const pillarPositions = [
    [-3.8, 3.8, -4.5],
    [4.8, 3.8, -5.2],
    [0.2, 3.8, -6.8],
  ];
  pillarPositions.forEach(([px, py, pz]) => {
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(px, py, pz);
    pillar.receiveShadow = true;
    scene.add(pillar);
  });

  // Subject Group (Ready for future GLB drop-in via SCENE_CONFIG.modelUrl)
  const subjectGroup = new THREE.Group();
  subjectGroup.position.set(1.65, -0.45, 0);
  scene.add(subjectGroup);

  const heroHumanImg = document.querySelector('.hero-human-img');

  if (SCENE_CONFIG.modelUrl) {
    const loader = new GLTFLoader();
    loader.load(
      SCENE_CONFIG.modelUrl,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const targetHeight = 3.1;
        const scale = targetHeight / (size.y || 1);
        model.scale.setScalar(scale);

        box.setFromObject(model);
        const center = new THREE.Vector3();
        box.getCenter(center);
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= box.min.y;

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        subjectGroup.add(model);
        if (heroHumanImg) {
          heroHumanImg.closest('.hero-human-stage').style.display = 'none';
        }
        if (statusLabel) {
          statusLabel.textContent = '3D GUARDIAN MODEL // GLB ACTIVE';
        }
      },
      undefined,
      () => {
        if (statusLabel) {
          statusLabel.textContent = 'EXECUTIVE PROTECTION // LIVE';
        }
      }
    );
  } else {
    if (statusLabel) {
      statusLabel.textContent = 'EXECUTIVE PROTECTION // LIVE';
    }
  }

  // Pure dark architectural stage (no dot/particle animations)

  // Mouse & Scroll Interaction State
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scrollProgress = 0;

  const onMouseMove = (e) => {
    mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('mousemove', onMouseMove, { passive: true });

  const onScroll = () => {
    const heroH = heroSection.offsetHeight || window.innerHeight;
    scrollProgress = Math.min(Math.max(window.scrollY / heroH, 0), 1);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  const onResize = () => {
    if (!container) return;
    if (window.innerWidth < SCENE_CONFIG.mobileBreakpoint) {
      heroSection.classList.add('use-fallback');
      return;
    }
    heroSection.classList.remove('use-fallback');
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  // Animation Loop (auto-pauses when #hero is scrolled off-screen for silky-smooth scrolling)
  const clock = new THREE.Clock();
  let rafId = null;
  let isHeroVisible = true;

  const heroObserver = new IntersectionObserver(
    (entries) => {
      isHeroVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  );
  heroObserver.observe(heroSection);

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (!isHeroVisible) return;

    const elapsed = clock.getElapsedTime();

    // Smooth mouse damping
    mouse.x += (mouse.targetX - mouse.x) * 0.045;
    mouse.y += (mouse.targetY - mouse.y) * 0.045;

    // Camera subtle parallax + scroll-linked push-in
    camera.position.x = baseCamPos.x + mouse.x * 0.42;
    camera.position.y = baseCamPos.y - mouse.y * 0.22 + scrollProgress * 0.35;
    camera.position.z = baseCamPos.z - scrollProgress * 1.15;
    camera.lookAt(0.85, 1.35, 0);

    // Subtle subject motion & 3D perspective depth on real human bouncer
    subjectGroup.rotation.y = mouse.x * 0.16 + Math.sin(elapsed * 0.35) * 0.05;
    if (heroHumanImg) {
      const shiftX = -mouse.x * 16;
      const shiftY = -mouse.y * 10 + scrollProgress * 28;
      const rotY = mouse.x * 4.5;
      const rotX = -mouse.y * 3;
      const zoom = 1.06 + scrollProgress * 0.06;
      heroHumanImg.style.transform = `perspective(1200px) translate3d(${shiftX}px, ${shiftY}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${zoom})`;
    }

    renderer.render(scene, camera);
  };
  animate();

  // Clean teardown helper
  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    heroObserver.disconnect();
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    pmremGenerator.dispose();
    envTexture.dispose();
    renderer.dispose();
  };
}
