import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import gsap from "gsap"
import { Observer } from "gsap/Observer"
import { FILTERS } from "../data/bikesData.js"
import { isDarkPaint, resolveFeedAccent, resolveFeedBg } from "../lib/colorContrast.js"
import { useCatalogue } from "../hooks/useCatalogue.js"
import BikeStage from "../components/BikeStage.jsx"
import StoreHUD from "../components/StoreHUD.jsx"
import CartDrawer from "../components/CartDrawer.jsx"
import TestRideModal from "../components/TestRideModal.jsx"

gsap.registerPlugin(Observer)

function useMobile() {
  const query = "(max-width: 767px)"
  const [mobile, setMobile] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMobile(media.matches)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  return mobile
}

function RollingWord({ text }) {
  const previous = useRef(text)
  const outRef = useRef(null)
  const inRef = useRef(null)
  const [outgoing, setOutgoing] = useState(null)

  useLayoutEffect(() => {
    if (previous.current === text) return
    setOutgoing(previous.current)
    previous.current = text
  }, [text])

  useLayoutEffect(() => {
    if (!outgoing || !outRef.current || !inRef.current) return undefined
    const tween = gsap.timeline({ onComplete: () => setOutgoing(null) })
    gsap.set(inRef.current, { yPercent: 100 })
    tween.to(outRef.current, { yPercent: -100, duration: 0.85, ease: "power3.inOut" }, 0)
    tween.to(inRef.current, { yPercent: 0, duration: 0.85, ease: "power3.inOut" }, 0)
    return () => tween.kill()
  }, [outgoing, text])

  return (
    <div className="mega-mask" aria-hidden="true">
      <div className="mega-window">
        {outgoing ? (
          <span ref={outRef} className="mega-word">
            {outgoing}
          </span>
        ) : null}
        <span ref={inRef} className="mega-word">
          {text}
        </span>
      </div>
    </div>
  )
}

function ThemeLayer() {
  return (
    <div className="theme-layer" aria-hidden="true">
      <div className="spotlight" />
      <div className="vignette" />
      <div className="grain" />
    </div>
  )
}

export default function Storefront() {
  const mobile = useMobile()
  const [searchParams, setSearchParams] = useSearchParams()
  const { store, bikes } = useCatalogue()
  const [filter, setFilter] = useState("ALL")
  const [index, setIndex] = useState(0)
  const [paintIndex, setPaintIndex] = useState(0)
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [testRideOpen, setTestRideOpen] = useState(false)
  const [rides, setRides] = useState({})
  const [addedKey, setAddedKey] = useState(null)
  const [busy, setBusy] = useState(true)

  const list = useMemo(
    () => (filter === "ALL" ? bikes : bikes.filter((bike) => bike.category === filter)),
    [filter, bikes],
  )
  const safeIndex = Math.min(index, Math.max(list.length - 1, 0))
  const bike = list[safeIndex] || bikes[0]
  const paint = bike?.colors?.[Math.min(paintIndex, (bike?.colors?.length || 1) - 1)]

  const isAnimating = useRef(true)
  const colorBusy = useRef(false)
  const directionRef = useRef(1)
  const gestureRef = useRef({ dragging: false })
  const cartOpenRef = useRef(false)
  const testRideRef = useRef(false)
  const indexRef = useRef(safeIndex)
  const listRef = useRef(list)
  const paintIndexRef = useRef(paintIndex)
  const bikeRef = useRef(bike)
  const generation = useRef(0)
  cartOpenRef.current = cartOpen
  testRideRef.current = testRideOpen
  indexRef.current = safeIndex
  listRef.current = list
  paintIndexRef.current = paintIndex
  bikeRef.current = bike

  useEffect(() => {
    if (safeIndex !== index) setIndex(safeIndex)
  }, [safeIndex, index])

  useEffect(() => {
    const bikeId = searchParams.get("bike")
    if (!bikeId || !bikes.length) return
    const found = bikes.findIndex((item) => item.id === bikeId)
    if (found < 0) return
    setFilter("ALL")
    setPaintIndex(0)
    setIndex(found)
    setSearchParams({}, { replace: true })
  }, [bikes, searchParams, setSearchParams])

  useEffect(() => {
    if (!bike?.colors?.length) return
    if (paintIndex > bike.colors.length - 1) setPaintIndex(0)
  }, [bike, paintIndex])

  const unlock = useCallback(() => {
    isAnimating.current = false
    setBusy(false)
  }, [])

  const armSafety = useCallback(() => {
    const ticket = ++generation.current
    window.setTimeout(() => {
      if (generation.current === ticket && isAnimating.current) unlock()
    }, 3400)
  }, [unlock])

  useEffect(() => {
    armSafety()
  }, [armSafety])

  useEffect(() => {
    if (!bike || !paint) return
    document.title = `${bike.name} — ${store.title} ${store.mark}`
    // Feed theme: keep UI accent readable on near-black paints; lift bg if paint blends in.
    const accent = resolveFeedAccent(paint.hex, bike.theme.accent)
    const bg = resolveFeedBg(paint.hex, bike.theme.bg)
    gsap.to(document.documentElement, {
      "--bg-color": bg,
      "--accent-color": accent,
      "--text-color": bike.theme.text,
      "--card-bg": bike.card,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    })
  }, [bike, paint, store])

  const goTo = useCallback(
    (nextIndex, dir) => {
      const currentList = listRef.current
      if (isAnimating.current || currentList.length < 2) return
      const wrapped = (nextIndex + currentList.length) % currentList.length
      if (wrapped === indexRef.current) return
      directionRef.current = dir
      isAnimating.current = true
      setBusy(true)
      setPaintIndex(0)
      setIndex(wrapped)
      armSafety()
    },
    [armSafety],
  )

  const shiftPaint = useCallback((dir) => {
    const current = bikeRef.current
    if (!current?.colors?.length || colorBusy.current || isAnimating.current) return
    if (current.colors.length < 2) return
    colorBusy.current = true
    const next = (paintIndexRef.current + dir + current.colors.length) % current.colors.length
    setPaintIndex(next)
    window.setTimeout(() => {
      colorBusy.current = false
    }, 420)
  }, [])

  useEffect(() => {
    const blocked = (self) => {
      if (cartOpenRef.current || testRideRef.current) return true
      const target = self?.event?.target
      return target instanceof Element && !!target.closest("[data-ui]")
    }

    const observer = Observer.create({
      target: window,
      type: "wheel,touch,pointer",
      tolerance: 36,
      lockAxis: true,
      // Vertical feed: next / previous bike
      onDown: (self) => {
        if (blocked(self)) return
        goTo(indexRef.current + 1, 1)
      },
      onUp: (self) => {
        if (blocked(self)) return
        goTo(indexRef.current - 1, -1)
      },
      // Horizontal feed: paint variants
      onLeft: (self) => {
        if (blocked(self) || gestureRef.current.dragging) return
        shiftPaint(1)
      },
      onRight: (self) => {
        if (blocked(self) || gestureRef.current.dragging) return
        shiftPaint(-1)
      },
    })

    const onKey = (event) => {
      if (event.key === "Escape") {
        setCartOpen(false)
        setTestRideOpen(false)
        return
      }
      if (cartOpenRef.current || testRideRef.current) return
      if (event.key === "ArrowDown") {
        event.preventDefault()
        goTo(indexRef.current + 1, 1)
      }
      if (event.key === "ArrowUp") {
        event.preventDefault()
        goTo(indexRef.current - 1, -1)
      }
      if (event.key === "ArrowRight") {
        event.preventDefault()
        shiftPaint(1)
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        shiftPaint(-1)
      }
    }

    window.addEventListener("keydown", onKey)
    return () => {
      observer.kill()
      window.removeEventListener("keydown", onKey)
    }
  }, [goTo, shiftPaint])

  const applyFilter = (next) => {
    if (isAnimating.current || !bike) return
    const nextList = next === "ALL" ? bikes : bikes.filter((item) => item.category === next)
    const found = nextList.findIndex((item) => item.id === bike.id)
    const nextIndex = found >= 0 ? found : 0
    const sameBike = nextList[nextIndex]?.id === bike.id
    if (!sameBike) {
      directionRef.current = 1
      isAnimating.current = true
      setBusy(true)
      setPaintIndex(0)
      armSafety()
    }
    setFilter(next)
    setIndex(nextIndex)
  }

  const addToGarage = () => {
    if (!bike || !paint) return
    const key = `${bike.id}:${paint.hex}`
    setCart((items) => {
      const existing = items.findIndex((item) => item.bikeId === bike.id && item.colorHex === paint.hex)
      if (existing >= 0) {
        return items.map((item, itemIndex) =>
          itemIndex === existing ? { ...item, qty: item.qty + 1 } : item,
        )
      }
      return [
        ...items,
        {
          uid: crypto.randomUUID(),
          bikeId: bike.id,
          name: bike.name,
          colorName: paint.name,
          colorHex: paint.hex,
          price: bike.priceNumeric,
          qty: 1,
        },
      ]
    })
    setAddedKey(key)
    window.setTimeout(() => {
      setAddedKey((current) => (current === key ? null : current))
    }, 1200)
  }

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

  if (!bike || !paint) {
    return (
      <main className="store-root empty-store">
        <p>No motorcycles in the catalogue.</p>
      </main>
    )
  }

  return (
    <main className="store-root">
      <ThemeLayer />
      <RollingWord text={bike.codename} />
      <BikeStage
        bike={bike}
        paint={paint.hex}
        accent={resolveFeedAccent(paint.hex, bike.theme.accent)}
        darkPaint={isDarkPaint(paint.hex)}
        mobile={mobile}
        directionRef={directionRef}
        gestureRef={gestureRef}
        lockedRef={isAnimating}
        onSettled={unlock}
      />
      <StoreHUD
        store={store}
        filters={FILTERS}
        filter={filter}
        bike={bike}
        index={safeIndex}
        count={list.length}
        paintIndex={Math.min(paintIndex, bike.colors.length - 1)}
        busy={busy}
        cartCount={cartCount}
        added={addedKey === `${bike.id}:${paint.hex}`}
        booked={!!rides[bike.id]}
        onFilter={applyFilter}
        onPrevBike={() => goTo(safeIndex - 1, -1)}
        onNextBike={() => goTo(safeIndex + 1, 1)}
        onPrevColor={() => shiftPaint(-1)}
        onNextColor={() => shiftPaint(1)}
        onSelect={(dot) => goTo(dot, dot > safeIndex ? 1 : -1)}
        onPaint={setPaintIndex}
        onAdd={addToGarage}
        onBook={() => setTestRideOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />
      <TestRideModal
        open={testRideOpen}
        bike={bike}
        color={paint}
        onClose={() => setTestRideOpen(false)}
        onConfirm={() => setRides((current) => ({ ...current, [bike.id]: true }))}
      />
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onQty={(uid, qty) =>
          setCart((items) => items.map((item) => (item.uid === uid ? { ...item, qty } : item)))
        }
        onRemove={(uid) => setCart((items) => items.filter((item) => item.uid !== uid))}
      />
    </main>
  )
}
