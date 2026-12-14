import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

/**
 * Real-bike photo feed layer.
 * Vertical bike changes crossfade + rise.
 * Horizontal paint changes slide and recolor the wash.
 */
export default function BikePhotoFeed({ bike, paint, paintDir = 0, soft = false }) {
  const rootRef = useRef(null)
  const frameRef = useRef(null)
  const imgRef = useRef(null)
  const washRef = useRef(null)
  const previousBike = useRef(bike.id)
  const previousPaint = useRef(paint.hex)

  const src = paint.image || bike.image

  useLayoutEffect(() => {
    if (!rootRef.current || !frameRef.current || !imgRef.current) return undefined

    const bikeChanged = previousBike.current !== bike.id
    const paintChanged = previousPaint.current !== paint.hex
    previousBike.current = bike.id
    previousPaint.current = paint.hex

    gsap.killTweensOf([frameRef.current, imgRef.current, washRef.current, rootRef.current])

    if (washRef.current) {
      gsap.to(washRef.current, {
        backgroundColor: paint.hex,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
      })
    }

    if (bikeChanged) {
      const tl = gsap.timeline()
      tl.fromTo(
        frameRef.current,
        { autoAlpha: 0, yPercent: 18, scale: 1.04 },
        { autoAlpha: 1, yPercent: 0, scale: 1, duration: 0.85, ease: "power3.out" },
      )
      tl.fromTo(
        imgRef.current,
        { scale: 1.12, filter: "saturate(0.7) brightness(0.85)" },
        { scale: 1, filter: "saturate(1) brightness(1)", duration: 1.05, ease: "power2.out" },
        0,
      )
      return () => tl.kill()
    }

    if (paintChanged) {
      const dir = paintDir || 1
      const tl = gsap.timeline()
      tl.fromTo(
        frameRef.current,
        { xPercent: 12 * dir, autoAlpha: 0.55 },
        { xPercent: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out" },
      )
      tl.fromTo(
        imgRef.current,
        { scale: 1.05 },
        { scale: 1, duration: 0.7, ease: "power2.out" },
        0,
      )
      return () => tl.kill()
    }

    return undefined
  }, [bike.id, paint.hex, paint.image, bike.image, paintDir, src])

  if (!src) return null

  return (
    <div className={soft ? "photo-feed is-soft" : "photo-feed"} ref={rootRef} aria-hidden="true">
      <div className="photo-frame" ref={frameRef}>
        <img ref={imgRef} className="photo-img" src={src} alt="" draggable={false} />
        <div className="photo-wash" ref={washRef} style={{ backgroundColor: paint.hex }} />
        <div className="photo-vignette" />
      </div>
    </div>
  )
}
