import { useLayoutEffect, useRef } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gauge,
  ShoppingBag,
  Weight,
  Zap,
} from "lucide-react"
import { formatINR } from "../data/bikesData.js"

export default function StoreHUD({
  store,
  filters,
  filter,
  bike,
  index,
  count,
  paintIndex,
  busy,
  cartCount,
  added,
  booked,
  onFilter,
  onPrevBike,
  onNextBike,
  onPrevColor,
  onNextColor,
  onSelect,
  onPaint,
  onAdd,
  onBook,
  onOpenCart,
}) {
  const infoRef = useRef(null)
  const actionRef = useRef(null)
  const paint = bike.colors[paintIndex] ?? bike.colors[0]
  const colorCount = bike.colors.length

  useLayoutEffect(() => {
    const nodes = [infoRef.current, actionRef.current].filter(Boolean)
    const tween = gsap.fromTo(
      nodes,
      { autoAlpha: 0, y: 16 },
      { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.22, ease: "power2.out", stagger: 0.05 },
    )
    return () => tween.kill()
  }, [bike.id])

  return (
    <div className="hud">
      <header className="topbar" data-ui>
        <div className="topbar-row">
          <div className="brand">
            <span className="logo-mark" aria-hidden="true" />
            <p className="wordmark">
              {store.title}
              <span>{store.mark}</span>
            </p>
          </div>
          <div className="top-actions">
            <Link to="/brands" className="nav-text-link" data-ui>
              Brands
            </Link>
            <button type="button" className="cart-btn" onClick={onOpenCart} aria-label="Open garage">
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </button>
          </div>
        </div>
        <nav className="filters" aria-label="Categories">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              className={item === filter ? "filter is-active" : "filter"}
              onClick={() => onFilter(item)}
              disabled={busy}
            >
              {item}
            </button>
          ))}
        </nav>
      </header>

      <button
        type="button"
        className="arrow left"
        onClick={onPrevColor}
        disabled={busy || colorCount < 2}
        aria-label="Previous paint color"
        data-ui
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        className="arrow right"
        onClick={onNextColor}
        disabled={busy || colorCount < 2}
        aria-label="Next paint color"
        data-ui
      >
        <ChevronRight size={20} />
      </button>

      <div className="bike-arrows" data-ui>
        <button
          type="button"
          className="arrow vertical"
          onClick={onPrevBike}
          disabled={busy || count < 2}
          aria-label="Previous motorcycle"
        >
          <ChevronUp size={18} />
        </button>
        <button
          type="button"
          className="arrow vertical"
          onClick={onNextBike}
          disabled={busy || count < 2}
          aria-label="Next motorcycle"
        >
          <ChevronDown size={18} />
        </button>
      </div>

      <div className="hud-bottom">
        <div ref={infoRef} className="hud-info" data-ui>
          <p className="eyebrow">
            {bike.brandName ? `${bike.brandName} · ` : ""}
            {bike.family}
          </p>
          <h1 className="bike-name">{bike.name}</h1>
          <p className="tagline">{bike.tagline}</p>
          <div className="specs">
            {bike.specs.map((spec, specIndex) => {
              const Icon = [Zap, Weight, Gauge][specIndex] ?? Gauge
              return (
                <div className="spec" key={spec.label}>
                  <Icon size={14} />
                  <div>
                    <b>{spec.value}</b>
                    <small>{spec.label}</small>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="hud-nav" data-ui>
          <div className="progress">
            <span className="count">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <div className="dots" role="tablist" aria-label="Motorcycles">
              {Array.from({ length: count }, (_, dot) => (
                <button
                  key={dot}
                  type="button"
                  className={dot === index ? "dot is-active" : "dot"}
                  onClick={() => onSelect(dot)}
                  disabled={busy}
                  aria-label={`Show motorcycle ${dot + 1} of ${count}`}
                />
              ))}
            </div>
          </div>
          <p className="hint hint-stack">
            <span>
              <ChevronUp size={11} /> Scroll bikes <ChevronDown size={11} />
            </span>
            <span>
              <ChevronLeft size={11} /> Swipe colors <ChevronRight size={11} />
            </span>
          </p>
        </div>

        <div ref={actionRef} className="hud-actions" data-ui>
          <p className="price">{formatINR(bike.priceNumeric)}</p>
          <div className="color-row">
            <div className="swatches" role="listbox" aria-label="Paint">
              {bike.colors.map((color, colorIndex) => (
                <button
                  key={`${color.name}-${color.hex}`}
                  type="button"
                  className={colorIndex === paintIndex ? "swatch is-active" : "swatch"}
                  style={{ background: color.hex }}
                  onClick={() => onPaint(colorIndex)}
                  disabled={busy}
                  aria-label={color.name}
                  aria-selected={colorIndex === paintIndex}
                />
              ))}
            </div>
            <span className="color-name">{paint.name}</span>
          </div>
          <div className="cta-row">
            <button type="button" className="cta" onClick={onAdd}>
              {added ? "Added" : "Add to Garage"}
            </button>
            <button type="button" className={booked ? "ghost is-booked" : "ghost"} onClick={onBook}>
              {booked && <Check size={14} />}
              {booked ? "Ride Booked" : "Book Test Ride"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
