# BUILD_SPEC.md

Build the complete interactive 3D motorcycle storefront across these files:

1. **`src/data/bikesData.js`**:
   Export `BIKES` array (5 motorcycles) and helper `formatINR(amount)`. Each bike object must include:
   - `id`, `category` (`"ADVENTURE" | "SPORT" | "CRUISER" | "ELECTRIC"`), `codename` (1 uppercase word), `name`, `tagline`, `price` (formatted INR), `priceNumeric` (number)
   - `theme`: `{ bg, accent, text }`
   - `modelPath`: `null` (with comment explaining how to set `"/models/terra-450.glb"`)
   - `modelScale`: `1.0`, `modelRotationY`: `0`, `modelOffsetY`: `-0.65`
   - `colors`: array of 3 `{ name, hex }` paint variants
   - `specs`: 3 objects `{ label, value }` (Power, Kerb Weight, Top Speed / Range)
   - `accessories`: 5 objects `{ name, price }` for floating radial callout nodes
   Include:
   - **Terra 450 Rally** (`TERRA`, `#161512`, `#FF5A1F`, `#F5F2EB`, `₹3,45,000`)
   - **Vortex RR 600** (`VORTEX`, `#0F1117`, `#E11D48`, `#F8FAFC`, `₹6,80,000`)
   - **Nox 350 Bobber** (`NOX`, `#1C1917`, `#D97706`, `#FEF3C7`, `₹2,35,000`)
   - **Volt-X Hyper** (`VOLT`, `#0B191E`, `#06B6D4`, `#ECFEFF`, `₹2,90,000`)
   - **Alpine 800 GT** (`ALPINE`, `#121A16`, `#10B981`, `#ECFDF5`, `₹8,20,000`)

2. **`src/components/ProceduralBike.jsx`**:
   Build a stylized, sharp 3D motorcycle assembly using Three.js primitives (`CylinderGeometry`, `TorusGeometry`, `BoxGeometry`, `MeshStandardMaterial`) that adapts its silhouette slightly by `category` (e.g., high front beak/fender for `ADVENTURE`, aggressive fairing for `SPORT`, low-slung tank for `CRUISER`). Include spinning front/rear wheels, brake discs, telescopic forks, handlebars, sculpted fuel tank (colored with `activeColor`), trellis frame, engine block, exhaust, and glowing LED headlight.

3. **`src/components/RealBikeModel.jsx`**:
   Use `useGLTF(modelPath)` wrapped in a React ErrorBoundary fallback so if a `.glb` path is configured, it clones the scene, enables shadows, and dynamically tints any material named `Bike_Paint` to `activeColor`.

4. **`src/components/BikeStage.jsx`**:
   - Render the active bike inside a GSAP-animated `<group>`.
   - On bike switch (`direction: 1 | -1`), animate outgoing bike out (`position.x`, `rotation.y`, slight `rotation.z` lean) and swing incoming bike in (`back.out(1.2)`, `0.85s`).
   - Surround the bike with 5 floating 3D accessory nodes arranged on a radial arc around the frame. Burst them outward from `[0,0,0]` (`scale: 0 -> 1`) on entry with staggered spring timing, bob them gently in `useFrame`, and show crisp hover/label badges with accessory name & price.
   - Support subtle pointer parallax and horizontal drag-to-inspect rotation (`±35°`) that smoothly springs back on pointer release.

5. **`src/components/StoreHUD.jsx`**:
   - **Top Bar:** Store brand (`MOTOVERSE // 3D`), category filter pills (`ALL`, `ADVENTURE`, `SPORT`, `CRUISER`, `ELECTRIC`), and Cart button with live badge count.
   - **Center Background (`z-10`):** Giant masked rolling `codename` typography that slides vertically on bike transitions.
   - **Bottom Left:** Active bike name, tagline, and 3 glassmorphic spec cards.
   - **Bottom Right:** INR price, interactive paint color swatches (updating `activeColor`), `"ADD TO GARAGE"` button, and `"BOOK TEST RIDE"` modal trigger.
   - **Navigation:** Prev/Next arrow buttons, clickable index indicators (`01 / 05`), and `"Scroll or Swipe"` hint.

6. **`src/components/CartDrawer.jsx` & `src/components/TestRideModal.jsx`**:
   - Slide-over garage/cart drawer showing selected bikes (with chosen paint color), quantity controls, INR subtotal, and checkout confirmation state.
   - Clean test-ride booking modal pre-filled with the active bike model and color.

7. **`src/App.jsx`**:
   - Manage `activeIndex`, `selectedCategory`, `activeColor`, `cart`, and `isTestRideOpen`.
   - Bind `gsap.Observer` (`wheel, touch, pointer`) and Left/Right keyboard arrows to trigger `nextBike()` / `prevBike()` with an `isAnimating` ref guard.
   - Smoothly tween `:root` CSS variables (`--bg-color`, `--accent-color`, `--text-color`) whenever the active bike changes.
