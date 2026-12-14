import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { ContactShadows, Environment } from "@react-three/drei"
import * as THREE from "three"
import gsap from "gsap"
import { resolveModelUrl } from "../lib/modelAssets.js"
import ProceduralBike from "./ProceduralBike.jsx"
import RealBikeModel, { ModelErrorBoundary } from "./RealBikeModel.jsx"

/**
 * GLB SLOT
 * Drop a model in public/models/, then set modelPath in Admin / bikesData:
 *   modelPath: "/models/sport-bike.glb"
 * <RealBikeModel /> loads it. Name the swatch material Bike_Paint.
 * If the path is empty or the file fails, <ProceduralBike /> is shown.
 */

const DEFAULT_SPIN_SPEED = 0.42

function ModelSlot({ bike, paint }) {
  const color = bike.colors?.find((entry) => entry.hex === paint)
  const assetId = color?.modelAssetId || bike.modelAssetId || null
  const skipTint = Boolean(color?.modelAssetId)
  const [modelUrl, setModelUrl] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let live = true
    setReady(false)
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
  }, [assetId, bike.modelPath, paint])

  const procedural = <ProceduralBike paint={paint} accent={bike.accent} profile={bike.profile} />
  if (!ready) return procedural
  if (!modelUrl) return procedural
  return (
    <ModelErrorBoundary resetKey={modelUrl} fallback={procedural}>
      <Suspense fallback={procedural}>
        <RealBikeModel bike={bike} paint={paint} modelUrl={modelUrl} skipTint={skipTint} />
      </Suspense>
    </ModelErrorBoundary>
  )
}

function CameraRig() {
  const look = useRef(new THREE.Vector3())
  useFrame((state) => {
    const camera = state.camera
    const narrow = state.size.width < 768
    const base = narrow
      ? { x: 0.04, y: 1.05, z: 7.4, ly: 0.55, fov: 38 }
      : { x: 0.35, y: 0.95, z: 3.55, ly: 0.62, fov: 28 }
    const px = state.pointer.x * (narrow ? 0.1 : 0.28)
    const py = state.pointer.y * (narrow ? 0.04 : 0.1)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, base.x + px, 0.055)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, base.y + py, 0.055)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, base.z, 0.055)
    if (camera.fov !== base.fov) {
      camera.fov = base.fov
      camera.updateProjectionMatrix()
    }
    look.current.set(0, base.ly, 0)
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
      <directionalLight ref={light} position={[-3.4, 2.6, 4.4]} intensity={1.7} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[1.35, 1.4, 80]} />
        <meshBasicMaterial ref={disc} transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <circleGeometry args={[1.35, 64]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.1} />
      </mesh>
    </>
  )
}

function Scene({ bike, paint, accent, mobile, directionRef, gestureRef, lockedRef, onSettled }) {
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
    spin.rotation.y += delta * (Number.isFinite(speed) ? speed : DEFAULT_SPIN_SPEED)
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
      tl.to(rig.rotation, { y: -0.8 * dir, z: 0.32 * dir, duration: 0.68, ease: "power3.in" }, 0)
      tl.to(rig.position, { x: -6.4 * dir, duration: 0.68, ease: "power3.in" }, 0)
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
    tl.to(rig.position, { x: 0, duration: 0.85, ease: "back.out(1.2)" }, 0)
    tl.to(rig.rotation, { x: 0, y: 0, z: 0, duration: 0.85, ease: "back.out(1.2)" }, 0)
    tl.call(() => settledRef.current?.(), null, 1.15)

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

  return (
    <>
      <CameraRig />
      <hemisphereLight args={["#fff6ec", "#1a1c24", 0.55]} />
      <ambientLight intensity={0.18} />
      <directionalLight position={[4.8, 6.4, 3.2]} intensity={2.35} />
      <directionalLight position={[-1.5, 2.4, -4.5]} intensity={1.25} />
      <AccentWash color={accent} />
      <ModelErrorBoundary fallback={null} resetKey="env">
        <Suspense fallback={null}>
          <Environment preset="city" environmentIntensity={0.85} />
        </Suspense>
      </ModelErrorBoundary>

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

      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.38}
        scale={14}
        blur={2.8}
        far={5}
        resolution={mobile ? 256 : 512}
        color="#000000"
      />
    </>
  )
}

export default function BikeStage({
  bike,
  paint,
  accent,
  mobile,
  directionRef,
  gestureRef,
  lockedRef,
  onSettled,
}) {
  return (
    <div className="stage-layer">
      <Canvas
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        dpr={mobile ? [1, 1.5] : [1, 1.75]}
        camera={{
          position: mobile ? [0.04, 1.05, 7.4] : [0.35, 0.95, 3.55],
          fov: mobile ? 38 : 28,
          near: 0.1,
          far: 50,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          gl.setClearAlpha(0)
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.08
        }}
      >
        <Scene
          bike={bike}
          paint={paint}
          accent={accent}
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
