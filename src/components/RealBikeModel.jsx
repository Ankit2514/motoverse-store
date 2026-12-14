import { Component, useEffect, useLayoutEffect, useMemo } from "react"
import { useGLTF } from "@react-three/drei"
import { useThree } from "@react-three/fiber"
import { KTX2Loader } from "three-stdlib"
import * as THREE from "three"
import { isDarkPaint, resolveStagePaint } from "../lib/colorContrast.js"

/**
 * GLB SLOT
 * Drop a file in public/models/, then set modelPath on the bike:
 *   modelPath: "/models/sport-bike.glb"
 * Name the swatch material Bike_Paint when authoring assets.
 * If no Bike_Paint exists, body/fairing/tank materials are recolored.
 * A missing file falls back to <ProceduralBike /> via BikeStage.
 */

const DEFAULT_OFFSET_Y = -0.65
const BASIS_PATH = "https://cdn.jsdelivr.net/gh/pmndrs/drei-assets@master/basis/"

let sharedKtx2 = null

function getKtx2Loader(gl) {
  if (!sharedKtx2) {
    sharedKtx2 = new KTX2Loader()
    sharedKtx2.setTranscoderPath(BASIS_PATH)
  }
  sharedKtx2.detectSupport(gl)
  return sharedKtx2
}

export function extendGltfLoader(gl) {
  return (loader) => {
    loader.setKTX2Loader(getKtx2Loader(gl))
  }
}

export function preloadModel(url) {
  if (!url) return
  try {
    useGLTF.preload(url, true)
  } catch {
    /* preload is best-effort */
  }
}

function fitMotorcycle(object) {
  object.position.set(0, 0, 0)
  object.rotation.set(0, 0, 0)
  object.scale.set(1, 1, 1)
  object.updateMatrixWorld(true)

  const box = new THREE.Box3()
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()

  const measure = () => {
    box.setFromObject(object)
    box.getSize(size)
    box.getCenter(center)
    return { size, center, box }
  }

  let measured = measure()
  if (measured.size.z > measured.size.x) object.rotation.y = Math.PI / 2
  object.updateMatrixWorld(true)
  measured = measure()
  const maxDim = Math.max(measured.size.x, measured.size.y, measured.size.z) || 1
  object.scale.setScalar(3.2 / maxDim)
  object.updateMatrixWorld(true)
  measured = measure()
  object.position.sub(measured.center)
  object.updateMatrixWorld(true)
  measured = measure()
  object.position.y -= measured.box.min.y
}

function materialLooksPaintable(node, material) {
  const label = `${material.name || ""} ${node.name || ""}`.toLowerCase()
  if (/bike_paint|paint/.test(label)) return true
  if (/body|fairing|tank|fender|cowling|panel|shell|cover|hull|cowl|side|tail|nose|plastic/.test(label)) {
    return true
  }
  if (
    /tire|tyre|rubber|wheel|rim|spoke|disc|rotor|chrome|glass|lamp|light|emissive|seat|leather|exhaust|engine|motor|brake|caliper|fork|frame|chain|sprocket|mirror|grip|carbon_matte_black/.test(
      label,
    )
  ) {
    return false
  }
  if (!material.color) return false
  const { r, g, b } = material.color
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const saturation = max === 0 ? 0 : (max - min) / max
  // Recolor pale body panels / pearl whites on CC0 kits that lack Bike_Paint.
  if (max > 0.55 && saturation < 0.35) return true
  if (saturation > 0.2 && max > 0.25) return true
  return false
}

function tintPaint(object, paint) {
  const marked = []
  object.traverse((node) => {
    if (!node.isMesh || !node.material) return
    const materials = Array.isArray(node.material) ? node.material : [node.material]
    materials.forEach((material, index) => {
      if (!material) return
      if (!materialLooksPaintable(node, material)) return
      marked.push({ node, material, index })
    })
  })

  const targets = marked.length
    ? marked
    : (() => {
        // Last resort: tint the single largest mesh material.
        let best = null
        let bestArea = 0
        object.traverse((node) => {
          if (!node.isMesh || !node.geometry || !node.material) return
          if (!node.geometry.boundingSphere) node.geometry.computeBoundingSphere()
          const area = (node.geometry.boundingSphere?.radius || 0) ** 2
          if (area <= bestArea) return
          const material = Array.isArray(node.material) ? node.material[0] : node.material
          if (!material?.color) return
          best = { node, material, index: 0 }
          bestArea = area
        })
        return best ? [best] : []
      })()

  const stagePaint = resolveStagePaint(paint)
  const dark = isDarkPaint(paint)

  targets.forEach(({ node, material, index }) => {
    let paintMat = material.userData.paintMat
    if (!paintMat) {
      paintMat = material.clone()
      paintMat.name = material.name || "Bike_Paint"
      material.userData.paintMat = paintMat
      paintMat.userData.paintMat = paintMat
      if (Array.isArray(node.material)) node.material[index] = paintMat
      else node.material = paintMat
    }
    paintMat.color.set(stagePaint)
    // Dark bodywork needs clearer specular response so edges read on dark themes.
    if ("roughness" in paintMat) paintMat.roughness = dark ? Math.min(paintMat.roughness ?? 0.45, 0.38) : paintMat.roughness
    if ("metalness" in paintMat) paintMat.metalness = dark ? Math.max(paintMat.metalness ?? 0.4, 0.55) : paintMat.metalness
    if ("envMapIntensity" in paintMat) paintMat.envMapIntensity = dark ? 1.35 : paintMat.envMapIntensity ?? 1.05
    paintMat.needsUpdate = true
  })
}

function GlbModel({ bike, paint, modelUrl, skipTint = false }) {
  const gl = useThree((state) => state.gl)
  const extendLoader = useMemo(() => extendGltfLoader(gl), [gl])
  const { scene } = useGLTF(modelUrl, true, true, extendLoader)
  // Deep clone the graph; geometry/textures stay shared with the useGLTF cache.
  const clone = useMemo(() => scene.clone(true), [scene])

  useEffect(
    () => () => {
      // Only dispose paint clones we created — never the shared GLTF resources.
      clone.traverse((node) => {
        if (!node.isMesh || !node.material) return
        const materials = Array.isArray(node.material) ? node.material : [node.material]
        materials.forEach((material) => {
          const paintMat = material?.userData?.paintMat
          if (paintMat && paintMat !== material) paintMat.dispose?.()
        })
      })
    },
    [clone],
  )

  // Expensive fit + material prep only when the clone or stage transform changes — not on paint.
  useLayoutEffect(() => {
    fitMotorcycle(clone)
    clone.scale.multiplyScalar(bike.modelScale ?? 1)
    clone.rotation.y += bike.modelRotationY ?? 0
    const nudge = (bike.modelOffsetY ?? DEFAULT_OFFSET_Y) - DEFAULT_OFFSET_Y
    clone.position.y += nudge
    clone.traverse((node) => {
      if (!node.isMesh) return
      // Canvas uses ContactShadows, not a shadow map — skip cast/receive work.
      node.castShadow = false
      node.receiveShadow = false
      if (node.material) {
        const materials = Array.isArray(node.material) ? node.material : [node.material]
        materials.forEach((material) => {
          if (!material) return
          material.envMapIntensity = material.envMapIntensity ?? 1.05
        })
      }
    })
  }, [clone, bike.modelScale, bike.modelRotationY, bike.modelOffsetY])

  // Paint swaps only recolor — never re-fit the mesh.
  useLayoutEffect(() => {
    if (skipTint) return
    tintPaint(clone, paint)
  }, [clone, paint, skipTint])

  return <primitive object={clone} />
}

export class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false, message: "" }
  }

  static getDerivedStateFromError(error) {
    return { failed: true, message: String(error?.message || error) }
  }

  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false, message: "" })
    }
  }

  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

export default function RealBikeModel({ bike, paint, modelUrl, skipTint = false }) {
  if (!modelUrl) return null
  return <GlbModel bike={bike} paint={paint} modelUrl={modelUrl} skipTint={skipTint} />
}
