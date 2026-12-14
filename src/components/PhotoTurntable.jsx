import { useEffect, useRef, useState } from "react"
import { resolveModelUrls } from "../lib/modelAssets.js"

const DEFAULT_SPIN_SPEED = 0.42

/**
 * 2D cutout sequence viewer — same feed gestures as the 3D stage:
 * auto-spin through frames, drag horizontally to scrub.
 * Prefer transparent PNG/WebP frames ordered around the bike.
 */
export default function PhotoTurntable({
  photos = [],
  spinSpeed = DEFAULT_SPIN_SPEED,
  accent,
  gestureRef,
  lockedRef,
  onSettled,
}) {
  const ids = photos.map((photo) => photo.id).filter(Boolean)
  const idsKey = ids.join("|")
  const [urls, setUrls] = useState([])
  const [frame, setFrame] = useState(0)
  const [ready, setReady] = useState(false)
  const drag = useRef(null)
  const frameRef = useRef(0)
  const settledRef = useRef(onSettled)
  settledRef.current = onSettled

  useEffect(() => {
    let live = true
    setReady(false)
    setUrls([])
    frameRef.current = 0
    setFrame(0)
    ;(async () => {
      try {
        const resolved = await resolveModelUrls(idsKey ? idsKey.split("|") : [])
        if (!live) return
        setUrls(resolved)
        setReady(true)
        settledRef.current?.()
      } catch {
        if (!live) return
        setUrls([])
        setReady(true)
        settledRef.current?.()
      }
    })()
    return () => {
      live = false
    }
  }, [idsKey])

  useEffect(() => {
    if (!ready || urls.length < 2) return undefined
    const speed = Number.isFinite(Number(spinSpeed)) ? Number(spinSpeed) : DEFAULT_SPIN_SPEED
    const fps = Math.max(4, speed * 14)
    const id = window.setInterval(() => {
      if (lockedRef?.current || drag.current) return
      frameRef.current = (frameRef.current + 1) % urls.length
      setFrame(frameRef.current)
    }, 1000 / fps)
    return () => window.clearInterval(id)
  }, [ready, urls.length, spinSpeed, lockedRef])

  const onDown = (event) => {
    if (lockedRef?.current || urls.length < 2) return
    event.preventDefault()
    const element = event.currentTarget
    if (element?.setPointerCapture && event.pointerId != null) {
      try {
        element.setPointerCapture(event.pointerId)
      } catch {
        /* already released */
      }
    }
    if (gestureRef?.current) gestureRef.current.dragging = true
    drag.current = { x: event.clientX, frame: frameRef.current }
  }

  const onMove = (event) => {
    if (!drag.current || lockedRef?.current || urls.length < 2) return
    const delta = event.clientX - drag.current.x
    const steps = Math.round(delta / 14)
    if (!steps) return
    const next = ((drag.current.frame + steps) % urls.length + urls.length) % urls.length
    frameRef.current = next
    setFrame(next)
  }

  const onUp = () => {
    if (!drag.current) return
    drag.current = null
    window.setTimeout(() => {
      if (gestureRef?.current) gestureRef.current.dragging = false
    }, 140)
  }

  const src = urls[frame] || urls[0] || null

  return (
    <div
      className="photo-turntable"
      style={{ "--photo-glow": accent }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="img"
      aria-label="Motorcycle photo turntable"
    >
      <div className="photo-turntable-glow" aria-hidden="true" />
      {!ready || !src ? (
        <div className="photo-turntable-loading" aria-hidden="true" />
      ) : (
        <img className="photo-turntable-img" src={src} alt="" draggable={false} decoding="async" />
      )}
      {urls.length > 1 ? (
        <p className="photo-turntable-meta" aria-hidden="true">
          {frame + 1}/{urls.length}
        </p>
      ) : null}
    </div>
  )
}
