import { Component, useLayoutEffect, useMemo } from "react"
import { useGLTF } from "@react-three/drei"
import { useThree } from "@react-three/fiber"
import { KTX2Loader } from "three-stdlib"
import * as THREE from "three"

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

function fitMotorcycle(object) {
  object.position.set(0, 0, 0)
  object.rotation.set(0, 0, 0)
  object.scale.set(1, 1, 1)
  object.updateMatrixWorld(true)

  const measure = () => {
    const box = new THREE.Box3().setFromObject(object)
    return {
      box,
      size: box.getSize(new THREE.Vector3()),
      center: box.getCenter(new THREE.Vector3()),
    }
  }

  let { size } = measure()
  if (size.z > size.x) object.rotation.y = Math.PI / 2
  object.updateMatrixWorld(true)
  ;({ size } = measure())
  const maxDim = Math.max(size.x, size.y, size.z) || 1
  object.scale.setScalar(3.2 / maxDim)
  object.updateMatrixWorld(true)
  const centered = measure()
  object.position.sub(centered.center)
  object.updateMatrixWorld(true)
  const grounded = measure()
  object.position.y -= grounded.box.min.y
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
    paintMat.color.set(paint)
    paintMat.needsUpdate = true
  })
}

function GlbModel({ bike, paint, modelUrl, skipTint = false }) {
  const gl = useThree((state) => state.gl)
  const extendLoader = useMemo(
    () => (loader) => {
      loader.setKTX2Loader(getKtx2Loader(gl))
    },
    [gl],
  )
  const { scene } = useGLTF(modelUrl, true, true, extendLoader)
  const clone = useMemo(() => scene.clone(true), [scene])

  useLayoutEffect(() => {
    fitMotorcycle(clone)
    clone.scale.multiplyScalar(bike.modelScale ?? 1)
    clone.rotation.y += bike.modelRotationY ?? 0
    const nudge = (bike.modelOffsetY ?? DEFAULT_OFFSET_Y) - DEFAULT_OFFSET_Y
    clone.position.y += nudge
    clone.traverse((node) => {
      if (!node.isMesh) return
      node.castShadow = true
      node.receiveShadow = true
      if (node.material) {
        const materials = Array.isArray(node.material) ? node.material : [node.material]
        materials.forEach((material) => {
          if (!material) return
          material.envMapIntensity = material.envMapIntensity ?? 1.1
        })
      }
    })
    if (!skipTint) tintPaint(clone, paint)
  }, [clone, bike.modelScale, bike.modelRotationY, bike.modelOffsetY, paint, skipTint])

  return <primitive object={clone} dispose={null} />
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
