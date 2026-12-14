import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

/**
 * Stylized motorcycle built only from Three.js meshes.
 * Used until a real file is dropped in public/models/ and wired with modelPath.
 * `paint` tints the tank, fenders, and bodywork. `accent` stays on lamps and calipers.
 */

const SPECS = {
  adventure: {
    frontX: 1.02,
    rearX: -1.0,
    frontR: 0.4,
    rearR: 0.4,
    frontTube: 0.078,
    rearTube: 0.09,
    knobby: true,
    headX: 0.55,
    headY: 1.18,
    barY: 1.36,
    barReach: -0.1,
    barHalf: 0.38,
    tankX: 0.08,
    tankY: 1.08,
    tankScale: [0.4, 0.18, 0.2],
    tankTilt: -0.22,
    seatX: -0.42,
    seatY: 1.02,
    seatScale: [0.46, 0.11, 0.16],
    engine: [0.5, 0.34, 0.26],
    engineX: -0.02,
    sump: 0.2,
    exhaust: "high",
    kit: "adventure",
    frame: "#c5cbd3",
  },
  sport: {
    frontX: 0.9,
    rearX: -0.82,
    frontR: 0.34,
    rearR: 0.34,
    frontTube: 0.055,
    rearTube: 0.072,
    knobby: false,
    headX: 0.4,
    headY: 0.8,
    barY: 0.86,
    barReach: 0.08,
    barHalf: 0.22,
    tankX: 0.06,
    tankY: 0.9,
    tankScale: [0.34, 0.14, 0.16],
    tankTilt: -0.35,
    seatX: -0.3,
    seatY: 0.84,
    seatScale: [0.38, 0.09, 0.15],
    engine: [0.46, 0.32, 0.24],
    engineX: 0,
    sump: 0.18,
    exhaust: "low",
    kit: "sport",
    frame: "#2c3138",
  },
  cruiser: {
    frontX: 1.16,
    rearX: -0.74,
    frontR: 0.36,
    rearR: 0.34,
    frontTube: 0.048,
    rearTube: 0.125,
    knobby: false,
    headX: 0.38,
    headY: 0.74,
    barY: 0.96,
    barReach: -0.16,
    barHalf: 0.46,
    tankX: 0.18,
    tankY: 0.84,
    tankScale: [0.46, 0.13, 0.16],
    tankTilt: -0.08,
    seatX: -0.22,
    seatY: 0.72,
    seatScale: [0.26, 0.1, 0.15],
    engine: [0.44, 0.32, 0.3],
    engineX: 0.08,
    sump: 0.15,
    exhaust: "bobber",
    kit: "cruiser",
    frame: "#141414",
  },
  electric: {
    frontX: 0.92,
    rearX: -0.84,
    frontR: 0.35,
    rearR: 0.35,
    frontTube: 0.058,
    rearTube: 0.074,
    knobby: false,
    headX: 0.46,
    headY: 0.86,
    barY: 1.0,
    barReach: -0.02,
    barHalf: 0.3,
    tankX: 0.08,
    tankY: 0.94,
    tankScale: [0.38, 0.15, 0.17],
    tankTilt: -0.18,
    seatX: -0.32,
    seatY: 0.88,
    seatScale: [0.4, 0.09, 0.15],
    engine: [0.58, 0.26, 0.2],
    engineX: -0.02,
    sump: 0.2,
    exhaust: "none",
    kit: "electric",
    frame: "#1e2933",
  },
  tourer: {
    frontX: 0.98,
    rearX: -0.92,
    frontR: 0.37,
    rearR: 0.37,
    frontTube: 0.066,
    rearTube: 0.08,
    knobby: false,
    headX: 0.5,
    headY: 0.98,
    barY: 1.14,
    barReach: -0.06,
    barHalf: 0.32,
    tankX: 0.1,
    tankY: 1.0,
    tankScale: [0.4, 0.16, 0.18],
    tankTilt: -0.16,
    seatX: -0.36,
    seatY: 0.94,
    seatScale: [0.5, 0.1, 0.17],
    engine: [0.48, 0.32, 0.26],
    engineX: 0,
    sump: 0.19,
    exhaust: "mid",
    kit: "tourer",
    frame: "#aeb6c0",
  },
}

function Paint({ color }) {
  // Standard material — clearcoat Physical was a major GPU cost for the fallback bike.
  return (
    <meshStandardMaterial
      color={color}
      metalness={0.5}
      roughness={0.34}
      envMapIntensity={1.05}
    />
  )
}

function Metal({ color = "#c5cad1", roughness = 0.28, metalness = 0.92 }) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      envMapIntensity={1}
    />
  )
}

function Rubber({ color = "#121212" }) {
  return <meshStandardMaterial color={color} roughness={0.96} metalness={0.02} />
}

function Strut({ a, b, radius = 0.025, color = "#b7bcc4", roughness = 0.3, metalness = 0.88 }) {
  const layout = useMemo(() => {
    const start = new THREE.Vector3(a[0], a[1], a[2])
    const end = new THREE.Vector3(b[0], b[1], b[2])
    const dir = new THREE.Vector3().subVectors(end, start)
    const length = Math.max(dir.length(), 0.0001)
    const position = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    )
    return { position, quaternion, length }
  }, [a[0], a[1], a[2], b[0], b[1], b[2]])

  return (
    <mesh position={layout.position} quaternion={layout.quaternion}>
      <cylinderGeometry args={[radius, radius, layout.length, 10]} />
      <Metal color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  )
}

function Wheel({ position, radius, tube, knobby = false }) {
  const spin = useRef(null)
  useFrame((_, delta) => {
    if (spin.current) spin.current.rotation.z -= Math.min(delta, 0.05) * 1.2
  })

  return (
    <group position={position}>
      <group ref={spin}>
        <mesh>
          <torusGeometry args={[radius, tube, 10, 32]} />
          <Rubber />
        </mesh>
        <mesh>
          <torusGeometry args={[radius - tube * 0.35, tube * 0.45, 8, 24]} />
          <Rubber color="#1c1c1c" />
        </mesh>
        {knobby &&
          Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}
                rotation={[0, 0, a - Math.PI / 2]}
              >
                <boxGeometry args={[tube * 1.35, 0.055, tube * 1.55]} />
                <Rubber />
              </mesh>
            )
          })}
        <mesh>
          <torusGeometry args={[radius * 0.74, 0.016, 8, 24]} />
          <Metal color="#eceff4" roughness={0.16} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 5]}>
            <boxGeometry args={[0.011, radius * 1.36, 0.01]} />
            <Metal color="#d7dbe2" roughness={0.22} />
          </mesh>
        ))}
        <mesh position={[0, 0, tube * 0.65]}>
          <ringGeometry args={[radius * 0.18, radius * 0.46, 20]} />
          <meshStandardMaterial
            color="#a7aeb8"
            metalness={0.95}
            roughness={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, tube * 2 + 0.12, 12]} />
          <Metal color="#8e949e" roughness={0.32} />
        </mesh>
      </group>
    </group>
  )
}

function Pipe({ points, radius, color, roughness = 0.25, metalness = 0.9 }) {
  const signature = points.map((point) => point.join(",")).join("|")
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      signature.split("|").map((row) => new THREE.Vector3(...row.split(",").map(Number))),
    )
    return new THREE.TubeGeometry(curve, 24, radius, 8, false)
    // signature is the stable key; points is a fresh array each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, radius])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  )
}

function exhaustPaths(kind, engine, rear) {
  if (kind === "high") {
    return [
      [
        [engine[0] + 0.02, engine[1] - 0.02, 0.18],
        [engine[0] - 0.22, engine[1] + 0.16, 0.28],
        [rear[0] + 0.28, rear[1] + 0.42, 0.3],
        [rear[0] - 0.02, rear[1] + 0.55, 0.24],
      ],
    ]
  }
  if (kind === "low") {
    return [0.14, 0.24].map((z) => [
      [engine[0] + 0.08, engine[1] - 0.08, z],
      [engine[0] - 0.18, 0.16, z + 0.02],
      [rear[0] + 0.32, 0.18, z],
      [rear[0] + 0.02, 0.24, z - 0.01],
    ])
  }
  if (kind === "bobber") {
    return [
      [
        [engine[0] + 0.16, engine[1] - 0.02, 0.2],
        [engine[0] + 0.34, 0.2, 0.32],
        [engine[0] + 0.08, 0.16, 0.38],
      ],
    ]
  }
  if (kind === "mid") {
    return [
      [
        [engine[0] + 0.04, engine[1] - 0.06, 0.18],
        [engine[0] - 0.32, 0.22, 0.26],
        [rear[0] + 0.22, 0.28, 0.22],
      ],
    ]
  }
  return []
}

function Fender({ center, radius, tube, color, rotation, arc = Math.PI * 0.72, width = 1 }) {
  return (
    <mesh position={center} rotation={[0, 0, rotation]} scale={[1, 1, width]}>
      <torusGeometry args={[radius + tube + 0.03, 0.016, 6, 18, arc]} />
      <Paint color={color} />
    </mesh>
  )
}

export default function ProceduralBike({
  paint = "#FF5A1F",
  accent = "#FF5A1F",
  profile = "adventure",
}) {
  const spec = SPECS[profile] ?? SPECS.adventure
  const lift = spec.knobby ? 0.03 : 0
  const frontY = spec.frontR + spec.frontTube + lift
  const rearY = spec.rearR + spec.rearTube + lift
  const front = [spec.frontX, frontY, 0]
  const rear = [spec.rearX, rearY, 0]
  const head = [spec.headX, spec.headY, 0]
  const forkZ = spec.frontTube + 0.05
  const armZ = spec.rearTube + 0.03
  const pivot = [spec.rearX + 0.46, Math.min(frontY, rearY) * 0.92, 0]
  const engineY = spec.sump + spec.engine[1] / 2
  const engine = [spec.engineX, engineY, 0]
  const mid = [
    head[0] + (front[0] - head[0]) * 0.5,
    head[1] + (front[1] - head[1]) * 0.5,
    0,
  ]
  const bar = [head[0] + spec.barReach, spec.barY, 0]
  const paths = useMemo(
    () => exhaustPaths(spec.exhaust, engine, rear),
    [spec, engine[0], engine[1], rear[0], rear[1]],
  )
  const dark = spec.kit === "cruiser" || spec.kit === "sport" || spec.kit === "electric"

  return (
    <group>
      <Wheel position={front} radius={spec.frontR} tube={spec.frontTube} knobby={spec.knobby} />
      <Wheel position={rear} radius={spec.rearR} tube={spec.rearTube} knobby={spec.knobby} />

      {[forkZ, -forkZ].map((z) => (
        <group key={z}>
          <Strut
            a={[head[0], head[1], z]}
            b={[mid[0], mid[1], z]}
            radius={0.034}
            color={dark ? "#3a414b" : "#d5dae1"}
          />
          <Strut
            a={[mid[0], mid[1], z]}
            b={[front[0], front[1], z * 0.72]}
            radius={0.026}
            color={dark ? "#23282f" : "#9aa2ac"}
          />
        </group>
      ))}

      <mesh position={head}>
        <boxGeometry args={[0.1, 0.07, forkZ * 2 + 0.06]} />
        <Metal color={spec.frame} />
      </mesh>
      <mesh position={mid}>
        <boxGeometry args={[0.07, 0.05, forkZ * 2]} />
        <Metal color={dark ? "#2a3038" : "#b7bec7"} />
      </mesh>

      <Strut a={head} b={[engine[0] + 0.12, spec.tankY - 0.02, 0]} radius={0.028} color={spec.frame} />
      <Strut
        a={[head[0], head[1] - 0.04, 0.06]}
        b={[engine[0] + spec.engine[0] * 0.32, spec.sump, 0.08]}
        radius={0.03}
        color={spec.frame}
      />
      <Strut
        a={[head[0], head[1] - 0.04, -0.06]}
        b={[engine[0] + spec.engine[0] * 0.32, spec.sump, -0.08]}
        radius={0.03}
        color={spec.frame}
      />
      <Strut
        a={[spec.seatX + 0.05, spec.seatY, 0]}
        b={[pivot[0], pivot[1], 0]}
        radius={0.026}
        color={spec.frame}
      />
      <Strut
        a={[engine[0] - spec.engine[0] * 0.35, engine[1], 0]}
        b={pivot}
        radius={0.028}
        color={spec.frame}
      />

      {spec.kit === "cruiser" ? (
        <Strut
          a={[pivot[0], pivot[1] + 0.04, armZ + 0.04]}
          b={[rear[0], rear[1], spec.rearTube + 0.02]}
          radius={0.04}
          color="#161616"
          roughness={0.45}
          metalness={0.7}
        />
      ) : (
        [armZ, -armZ].map((z) => (
          <Strut
            key={z}
            a={[pivot[0], pivot[1], z]}
            b={[rear[0], rear[1], Math.sign(z) * (spec.rearTube * 0.35)]}
            radius={0.028}
            color={spec.frame}
          />
        ))
      )}

      <Strut
        a={[pivot[0] + 0.05, pivot[1], 0.04]}
        b={[spec.seatX + 0.12, spec.seatY - 0.02, 0.05]}
        radius={0.018}
        color={dark ? "#6d737c" : "#e4e7ec"}
      />

      {spec.kit === "electric" ? (
        <group position={engine}>
          <mesh>
            <boxGeometry args={spec.engine} />
            <Metal color="#141a1f" roughness={0.42} metalness={0.72} />
          </mesh>
          {[-0.12, 0, 0.12].map((x) => (
            <mesh key={x} position={[x, 0, spec.engine[2] / 2 + 0.004]}>
              <boxGeometry args={[0.07, 0.035, 0.008]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} />
            </mesh>
          ))}
        </group>
      ) : (
        <group position={engine}>
          <mesh>
            <boxGeometry args={spec.engine} />
            <Metal color="#24282e" roughness={0.46} metalness={0.74} />
          </mesh>
          <mesh position={[spec.engine[0] * 0.18, -spec.engine[1] * 0.08, spec.engine[2] * 0.42]}>
            <cylinderGeometry args={[0.07, 0.07, 0.08, 20]} />
            <Metal color="#1a1d22" roughness={0.35} metalness={0.8} />
          </mesh>
          {Array.from({ length: 4 }, (_, i) => (
            <mesh
              key={i}
              position={[0.02, spec.engine[1] / 2 + 0.012 + i * 0.016, 0]}
            >
              <boxGeometry args={[spec.engine[0] * 0.62, 0.008, spec.engine[2] * 0.92]} />
              <Metal color="#121418" roughness={0.4} metalness={0.8} />
            </mesh>
          ))}
        </group>
      )}

      {paths.map((points, i) => (
        <Pipe key={i} points={points} radius={spec.exhaust === "bobber" ? 0.042 : 0.03} color="#6a7078" />
      ))}
      {paths.map((points, i) => {
        const end = points[points.length - 1]
        return (
          <mesh key={`tip-${i}`} position={end} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.046, 0.034, 0.07, 16]} />
            <Metal color="#1a1a1a" roughness={0.22} metalness={0.85} />
          </mesh>
        )
      })}

      {spec.exhaust !== "none" && (
        <Pipe
          points={[
            [engine[0] - 0.05, engine[1] - 0.02, armZ],
            [(engine[0] + rear[0]) / 2, rear[1] * 0.55, armZ],
            [rear[0] + 0.08, rear[1], armZ * 0.85],
          ]}
          radius={0.012}
          color="#0e0e0e"
          metalness={0.4}
          roughness={0.7}
        />
      )}

      <mesh position={[spec.tankX, spec.tankY, 0]} rotation={[0, 0, spec.tankTilt]} scale={spec.tankScale}>
        <sphereGeometry args={[1, 20, 16]} />
        <Paint color={paint} />
      </mesh>
      <mesh position={[spec.seatX, spec.seatY, 0]} scale={spec.seatScale}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#1a1614" roughness={0.9} metalness={0.06} />
      </mesh>

      <mesh position={bar} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, spec.barHalf * 2, 12]} />
        <Metal color="#1a1c20" metalness={0.55} roughness={0.45} />
      </mesh>
      <Strut a={[head[0], head[1] + 0.02, 0.05]} b={[bar[0], bar[1], 0.08]} radius={0.012} color="#222" metalness={0.5} roughness={0.45} />
      <Strut a={[head[0], head[1] + 0.02, -0.05]} b={[bar[0], bar[1], -0.08]} radius={0.012} color="#222" metalness={0.5} roughness={0.45} />
      {[1, -1].map((side) => (
        <mesh
          key={side}
          position={[bar[0], bar[1], side * (spec.barHalf - 0.04)]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.024, 0.024, 0.1, 12]} />
          <Rubber color="#0c0c0c" />
        </mesh>
      ))}

      <Fender
        center={front}
        radius={spec.frontR}
        tube={spec.frontTube}
        color={paint}
        rotation={Math.PI * 0.95}
        width={spec.kit === "cruiser" ? 0.7 : 1}
      />
      <Fender
        center={rear}
        radius={spec.rearR}
        tube={spec.rearTube}
        color={paint}
        rotation={spec.kit === "cruiser" ? Math.PI * 0.15 : Math.PI * 1.08}
        arc={spec.kit === "cruiser" ? Math.PI * 0.95 : Math.PI * 0.55}
        width={spec.kit === "cruiser" ? 1.35 : 0.9}
      />

      <mesh position={[front[0] - 0.02, front[1] - 0.04, forkZ + 0.01]}>
        <boxGeometry args={[0.08, 0.11, 0.045]} />
        <meshStandardMaterial color={accent} metalness={0.62} roughness={0.32} />
      </mesh>

      {spec.kit !== "electric" ? (
        <group position={[head[0] + 0.14, head[1] - 0.08, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[spec.kit === "cruiser" ? 0.09 : 0.07, 0.07, 0.08, 24]} />
            <Metal color="#f4f1ea" roughness={0.18} metalness={0.35} />
          </mesh>
          <mesh position={[0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshBasicMaterial color="#fff6d8" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      ) : (
        <mesh position={[head[0] + 0.16, head[1] - 0.06, 0]}>
          <boxGeometry args={[0.04, 0.045, 0.22]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2} />
        </mesh>
      )}

      <mesh position={[spec.seatX - spec.seatScale[0] - 0.02, spec.seatY, 0]}>
        <sphereGeometry args={[0.028, 12, 12]} />
        <meshStandardMaterial color="#ff3030" emissive="#ff2020" emissiveIntensity={1.4} />
      </mesh>

      <mesh position={[engine[0] + 0.02, 0.18, armZ + 0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.14, 8]} />
        <Metal color="#1b1b1b" metalness={0.4} roughness={0.55} />
      </mesh>
      <mesh position={[engine[0] + 0.02, 0.18, -(armZ + 0.08)]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.14, 8]} />
        <Metal color="#1b1b1b" metalness={0.4} roughness={0.55} />
      </mesh>

      {spec.kit === "adventure" && (
        <group>
          <mesh position={[head[0] + 0.28, head[1] - 0.02, 0]} rotation={[0, 0, -0.55]}>
            <boxGeometry args={[0.28, 0.08, 0.2]} />
            <Paint color={paint} />
          </mesh>
          <mesh position={[head[0] + 0.18, head[1] + 0.16, 0]} rotation={[-0.15, 0, -0.45]}>
            <boxGeometry args={[0.22, 0.16, 0.2]} />
            <meshStandardMaterial color="#d5e4ee" transparent opacity={0.28} roughness={0.05} metalness={0.05} />
          </mesh>
          <mesh position={[spec.seatX - 0.42, spec.seatY + 0.02, 0]}>
            <boxGeometry args={[0.28, 0.025, 0.16]} />
            <Metal color="#9aa3ad" />
          </mesh>
          <mesh position={[engine[0], spec.sump - 0.04, 0]}>
            <boxGeometry args={[0.42, 0.025, 0.18]} />
            <Metal color="#5c636c" roughness={0.45} />
          </mesh>
        </group>
      )}

      {spec.kit === "sport" && (
        <group>
          <mesh position={[head[0] + 0.32, head[1] - 0.08, 0]} rotation={[0, 0, -0.35]} scale={[0.42, 0.2, 0.2]}>
            <sphereGeometry args={[1, 16, 12]} />
            <Paint color={paint} />
          </mesh>
          <mesh position={[head[0] + 0.22, head[1] + 0.08, 0]} rotation={[-0.2, 0, -0.5]}>
            <boxGeometry args={[0.26, 0.12, 0.2]} />
            <meshStandardMaterial color="#e7f2f8" transparent opacity={0.22} roughness={0.04} />
          </mesh>
          <mesh position={[spec.seatX - 0.28, spec.seatY + 0.02, 0]} rotation={[0, 0, 0.35]} scale={[0.28, 0.1, 0.16]}>
            <sphereGeometry args={[1, 14, 10]} />
            <Paint color={paint} />
          </mesh>
          <mesh position={[engine[0], spec.sump - 0.02, 0]}>
            <boxGeometry args={[0.55, 0.04, 0.2]} />
            <Paint color={paint} />
          </mesh>
        </group>
      )}

      {spec.kit === "tourer" && (
        <group>
          <mesh position={[head[0] + 0.24, head[1] - 0.02, 0]} scale={[0.28, 0.16, 0.2]}>
            <sphereGeometry args={[1, 14, 10]} />
            <Paint color={paint} />
          </mesh>
          <mesh position={[head[0] + 0.16, head[1] + 0.2, 0]} rotation={[-0.25, 0, -0.2]}>
            <boxGeometry args={[0.28, 0.22, 0.24]} />
            <meshStandardMaterial color="#d7e6ef" transparent opacity={0.26} roughness={0.05} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[spec.seatX - 0.05, spec.seatY - 0.12, side * 0.22]}>
              <boxGeometry args={[0.28, 0.22, 0.12]} />
              <Metal color="#1c2128" roughness={0.5} metalness={0.4} />
            </mesh>
          ))}
          <mesh position={[spec.seatX - 0.34, spec.seatY + 0.08, 0]}>
            <boxGeometry args={[0.2, 0.18, 0.2]} />
            <Metal color="#1c2128" roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      )}

      {spec.kit === "electric" && (
        <mesh position={[engine[0], spec.sump - 0.01, 0]} scale={[0.55, 0.08, 0.18]}>
          <sphereGeometry args={[1, 12, 8]} />
          <Paint color={paint} />
        </mesh>
      )}

      {(spec.kit === "adventure" || spec.kit === "tourer") &&
        [1, -1].map((side) => (
          <group key={side}>
            <Strut
              a={[bar[0], bar[1], side * spec.barHalf * 0.65]}
              b={[bar[0] - 0.02, bar[1] + 0.08, side * (spec.barHalf * 0.85)]}
              radius={0.008}
              color="#888"
            />
            <mesh position={[bar[0] - 0.04, bar[1] + 0.1, side * (spec.barHalf * 0.9)]}>
              <boxGeometry args={[0.07, 0.045, 0.02]} />
              <Metal color="#e7ebf0" roughness={0.12} />
            </mesh>
          </group>
        ))}
    </group>
  )
}
