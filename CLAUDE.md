# CLAUDE.md — 3D Motorcycle Storefront (Froth-Style Single-Stage Showcase)

## Project Overview
Single-viewport (`100vw x 100vh`, `overflow-hidden`) interactive 3D motorcycle storefront inspired by `brandmotion.dev/store?design=froth-drinks`.
- **Stack:** React 19 + Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Three.js (`@react-three/fiber`, `@react-three/drei`), GSAP (`Observer` plugin), `lucide-react`.
- **3D Models:** Stored in `public/models/*.glb`. When `modelPath` is `null` or missing, fall back cleanly to `<ProceduralBike />` so the app runs out-of-the-box with zero external assets.

## Architecture & Z-Index Layering
1. `z-0` **Theme Background:** Full-viewport container styled via CSS custom properties (`--bg-color`, `--accent-color`, `--text-color`) with a dynamic radial glow behind the bike.
2. `z-10` **Giant Background Typography:** Oversized condensed uppercase codename (`clamp(6rem, 21vw, 24rem)`) behind the 3D canvas; rolls vertically via GSAP on bike change.
3. `z-20` **Single-Stage 3D Canvas (`<Canvas>`):** Transparent WebGL canvas (`gl={{ alpha: true, antialias: true }}`) with `<Environment preset="city" />`, rim lighting, `<ContactShadows />`, `<BikeStage />`, and 5 radial floating accessory nodes per bike.
4. `z-30` **Minimalist Storefront HUD:** Top navbar (logo, category filter pills, cart badge), bottom-left specs HUD (name, tagline, 3 specs), bottom-right commerce HUD (INR price, live paint color swatches, CTA button), and left/right swipe arrows + progress indicator.

## Coding Rules
- Register `gsap.registerPlugin(Observer)` once and clean up `Observer` instances inside `useEffect` return functions.
- Always clone `.glb` scenes with `useMemo(() => scene.clone(), [scene])` before traversing/recoloring `Bike_Paint` materials.
- Use an `isAnimating` ref lock during bike transitions so rapid wheel/touch swipes never overlap or break animations.
- Format all prices in Indian Rupees (`₹3,45,000` style using `en-IN` locale).
- Accessory badges are DOM labels projected from the 3D nodes. Do not mount `drei` `<Html>` — React 19 unmounts that portal unsafely when the bike swaps.
- Verify the build compiles cleanly (`npm run build`) before finishing.
