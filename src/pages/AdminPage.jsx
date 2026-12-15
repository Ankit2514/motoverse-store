import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Box,
  Copy,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react"
import { logoutAdmin } from "../lib/adminAuth.js"
import {
  BRANDS,
  CATEGORIES,
  DEFAULT_MODELS,
  MODEL_KITS,
  PROFILES,
  createBlankBike,
  formatINR,
  normalizeBike,
  slugify,
} from "../data/bikesData.js"
import { useCatalogue } from "../hooks/useCatalogue.js"
import {
  deleteModelAsset,
  deleteModelAssets,
  formatBytes,
  putImageAssets,
  putModelAsset,
} from "../lib/modelAssets.js"

const TABS = [
  { id: "brand", label: "Brand" },
  { id: "fleet", label: "Fleet" },
  { id: "editor", label: "Bike editor" },
]

function kitIdForBike(bike) {
  if (bike.modelAssetId) return "upload"
  if (bike.procedural || !bike.modelPath) return "procedural"
  const known = MODEL_KITS.find((kit) => kit.path && kit.path === bike.modelPath)
  return known?.id || "custom"
}

function stageLabel(bike) {
  const photoFrames = bike.colors?.reduce((sum, color) => sum + (color.photos?.length || 0), 0) || 0
  if (photoFrames) return `${photoFrames} photo frame${photoFrames > 1 ? "s" : ""}`
  const colorUploads = bike.colors?.filter((color) => color.modelAssetId).length || 0
  if (colorUploads) return `${colorUploads} color GLB${colorUploads > 1 ? "s" : ""}`
  if (bike.modelAssetId) return "Uploaded GLB"
  if (bike.modelPath) return "Stock GLB"
  return "Procedural"
}

function GlbDropzone({ label, fileName, fileSize, busy, onUpload, onClear }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const pick = (file) => {
    if (!file || busy) return
    onUpload(file)
  }

  return (
    <div className={dragOver ? "glb-drop is-over" : "glb-drop"}>
      <div className="glb-drop-copy">
        <span className="glb-drop-icon" aria-hidden="true">
          <Upload size={16} />
        </span>
        <div>
          <strong>{label}</strong>
          {fileName ? (
            <p>
              {fileName} · {formatBytes(fileSize)}
            </p>
          ) : (
            <p>Drop a .glb / .gltf or browse</p>
          )}
        </div>
      </div>
      <div className="glb-drop-actions">
        <button type="button" className="admin-btn ghost" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? "Uploading…" : fileName ? "Replace" : "Upload"}
        </button>
        {fileName ? (
          <button type="button" className="icon-btn danger" disabled={busy} onClick={onClear} aria-label="Remove model">
            <Trash2 size={14} />
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
        hidden
        onChange={(event) => {
          pick(event.target.files?.[0])
          event.target.value = ""
        }}
      />
      <div
        className="glb-drop-hit"
        onDragEnter={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragOver(false)
          pick(event.dataTransfer.files?.[0])
        }}
      />
    </div>
  )
}

function PhotoDropzone({ label, photos = [], busy, onUpload, onRemove, onClear, onMove }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const pick = (fileList) => {
    if (!fileList?.length || busy) return
    onUpload([...fileList])
  }

  return (
    <div className={dragOver ? "glb-drop photo-drop is-over" : "glb-drop photo-drop"}>
      <div className="glb-drop-copy">
        <span className="glb-drop-icon" aria-hidden="true">
          <Upload size={16} />
        </span>
        <div>
          <strong>{label}</strong>
          <p>
            {photos.length
              ? `${photos.length} cutout frame${photos.length > 1 ? "s" : ""} · PNG / WebP preferred`
              : "Drop multiple no-background photos (orbit order)"}
          </p>
        </div>
      </div>
      <div className="glb-drop-actions">
        <button type="button" className="admin-btn ghost" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? "Uploading…" : photos.length ? "Add photos" : "Upload photos"}
        </button>
        {photos.length ? (
          <button type="button" className="icon-btn danger" disabled={busy} onClick={onClear} aria-label="Remove all photos">
            <Trash2 size={14} />
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".png,.webp,.jpg,.jpeg,image/png,image/webp,image/jpeg"
        multiple
        hidden
        onChange={(event) => {
          pick(event.target.files)
          event.target.value = ""
        }}
      />
      <div
        className="glb-drop-hit"
        onDragEnter={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragOver(false)
          pick(event.dataTransfer.files)
        }}
      />
      {photos.length ? (
        <ul className="photo-frame-list">
          {photos.map((photo, index) => (
            <li key={photo.id} className="photo-frame-row">
              <span className="photo-frame-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="photo-frame-name" title={photo.name}>
                {photo.name}
                <small>{formatBytes(photo.size)}</small>
              </span>
              <div className="photo-frame-actions">
                <button
                  type="button"
                  className="icon-btn"
                  disabled={busy || index === 0}
                  onClick={() => onMove(index, -1)}
                  aria-label="Move earlier in orbit"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  disabled={busy || index >= photos.length - 1}
                  onClick={() => onMove(index, 1)}
                  aria-label="Move later in orbit"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  className="icon-btn danger"
                  disabled={busy}
                  onClick={() => onRemove(index)}
                  aria-label="Remove photo"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function deepClone(bike) {
  return normalizeBike(JSON.parse(JSON.stringify(bike)))
}

export default function AdminPage() {
  const { store, bikes, save, reset } = useCatalogue()
  const [draftStore, setDraftStore] = useState(store)
  const [draftBikes, setDraftBikes] = useState(bikes)
  const [selectedId, setSelectedId] = useState(bikes[0]?.id || null)
  const [tab, setTab] = useState("fleet")
  const [notice, setNotice] = useState("")
  const [query, setQuery] = useState("")
  const [uploadingKey, setUploadingKey] = useState(null)

  useEffect(() => {
    document.title = `Admin — ${store.title}`
    document.documentElement.style.setProperty("--bg-color", "#0e1014")
    document.documentElement.style.setProperty("--accent-color", "#FF5A1F")
    document.documentElement.style.setProperty("--text-color", "#F5F2EB")
    document.body.classList.add("admin-mode")
    return () => document.body.classList.remove("admin-mode")
  }, [store.title])

  useEffect(() => {
    setDraftStore(store)
    setDraftBikes(bikes)
    setSelectedId((current) =>
      bikes.some((bike) => bike.id === current) ? current : bikes[0]?.id || null,
    )
  }, [store, bikes])

  const selected = useMemo(
    () => draftBikes.find((bike) => bike.id === selectedId) || draftBikes[0] || null,
    [draftBikes, selectedId],
  )

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return draftBikes
    return draftBikes.filter((bike) =>
      [bike.name, bike.codename, bike.category, bike.family].join(" ").toLowerCase().includes(needle),
    )
  }, [draftBikes, query])

  const dirty = useMemo(() => {
    return JSON.stringify({ store, bikes }) !== JSON.stringify({ store: draftStore, bikes: draftBikes })
  }, [store, bikes, draftStore, draftBikes])

  const flash = (message) => {
    setNotice(message)
    window.setTimeout(() => setNotice(""), 2200)
  }

  // Draft edits stay raw while typing — normalize only on save.
  const updateSelected = (patch) => {
    if (!selected) return
    setDraftBikes((list) =>
      list.map((bike) => {
        if (bike.id !== selected.id) return bike
        const next = { ...bike, ...patch }
        if ("price" in patch) {
          const raw = patch.price
          if (raw === "" || raw == null) {
            next.price = ""
            next.priceNumeric = 0
          } else {
            const num = Number(raw)
            next.price = Number.isFinite(num) ? num : bike.price
            next.priceNumeric = Number.isFinite(num) ? num : bike.priceNumeric
          }
        }
        if ("bg" in patch || "accent" in patch || "text" in patch) {
          next.theme = { bg: next.bg, accent: next.accent, text: next.text }
        }
        if ("power" in patch || "weight" in patch || "pace" in patch || "paceLabel" in patch) {
          next.specs = [
            { label: "Power", value: next.power },
            { label: "Kerb Weight", value: next.weight },
            { label: next.paceLabel || "Top Speed", value: next.pace },
          ]
        }
        return next
      }),
    )
  }

  const updateColor = (index, patch) => {
    if (!selected) return
    const colors = selected.colors.map((color, colorIndex) =>
      colorIndex === index ? { ...color, ...patch } : color,
    )
    updateSelected({ colors })
  }

  const hexOrFallback = (value, fallback = "#000000") =>
    /^#[0-9A-Fa-f]{6}$/.test(String(value || "")) ? value : fallback

  const uploadBikeModel = async (file) => {
    if (!selected) return
    setUploadingKey(`${selected.id}:bike`)
    try {
      const previous = selected.modelAssetId
      const asset = await putModelAsset(file)
      updateSelected({
        procedural: false,
        modelPath: null,
        modelAssetId: asset.id,
        modelFileName: asset.name,
        modelFileSize: asset.size,
      })
      if (previous && previous !== asset.id) await deleteModelAsset(previous)
      flash(`Default 3D model uploaded for ${selected.name}.`)
    } catch (error) {
      flash(error.message || "Upload failed.")
    } finally {
      setUploadingKey(null)
    }
  }

  const clearBikeModel = async () => {
    if (!selected?.modelAssetId) {
      updateSelected({ modelAssetId: null, modelFileName: null, modelFileSize: 0 })
      return
    }
    const id = selected.modelAssetId
    updateSelected({
      modelAssetId: null,
      modelFileName: null,
      modelFileSize: 0,
      modelPath: DEFAULT_MODELS[selected.profile] || "/models/sport-bike.glb",
      procedural: false,
    })
    await deleteModelAsset(id)
  }

  const uploadColorModel = async (index, file) => {
    if (!selected) return
    const color = selected.colors[index]
    if (!color) return
    setUploadingKey(`${selected.id}:color:${index}`)
    try {
      const previous = color.modelAssetId
      const asset = await putModelAsset(file)
      const colors = selected.colors.map((entry, colorIndex) =>
        colorIndex === index
          ? {
              ...entry,
              modelAssetId: asset.id,
              modelFileName: asset.name,
              modelFileSize: asset.size,
            }
          : entry,
      )
      updateSelected({ procedural: false, colors })
      if (previous && previous !== asset.id) await deleteModelAsset(previous)
      flash(`3D model uploaded for ${color.name}.`)
    } catch (error) {
      flash(error.message || "Upload failed.")
    } finally {
      setUploadingKey(null)
    }
  }

  const clearColorModel = async (index) => {
    if (!selected) return
    const color = selected.colors[index]
    if (!color) return
    const id = color.modelAssetId
    updateColor(index, { modelAssetId: null, modelFileName: null, modelFileSize: 0 })
    if (id) await deleteModelAsset(id)
  }

  const uploadColorPhotos = async (index, files) => {
    if (!selected) return
    const color = selected.colors[index]
    if (!color) return
    setUploadingKey(`${selected.id}:photos:${index}`)
    try {
      const saved = await putImageAssets(files)
      const photos = [...(color.photos || []), ...saved.map((asset) => ({ id: asset.id, name: asset.name, size: asset.size }))]
      updateColor(index, { photos })
      flash(`Added ${saved.length} photo frame${saved.length > 1 ? "s" : ""} to ${color.name}.`)
    } catch (error) {
      flash(error.message || "Photo upload failed.")
    } finally {
      setUploadingKey(null)
    }
  }

  const removeColorPhoto = async (colorIndex, photoIndex) => {
    if (!selected) return
    const color = selected.colors[colorIndex]
    if (!color?.photos?.[photoIndex]) return
    const removed = color.photos[photoIndex]
    const photos = color.photos.filter((_, index) => index !== photoIndex)
    updateColor(colorIndex, { photos })
    if (removed.id) await deleteModelAsset(removed.id)
  }

  const clearColorPhotos = async (index) => {
    if (!selected) return
    const color = selected.colors[index]
    if (!color) return
    const ids = (color.photos || []).map((photo) => photo.id)
    updateColor(index, { photos: [] })
    await deleteModelAssets(ids)
  }

  const moveColorPhoto = (colorIndex, photoIndex, dir) => {
    if (!selected) return
    const color = selected.colors[colorIndex]
    if (!color?.photos?.length) return
    const next = photoIndex + dir
    if (next < 0 || next >= color.photos.length) return
    const photos = [...color.photos]
    ;[photos[photoIndex], photos[next]] = [photos[next], photos[photoIndex]]
    updateColor(colorIndex, { photos })
  }

  const moveBike = (id, dir) => {
    setDraftBikes((list) => {
      const index = list.findIndex((bike) => bike.id === id)
      const next = index + dir
      if (index < 0 || next < 0 || next >= list.length) return list
      const copy = [...list]
      ;[copy[index], copy[next]] = [copy[next], copy[index]]
      return copy
    })
  }

  const addBike = () => {
    const bike = createBlankBike()
    setDraftBikes((list) => [...list, bike])
    setSelectedId(bike.id)
    setTab("editor")
    flash("New bike added — edit and save.")
  }

  const duplicateBike = (id) => {
    const source = draftBikes.find((bike) => bike.id === id)
    if (!source) return
    const copy = deepClone({
      ...source,
      id: `${slugify(source.name)}-${Date.now().toString(36)}`,
      name: `${source.name} Copy`,
      codename: `${source.codename}X`.slice(0, 12),
    })
    setDraftBikes((list) => {
      const index = list.findIndex((bike) => bike.id === id)
      const next = [...list]
      next.splice(index + 1, 0, copy)
      return next
    })
    setSelectedId(copy.id)
    setTab("editor")
  }

  const removeBike = (id) => {
    if (draftBikes.length <= 1) {
      flash("Keep at least one bike in the fleet.")
      return
    }
    setDraftBikes((list) => {
      const next = list.filter((bike) => bike.id !== id)
      setSelectedId((current) => (current === id ? next[0]?.id || null : current))
      return next
    })
  }

  const saveAll = () => {
    if (!draftBikes.length) {
      flash("Add at least one bike before saving.")
      return
    }
    const normalized = draftBikes.map((bike) => normalizeBike(bike))
    save({ store: draftStore, bikes: normalized })
    flash("Catalogue saved. Storefront will use these values.")
  }

  const resetAll = () => {
    if (!window.confirm("Reset brand + fleet to factory defaults?")) return
    const defaults = reset()
    setDraftStore(defaults.store)
    setDraftBikes(defaults.bikes)
    setSelectedId(defaults.bikes[0]?.id || null)
    flash("Defaults restored.")
  }

  return (
    <div className="admin-root">
      <header className="admin-top">
        <div className="admin-top-copy">
          <Link to="/" className="admin-back">
            <ArrowLeft size={16} />
            Storefront
          </Link>
          <p className="admin-kicker">Motoverse control</p>
          <h1>Admin</h1>
          <p>Fleet, paint, GLB kits, and 2D cutout turntables for the live storefront feed.</p>
        </div>
        <div className="admin-actions">
          {notice ? <span className="admin-notice">{notice}</span> : null}
          {dirty ? <span className="admin-dirty">Unsaved changes</span> : null}
          <button
            type="button"
            className="admin-btn ghost"
            onClick={() => {
              logoutAdmin()
              window.location.assign("/admin")
            }}
          >
            <LogOut size={15} />
            Sign out
          </button>
          <button type="button" className="admin-btn ghost" onClick={resetAll}>
            <RotateCcw size={15} />
            Reset
          </button>
          <button type="button" className="admin-btn solid" onClick={saveAll}>
            <Save size={15} />
            Save catalogue
          </button>
        </div>
      </header>

      <nav className="admin-tabs" aria-label="Admin sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? "admin-tab is-active" : "admin-tab"}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "brand" && (
        <section className="admin-panel">
          <h2>Brand & feed</h2>
          <div className="admin-grid two">
            <label>
              Store title
              <input
                value={draftStore.title}
                onChange={(event) => setDraftStore((current) => ({ ...current, title: event.target.value }))}
              />
            </label>
            <label>
              Mark / subtitle
              <input
                value={draftStore.mark}
                onChange={(event) => setDraftStore((current) => ({ ...current, mark: event.target.value }))}
              />
            </label>
          </div>
          <p className="admin-hint">
            Preview: <strong>{draftStore.title}</strong> <span>{draftStore.mark}</span>
          </p>
          <div className="admin-callout">
            <h3>Storefront feed (live)</h3>
            <ul>
              <li>
                <strong>Scroll up / down</strong> — next motorcycle (theme + 3D kit change together).
              </li>
              <li>
                <strong>Swipe left / right</strong> — paint swatches; accent color follows the active paint.
              </li>
              <li>
                <strong>360° turntable</strong> — real GLB on a transparent canvas; drag to scrub, then auto-spin resumes.
              </li>
              <li>
                Photo backdrops are off. Drop kits in <code>public/models/</code> and assign them per bike.
              </li>
            </ul>
          </div>
        </section>
      )}

      {tab === "fleet" && (
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Fleet</h2>
              <p>{draftBikes.length} motorcycles · vertical scroll order on the 360° feed</p>
            </div>
            <div className="admin-inline">
              <input
                className="admin-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, code, category…"
              />
              <button type="button" className="admin-btn solid" onClick={addBike}>
                <Plus size={15} />
                Add bike
              </button>
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Bike</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Theme</th>
                  <th>3D assets</th>
                  <th>Scale</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((bike) => {
                  const order = draftBikes.findIndex((item) => item.id === bike.id)
                  return (
                    <tr key={bike.id} className={bike.id === selected?.id ? "is-selected" : ""}>
                      <td>
                        <div className="admin-order">
                          <button type="button" className="icon-btn" onClick={() => moveBike(bike.id, -1)} aria-label="Move up">
                            <ArrowUp size={14} />
                          </button>
                          <span>{String(order + 1).padStart(2, "0")}</span>
                          <button type="button" className="icon-btn" onClick={() => moveBike(bike.id, 1)} aria-label="Move down">
                            <ArrowDown size={14} />
                          </button>
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-bike-link"
                          onClick={() => {
                            setSelectedId(bike.id)
                            setTab("editor")
                          }}
                        >
                          <strong>{bike.name}</strong>
                          <span>
                            {bike.codename} · {bike.family}
                          </span>
                        </button>
                      </td>
                      <td>{bike.brandName || "—"}</td>
                      <td>{bike.category}</td>
                      <td>{formatINR(bike.priceNumeric)}</td>
                      <td>
                        <span className="swatch-row">
                          <i style={{ background: bike.bg }} />
                          <i style={{ background: bike.accent }} />
                          <i style={{ background: bike.text }} />
                        </span>
                      </td>
                      <td>
                        <span
                          className={
                            bike.modelAssetId ||
                              bike.colors?.some((color) => color.modelAssetId || color.photos?.length) ||
                              bike.modelPath
                              ? "kit-pill is-glb"
                              : "kit-pill"
                          }
                        >
                          {stageLabel(bike)}
                        </span>
                      </td>
                      <td>{Number(bike.modelScale).toFixed(2)}×</td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" className="icon-btn" onClick={() => duplicateBike(bike.id)} aria-label="Duplicate">
                            <Copy size={14} />
                          </button>
                          <button type="button" className="icon-btn danger" onClick={() => removeBike(bike.id)} aria-label="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "editor" && selected && (
        <section className="admin-panel editor">
          <div className="admin-panel-head editor-head">
            <div>
              <h2>{selected.name}</h2>
              <p>
                {selected.codename} · {selected.family} · edit identity, theme, and per-color 3D / 2D assets
              </p>
            </div>
            <button type="button" className="admin-btn ghost" onClick={addBike}>
              <Plus size={15} />
              Add bike
            </button>
          </div>

          <div className="bike-picker" role="listbox" aria-label="Select bike to edit">
            {draftBikes.map((bike) => (
              <button
                key={bike.id}
                type="button"
                role="option"
                aria-selected={bike.id === selected.id}
                className={bike.id === selected.id ? "bike-picker-item is-active" : "bike-picker-item"}
                onClick={() => setSelectedId(bike.id)}
              >
                <i style={{ background: bike.accent || "#FF5A1F" }} aria-hidden="true" />
                <span>
                  <strong>{bike.name}</strong>
                  <small>
                    {bike.codename} · {bike.category}
                  </small>
                </span>
              </button>
            ))}
          </div>

          <div className="admin-editor-grid">
            <div className="admin-card">
              <h3>Identity</h3>
              <div className="admin-grid two">
                <label>
                  Name
                  <input value={selected.name} onChange={(event) => updateSelected({ name: event.target.value })} />
                </label>
                <label>
                  Codename
                  <input
                    value={selected.codename}
                    onChange={(event) => updateSelected({ codename: event.target.value.toUpperCase() })}
                  />
                </label>
                <label>
                  Family / eyebrow
                  <input value={selected.family} onChange={(event) => updateSelected({ family: event.target.value })} />
                </label>
                <label>
                  Brand (India)
                  <select
                    value={selected.brandId || ""}
                    onChange={(event) => updateSelected({ brandId: event.target.value || null })}
                  >
                    <option value="">Unassigned</option>
                    {BRANDS.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Category
                  <select value={selected.category} onChange={(event) => updateSelected({ category: event.target.value })}>
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Fallback silhouette
                  <select
                    value={selected.profile}
                    onChange={(event) => {
                      const profile = event.target.value
                      const patch = { profile }
                      if (!selected.procedural && !selected.modelPath) {
                        patch.modelPath = DEFAULT_MODELS[profile] || "/models/sport-bike.glb"
                        patch.procedural = false
                      }
                      updateSelected(patch)
                    }}
                  >
                    {PROFILES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="span-2">
                  Tagline
                  <input value={selected.tagline} onChange={(event) => updateSelected({ tagline: event.target.value })} />
                </label>
              </div>
            </div>

            <div className="admin-card">
              <h3>Commerce & specs</h3>
              <div className="admin-grid two">
                <label>
                  Price (INR)
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={selected.price === "" ? "" : selected.priceNumeric ?? selected.price ?? ""}
                    onChange={(event) => updateSelected({ price: event.target.value })}
                  />
                </label>
                <label>
                  Formatted
                  <input value={formatINR(selected.priceNumeric ?? selected.price)} readOnly />
                </label>
                <label>
                  Power
                  <input value={selected.power} onChange={(event) => updateSelected({ power: event.target.value })} />
                </label>
                <label>
                  Kerb weight
                  <input value={selected.weight} onChange={(event) => updateSelected({ weight: event.target.value })} />
                </label>
                <label>
                  Pace value
                  <input value={selected.pace} onChange={(event) => updateSelected({ pace: event.target.value })} />
                </label>
                <label>
                  Pace label
                  <input
                    value={selected.paceLabel}
                    onChange={(event) => updateSelected({ paceLabel: event.target.value })}
                  />
                </label>
              </div>
            </div>

            <div className="admin-card">
              <h3>Theme</h3>
              <div className="admin-grid three">
                <label>
                  Background
                  <input
                    type="color"
                    value={hexOrFallback(selected.bg, "#161512")}
                    onChange={(event) => updateSelected({ bg: event.target.value })}
                  />
                  <input value={selected.bg} onChange={(event) => updateSelected({ bg: event.target.value })} />
                </label>
                <label>
                  Accent
                  <input
                    type="color"
                    value={hexOrFallback(selected.accent, "#FF5A1F")}
                    onChange={(event) => updateSelected({ accent: event.target.value })}
                  />
                  <input value={selected.accent} onChange={(event) => updateSelected({ accent: event.target.value })} />
                </label>
                <label>
                  Text
                  <input
                    type="color"
                    value={hexOrFallback(selected.text, "#F5F2EB")}
                    onChange={(event) => updateSelected({ text: event.target.value })}
                  />
                  <input value={selected.text} onChange={(event) => updateSelected({ text: event.target.value })} />
                </label>
              </div>
              <div className="theme-preview" style={{ background: selected.bg, color: selected.text }}>
                <span style={{ color: selected.accent }}>{selected.codename}</span>
                <strong>{selected.name}</strong>
              </div>
            </div>

            <div className="admin-card span-all">
              <h3>
                <Box size={16} /> 3D uploads by color
              </h3>
              <p className="admin-hint">
                Upload a <strong>.glb</strong> for each paint. Left/right swipe on the feed loads that color&apos;s model on
                the transparent 360° stage. If a color has no upload, the default bike model (or stock kit) is used and
                tinted.
              </p>

              <div className="upload-default">
                <GlbDropzone
                  label="Default bike model (all colors)"
                  fileName={selected.modelFileName}
                  fileSize={selected.modelFileSize}
                  busy={uploadingKey === `${selected.id}:bike`}
                  onUpload={uploadBikeModel}
                  onClear={clearBikeModel}
                />
                <div className="admin-grid two upload-stage-grid">
                  <label>
                    Fallback stock kit
                    <select
                      value={kitIdForBike(selected)}
                      onChange={(event) => {
                        const kit = MODEL_KITS.find((item) => item.id === event.target.value)
                        if (!kit) return
                        if (kit.id === "procedural") {
                          updateSelected({
                            procedural: true,
                            modelPath: "",
                            modelAssetId: null,
                            modelFileName: null,
                            modelFileSize: 0,
                          })
                          return
                        }
                        if (kit.id === "upload" || kit.id === "custom") return
                        updateSelected({
                          procedural: false,
                          modelPath: kit.path,
                          modelAssetId: null,
                          modelFileName: null,
                          modelFileSize: 0,
                        })
                      }}
                    >
                      {selected.modelAssetId ? <option value="upload">Uploaded default</option> : null}
                      {MODEL_KITS.filter((kit) => kit.id !== "custom").map((kit) => (
                        <option key={kit.id} value={kit.id}>
                          {kit.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Stage scale
                    <input
                      type="number"
                      min="0.5"
                      max="2.5"
                      step="0.05"
                      value={selected.modelScale === "" ? "" : selected.modelScale}
                      onChange={(event) =>
                        updateSelected({
                          modelScale: event.target.value === "" ? "" : Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    Spin speed
                    <input
                      type="number"
                      min="0"
                      max="2"
                      step="0.05"
                      value={selected.spinSpeed === "" ? "" : selected.spinSpeed}
                      onChange={(event) =>
                        updateSelected({
                          spinSpeed: event.target.value === "" ? "" : Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    Offset Y
                    <input
                      type="number"
                      step="0.05"
                      value={selected.modelOffsetY === "" ? "" : selected.modelOffsetY}
                      onChange={(event) =>
                        updateSelected({
                          modelOffsetY: event.target.value === "" ? "" : Number(event.target.value),
                        })
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="color-upload-grid">
                {selected.colors.map((color, index) => (
                  <article className="color-upload-card" key={`${selected.id}-paint-${index}`}>
                    <header className="color-upload-head">
                      <input
                        type="color"
                        value={hexOrFallback(color.hex, selected.accent)}
                        onChange={(event) => updateColor(index, { hex: event.target.value })}
                        aria-label={`${color.name} swatch`}
                      />
                      <div className="color-upload-fields">
                        <input
                          value={color.name}
                          onChange={(event) => updateColor(index, { name: event.target.value })}
                          placeholder="Paint name"
                        />
                        <input
                          value={color.hex}
                          onChange={(event) => updateColor(index, { hex: event.target.value })}
                        />
                      </div>
                      <button
                        type="button"
                        className="icon-btn danger"
                        disabled={selected.colors.length <= 1}
                        onClick={async () => {
                          const removed = selected.colors[index]
                          if (removed?.modelAssetId) await deleteModelAsset(removed.modelAssetId)
                          if (removed?.photos?.length) {
                            await deleteModelAssets(removed.photos.map((photo) => photo.id))
                          }
                          updateSelected({
                            colors: selected.colors.filter((_, colorIndex) => colorIndex !== index),
                          })
                        }}
                        aria-label="Remove paint"
                      >
                        <Trash2 size={14} />
                      </button>
                    </header>
                    <GlbDropzone
                      label={`${color.name} 3D model`}
                      fileName={color.modelFileName}
                      fileSize={color.modelFileSize}
                      busy={uploadingKey === `${selected.id}:color:${index}`}
                      onUpload={(file) => uploadColorModel(index, file)}
                      onClear={() => clearColorModel(index)}
                    />
                    <PhotoDropzone
                      label={`${color.name} 2D photos`}
                      photos={color.photos || []}
                      busy={uploadingKey === `${selected.id}:photos:${index}`}
                      onUpload={(files) => uploadColorPhotos(index, files)}
                      onRemove={(photoIndex) => removeColorPhoto(index, photoIndex)}
                      onClear={() => clearColorPhotos(index)}
                      onMove={(photoIndex, dir) => moveColorPhoto(index, photoIndex, dir)}
                    />
                    <p className="admin-hint">
                      2D cutouts (no background) for this paint play as a 360° turntable — same drag / auto-spin as
                      3D. If photos are present they take priority over the GLB for this color.
                    </p>
                  </article>
                ))}
              </div>

              <button
                type="button"
                className="admin-btn ghost"
                onClick={() =>
                  updateSelected({
                    colors: [
                      ...selected.colors,
                      {
                        name: "New paint",
                        hex: selected.accent,
                        modelAssetId: null,
                        modelFileName: null,
                        modelFileSize: 0,
                        photos: [],
                      },
                    ],
                  })
                }
              >
                <Plus size={14} />
                Add paint + upload slot
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
