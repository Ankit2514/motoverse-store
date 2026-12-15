import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react"
import { BRANDS, formatINR, groupBikesByBrand } from "../data/bikesData.js"
import { useCatalogue } from "../hooks/useCatalogue.js"

export default function BrandsPage() {
  const navigate = useNavigate()
  const { store, bikes } = useCatalogue()
  const [activeBrand, setActiveBrand] = useState("ALL")

  useEffect(() => {
    document.title = `Brands — ${store.title}`
    document.body.classList.add("brands-mode")
    return () => document.body.classList.remove("brands-mode")
  }, [store.title])

  const groups = useMemo(() => groupBikesByBrand(bikes), [bikes])
  const visible = useMemo(
    () => (activeBrand === "ALL" ? groups : groups.filter((group) => group.brand.id === activeBrand)),
    [groups, activeBrand],
  )
  const brandFilters = useMemo(() => {
    const present = new Set(groups.map((group) => group.brand.id))
    return BRANDS.filter((brand) => present.has(brand.id))
  }, [groups])

  const openBike = (bikeId) => {
    navigate(`/?bike=${encodeURIComponent(bikeId)}`)
  }

  return (
    <div className="brands-page">
      <header className="brands-top">
        <div className="brands-top-copy">
          <Link to="/" className="brands-back">
            <ArrowLeft size={16} />
            3D Storefront
          </Link>
          <p className="brands-kicker">{store.title} · India</p>
          <h1>Brands</h1>
          <p>
            Explore the Motoverse fleet the way the Indian market shops — marque first, then the machines under each
            badge.
          </p>
        </div>
        <div className="brands-stats">
          <div>
            <strong>{brandFilters.length}</strong>
            <span>Marques</span>
          </div>
          <div>
            <strong>{bikes.length}</strong>
            <span>Machines</span>
          </div>
        </div>
      </header>

      <nav className="brands-filters" aria-label="Filter by brand">
        <button
          type="button"
          className={activeBrand === "ALL" ? "brands-chip is-active" : "brands-chip"}
          onClick={() => setActiveBrand("ALL")}
        >
          All brands
        </button>
        {brandFilters.map((brand) => (
          <button
            key={brand.id}
            type="button"
            className={activeBrand === brand.id ? "brands-chip is-active" : "brands-chip"}
            style={{ "--brand-accent": brand.accent }}
            onClick={() => setActiveBrand(brand.id)}
          >
            {brand.name}
          </button>
        ))}
      </nav>

      <div className="brands-feed">
        {visible.map(({ brand, bikes: fleet }) => (
          <section
            key={brand.id}
            id={`brand-${brand.id}`}
            className="brand-block"
            style={{
              "--brand-accent": brand.accent,
              "--brand-bg": brand.bg,
            }}
          >
            <header className="brand-block-head">
              <div>
                <p className="brand-block-short">{brand.short}</p>
                <h2>{brand.name}</h2>
                <p>{brand.tagline}</p>
              </div>
              <p className="brand-origin">
                <MapPin size={14} />
                {brand.origin}
              </p>
            </header>

            <div className="brand-fleet">
              {fleet.map((bike) => (
                <article key={bike.id} className="brand-bike-card">
                  <button type="button" className="brand-bike-media" onClick={() => openBike(bike.id)}>
                    {bike.image ? (
                      <img src={bike.image} alt="" loading="lazy" />
                    ) : (
                      <div className="brand-bike-fallback" style={{ background: bike.bg }} />
                    )}
                    <span className="brand-bike-wash" style={{ background: bike.accent }} />
                  </button>
                  <div className="brand-bike-copy">
                    <p className="brand-bike-family">{bike.family}</p>
                    <h3>{bike.name}</h3>
                    <p className="brand-bike-tag">{bike.tagline}</p>
                    <div className="brand-bike-meta">
                      <span>{formatINR(bike.priceNumeric)}</span>
                      <span>{bike.category}</span>
                      <span>{bike.power}</span>
                    </div>
                    <button type="button" className="brand-bike-cta" onClick={() => openBike(bike.id)}>
                      Open in 3D
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
