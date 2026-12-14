import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { AdaptiveDpr, Environment } from "@react-three/drei"
import * as THREE from "three"
import gsap from "gsap"
import { resolveModelUrl } from "../lib/modelAssets.js"
import PhotoTurntable from "./PhotoTurntable.jsx"
import ProceduralBike from "./ProceduralBike.jsx"
import RealBikeModel, { ModelErrorBoundary, preloadModel } from "./RealBikeModel.jsx"

function photosForColor(bike, paint) {
  const color = bike?.colors?.find((entry) => entry.hex === paint)
  return color?.photos?.length ? color.photos : null
}

/**
 * GLB SLOT
 * Drop a model in public/models/, then set modelPath in Admin / bikesData:
 *   modelPath: "/models/sport-bike-lod1.glb"
 * <RealBikeModel /> loads it. Name the swatch material Bike_Paint.
 * If the path is empty or the file fails, <ProceduralBike /> is shown.
 */

const DEFAULT_SPIN_SPEED = 0.42

const STOCK_MODELS = [
  "/models/sport-bike-lod1.glb",
  "/models/cruiser-bike.glb",
  "/models/sport-bike.glb",
  "/models/street-bike.glb",
]

STOCK_MODELS.forEach((url) => preloadModel(url))

/** Lightweight stand-in while a GLB resolves — avoids mounting full ProceduralBike. */
function LoadingPlaceholder() {
  return (
    <mesh position={[0, 0.55, 0]} rotation={[0, 0.4, 0]}>
      <boxGeometry args={[1.8, 0.9, 0.55]} />
      <meshBasicMaterial color="#2a2a2a" transparent opacity={0.35} depthWrite={false} />
    </mesh>
  )
}

function ModelSlot({ bike, paint }) {
  const color = bike.colors?.find((entry) => entry.hex === paint)
  const assetId = color?.modelAssetId || bike.modelAssetId || null
  const skipTint = Boolean(color?.modelAssetId)
  const [modelUrl, setModelUrl] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let live = true
    setReady(false)
    setModelUrl(null)
    ;(async () => {
      try {
        if (assetId) {
          const url = await resolveModelUrl(assetId)
          if (live) setModelUrl(url)
        } else if (bike.modelPath) {
          if (live) setModelUrl(bike.modelPath)
        } else if (live) {
          setModelUrl(null)
        }
      } catch {
        if (live) setModelUrl(null)
      } finally {
        if (live) setReady(true)
      }
    })()
    return () => {
      live = false
    }
    // paint only matters via assetId (per-color uploads). Do not remount on tint-only swaps.
  }, [assetId, bike.modelPath])

  const procedural = <ProceduralBike paint={paint} accent={bike.accent} profile={bike.profile} />
  if (!ready) return <LoadingPlaceholder />
  if (!modelUrl) return procedural
  return (
    <ModelErrorBoundary resetKey={modelUrl} fallback={procedural}>
      <Suspense fallback={<LoadingPlaceholder />}>
        <RealBikeModel bike={bike} paint={paint} modelUrl={modelUrl} skipTint={skipTint} />
      </Suspense>
    </ModelErrorBoundary>
  )
}

function CameraRig({ mobile }) {
  const look = useRef(new THREE.Vector3(0, mobile ? 0.55 : 0.62, 0))
  const baseFov = mobile ? 38 : 28
  const base = useMemo(
    () =>
      mobile
        ? { x: 0.04, y: 1.05, z: 7.4, ly: 0.55 }
        : { x: 0.35, y: 0.95, z: 3.55, ly: 0.62 },
    [mobile],
  )

  useFrame((state) => {
    const camera = state.camera
    const px = state.pointer.x * (mobile ? 0.08 : 0.22)
    const py = state.pointer.y * (mobile ? 0.03 : 0.08)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, base.x + px, 0.05)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, base.y + py, 0.05)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, base.z, 0.05)
    if (Math.abs(camera.fov - baseFov) > 0.05) {
      camera.fov = baseFov
      camera.updateProjectionMatrix()
    }
    look.current.y = base.ly
    camera.lookAt(look.current)
  })
  return null
}

function AccentWash({ color }) {
  const light = useRef(null)
  const disc = useRef(null)
  const current = useMemo(() => new THREE.Color(color), [])
  const target = useMemo(() => new THREE.Color(color), [])

  useLayoutEffect(() => {
    current.set(color)
    target.set(color)
    if (light.current) light.current.color.copy(current)
    if (disc.current) disc.current.color.copy(current)
  }, [current, target])

  useEffect(() => {
    target.set(color)
  }, [color, target])

  useFrame(() => {
    current.lerp(target, 0.08)
    if (light.current) light.current.color.copy(current)
    if (disc.current) disc.current.color.copy(current)
  })

  return (
    <>
      <directionalLight ref={light} position={[-3.4, 2.6, 4.4]} intensity={1.55} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[1.35, 1.4, 48]} />
        <meshBasicMaterial ref={disc} transparent opacity={0.5} toneMapped={false} />
      </mesh>
      {/* Soft ground contact — static disc avoids per-frame ContactShadows blur passes. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} scale={[1.15, 1, 0.72]}>
        <circleGeometry args={[1.55, 40]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.32} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <circleGeometry args={[1.2, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.12} depthWrite={false} />
      </mesh>
    </>
  )
}

function VisibilityGate() {
  const invalidate = useThree((state) => state.invalidate)
  const setFrameloop = useThree((state) => state.set)

  useEffect(() => {
    const sync = () => {
      const visible = document.visibilityState === "visible"
      setFrameloop({ frameloop: visible ? "always" : "never" })
      if (visible) invalidate()
    }
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => document.removeEventListener("visibilitychange", sync)
  }, [invalidate, setFrameloop])

  return null
}

function ExposureRig({ darkPaint }) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    gl.toneMappingExposure = darkPaint ? 1.18 : 1.05
  }, [gl, darkPaint])
  return null
}

function Scene({ bike, paint, accent, darkPaint, mobile, directionRef, gestureRef, lockedRef, onSettled }) {
  const rigRef = useRef(null)
  const spinRef = useRef(null)
  const exitTween = useRef(null)
  const drag = useRef(null)
  const shown = useRef({ bike, paint })
  const settledRef = useRef(onSettled)
  const [display, setDisplay] = useState({ bike, paint })
  settledRef.current = onSettled

  useFrame((_, delta) => {
    const spin = spinRef.current
    if (!spin || lockedRef.current || drag.current) return
    const speed = Number(display.bike.spinSpeed)
    const capped = Math.min(delta, 0.05)
    spin.rotation.y += capped * (Number.isFinite(speed) ? speed : DEFAULT_SPIN_SPEED)
  })

  useEffect(() => {
    if (bike.id === shown.current.bike.id) {
      if (paint !== shown.current.paint) {
        const next = { bike: shown.current.bike, paint }
        shown.current = next
        setDisplay(next)
      }
      return undefined
    }

    let cancel = false
    const dir = directionRef.current || 1
    const rig = rigRef.current

    const finished = new Promise((resolve) => {
      if (!rig) {
        resolve()
        return
      }
      gsap.killTweensOf(rig.position)
      gsap.killTweensOf(rig.rotation)
      const tl = gsap.timeline({ onComplete: resolve })
      exitTween.current = tl
      tl.to(rig.rotation, { y: -0.8 * dir, z: 0.32 * dir, duration: 0.55, ease: "power3.in" }, 0)
      tl.to(rig.position, { x: -6.4 * dir, duration: 0.55, ease: "power3.in" }, 0)
    })

    finished.then(() => {
      if (cancel) return
      const next = { bike, paint }
      shown.current = next
      setDisplay(next)
    })

    return () => {
      cancel = true
      exitTween.current?.kill()
    }
  }, [bike, paint, directionRef])

  useLayoutEffect(() => {
    const rig = rigRef.current
    if (!rig) return undefined
    const dir = directionRef.current || 1
    gsap.killTweensOf(rig.position)
    gsap.killTweensOf(rig.rotation)
    gsap.set(rig.position, { x: 6.4 * dir, y: 0, z: 0 })
    gsap.set(rig.rotation, { x: 0, y: 0.75 * dir, z: -0.26 * dir })

    const tl = gsap.timeline()
    tl.to(rig.position, { x: 0, duration: 0.72, ease: "back.out(1.15)" }, 0)
    tl.to(rig.rotation, { x: 0, y: 0, z: 0, duration: 0.72, ease: "back.out(1.15)" }, 0)
    tl.call(() => settledRef.current?.(), null, 0.95)

    return () => tl.kill()
  }, [display.bike.id, directionRef])

  const onDown = (event) => {
    if (lockedRef.current || !spinRef.current) return
    event.stopPropagation()
    const element = event.nativeEvent?.target
    if (element?.setPointerCapture && event.pointerId != null) {
      try {
        element.setPointerCapture(event.pointerId)
      } catch {
        /* pointer already released */
      }
    }
    gestureRef.current.dragging = true
    drag.current = { x: event.clientX, base: spinRef.current.rotation.y }
    gsap.killTweensOf(spinRef.current.rotation)
  }

  const onMove = (event) => {
    if (!drag.current || !spinRef.current || lockedRef.current) return
    spinRef.current.rotation.y = drag.current.base + (event.clientX - drag.current.x) * 0.008
  }

  const onUp = () => {
    if (!drag.current) return
    drag.current = null
    window.setTimeout(() => {
      gestureRef.current.dragging = false
    }, 140)
  }

  // Near-black paint needs stronger key/rim so the silhouette separates from the theme bg.
  const keyBoost = darkPaint ? 1.35 : 1
  const fillBoost = darkPaint ? 1.45 : 1
  const hemiBoost = darkPaint ? 1.25 : 1
  const envBoost = darkPaint ? 1.05 : 0.72

  return (
    <>
      <VisibilityGate />
      <ExposureRig darkPaint={darkPaint} />
      <AdaptiveDpr pixelated />
      <CameraRig mobile={mobile} />
      <hemisphereLight args={["#fff6ec", darkPaint ? "#3a3d48" : "#1a1c24", (mobile ? 0.7 : 0.55) * hemiBoost]} />
      <ambientLight intensity={(mobile ? 0.28 : 0.18) * fillBoost} />
      <directionalLight position={[4.8, 6.4, 3.2]} intensity={(mobile ? 2.6 : 2.2) * keyBoost} />
      <directionalLight position={[-1.5, 2.4, -4.5]} intensity={(mobile ? 1.45 : 1.15) * keyBoost} />
      {darkPaint ? <directionalLight position={[0.2, 3.2, -2.8]} intensity={1.35} color="#d7e0ff" /> : null}
      <AccentWash color={accent} />

      {/* HDR env is costly on phones — lights-only path keeps the stage smooth. */}
      {!mobile ? (
        <ModelErrorBoundary fallback={null} resetKey="env">
          <Suspense fallback={null}>
            <Environment preset="city" environmentIntensity={envBoost} />
          </Suspense>
        </ModelErrorBoundary>
      ) : null}

      <group ref={rigRef}>
        <group ref={spinRef}>
          <ModelSlot bike={display.bike} paint={display.paint} />
          <mesh
            position={[0, 0.75, 0]}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <boxGeometry args={[3.4, 1.9, 1.4]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </group>

    </>
  )
}

function PhotoStage({ bike, paint, accent, directionRef, gestureRef, lockedRef, onSettled }) {
  const rootRef = useRef(null)
  const shown = useRef({ bikeId: bike.id, paint })
  const settledRef = useRef(onSettled)
  const [display, setDisplay] = useState({ bike, paint })
  settledRef.current = onSettled
  const photos = photosForColor(display.bike, display.paint)

  useEffect(() => {
    if (bike.id === shown.current.bikeId) {
      if (paint !== shown.current.paint) {
        shown.current = { bikeId: bike.id, paint }
        setDisplay({ bike, paint })
      }
      return undefined
    }

    let cancel = false
    const dir = directionRef.current || 1
    const node = rootRef.current
    const finished = new Promise((resolve) => {
      if (!node) {
        resolve()
        return
      }
      gsap.killTweensOf(node)
      gsap.to(node, {
        x: `${-42 * dir}vw`,
        autoAlpha: 0,
        duration: 0.45,
        ease: "power3.in",
        onComplete: resolve,
      })
    })

    finished.then(() => {
      if (cancel) return
      shown.current = { bikeId: bike.id, paint }
      setDisplay({ bike, paint })
    })

    return () => {
      cancel = true
      gsap.killTweensOf(node)
    }
  }, [bike, paint, directionRef])

  useLayoutEffect(() => {
    const node = rootRef.current
    if (!node) return undefined
    const dir = directionRef.current || 1
    gsap.killTweensOf(node)
    gsap.set(node, { x: `${42 * dir}vw`, autoAlpha: 0 })
    const tl = gsap.timeline()
    tl.to(node, { x: 0, autoAlpha: 1, duration: 0.65, ease: "back.out(1.1)" })
    tl.call(() => settledRef.current?.(), null, 0.85)
    return () => tl.kill()
  }, [display.bike.id, directionRef])

  if (!photos?.length) return null

  return (
    <div ref={rootRef} className="photo-stage">
      <PhotoTurntable
        photos={photos}
        spinSpeed={display.bike.spinSpeed}
        accent={accent}
        gestureRef={gestureRef}
        lockedRef={lockedRef}
        onSettled={null}
      />
    </div>
  )
}

export default function BikeStage({
  bike,
  paint,
  accent,
  darkPaint = false,
  mobile,
  directionRef,
  gestureRef,
  lockedRef,
  onSettled,
}) {
  const photos = photosForColor(bike, paint)

  // Per-color 2D cutout sequence takes priority over GLB for that paint.
  if (photos?.length) {
    return (
      <div className="stage-layer stage-layer--photo">
        <PhotoStage
          bike={bike}
          paint={paint}
          accent={accent}
          directionRef={directionRef}
          gestureRef={gestureRef}
          lockedRef={lockedRef}
          onSettled={onSettled}
        />
      </div>
    )
  }

  return (
    <div className="stage-layer">
      <Canvas
        gl={{
          alpha: true,
          antialias: !mobile,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        }}
        dpr={mobile ? 1 : [1, 1.5]}
        camera={{
          position: mobile ? [0.04, 1.05, 7.4] : [0.35, 0.95, 3.55],
          fov: mobile ? 38 : 28,
          near: 0.1,
          far: 40,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          gl.setClearAlpha(0)
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.shadowMap.enabled = false
        }}
      >
        <Scene
          bike={bike}
          paint={paint}
          accent={accent}
          darkPaint={darkPaint}
          mobile={mobile}
          directionRef={directionRef}
          gestureRef={gestureRef}
          lockedRef={lockedRef}
          onSettled={onSettled}
        />
      </Canvas>
    </div>
  )
}
