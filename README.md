# MARUTI BOUNCER SERVICES — Ultra-Cinematic 3D Bouncer & Security Agency Website

A custom-crafted, dark-luxury 3D website for an international bouncer, close protection, and executive security agency.

## Strict Technology Stack

- **HTML5** (semantic multi-section architecture)
- **CSS3** (custom properties, asymmetrical editorial grids, reduced-motion support)
- **Vanilla JavaScript (ES6+ Modules)**
- **Three.js** (`0.170.0` via ES6 `importmap` — WebGL 3D scene, `RoomEnvironment`, `PCFSoftShadowMap`, `GLTFLoader` ready)
- **GSAP + ScrollTrigger** (`3.12.5` — hero entrance, pinned cinematic scroll experience, counters, parallax)
- **Lenis** (`1.1.18` — smooth scrolling synchronized with GSAP ScrollTrigger)

No frontend frameworks (no React, Vue, Angular, Next.js, Tailwind, Bootstrap, or jQuery).

## Project Structure

```text
bouncer/
├── index.html
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── navigation.js
│   ├── hero.js
│   ├── three-scene.js
│   ├── scroll-animations.js
│   ├── interactions.js
│   └── contact.js
├── assets/
│   ├── images/
│   ├── models/
│   ├── videos/
│   ├── fonts/
│   └── icons/
└── README.md
```

## 3D Model Integration (`assets/models/`)

`js/three-scene.js` includes full `GLTFLoader` + `RoomEnvironment` + shadow infrastructure. Currently, `SCENE_CONFIG.modelUrl` is `null` and renders a clearly identified architectural 3D guardian monolith fallback (with an optimized image fallback on mobile or reduced-motion devices).

To load a real `.glb` bodyguard model:
1. Place your compressed `.glb` file in `assets/models/` (e.g., `assets/models/guardian.glb`).
2. Update `SCENE_CONFIG.modelUrl` in `js/three-scene.js` to `'./assets/models/guardian.glb'`.

## Contact Form Backend Integration (`js/contact.js`)

`js/contact.js` validates all fields on the client (`fullName`, `phone`, `email`, `service`, `eventDate`, `message`). To connect to a live server endpoint, set `CONTACT_CONFIG.endpoint` in `js/contact.js` to your API URL.
