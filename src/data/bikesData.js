/**
 * Motoverse catalogue defaults.
 *
 * GLB SLOT — drop real models here, no other wiring required:
 *   1. Put the file in  public/models/your-bike.glb
 *   2. Set modelPath on the matching bike (Admin → Models, or below):
 *      modelPath: "/models/sport-bike.glb"
 *
 * <RealBikeModel /> loads that path with useGLTF (KTX2-aware) and clones
 * the scene. Prefer a material named "Bike_Paint"; otherwise body panels
 * are recolored. Set modelPath to "" only to force <ProceduralBike />.
 */

import { BRAND_IDS, getBrand } from "./brandsData.js"

export { BRANDS, BRAND_IDS, getBrand, groupBikesByBrand } from "./brandsData.js"

export const CATEGORIES = ["ADVENTURE", "SPORT", "CRUISER", "ELECTRIC"]
export const PROFILES = ["adventure", "sport", "cruiser", "electric", "tourer"]
export const ACCESSORY_KINDS = ["lamp", "box", "caliper", "tip", "bar", "plate", "wing"]
export const FILTERS = ["ALL", ...CATEGORIES]

export const DEFAULT_STORE = {
  title: "MOTOVERSE",
  mark: "// 3D",
}

export const storeConfig = DEFAULT_STORE

/** Real product photos shown in the feed behind / with the 3D stage. */
export const DEFAULT_IMAGES = {
  "terra-450": "/bikes/terra.jpg",
  "vortex-rr-600": "/bikes/vortex.jpg",
  "nox-350": "/bikes/nox.jpg",
  "volt-x": "/bikes/volt.jpg",
  "alpine-800": "/bikes/alpine.jpg",
  "pulse-250": "/bikes/vortex.jpg",
  "apache-rift": "/bikes/terra.jpg",
  "trail-200": "/bikes/alpine.jpg",
  "gixx-155": "/bikes/volt.jpg",
}

/** Real GLB kits in public/models (CC0). Prefer LOD1 for the shared sport shell. */
export const DEFAULT_MODELS = {
  adventure: "/models/sport-bike-lod1.glb",
  sport: "/models/sport-bike-lod1.glb",
  cruiser: "/models/cruiser-bike.glb",
  electric: "/models/sport-bike-lod1.glb",
  tourer: "/models/sport-bike-lod1.glb",
}

/** Presets shown in Admin → 360° stage. */
export const MODEL_KITS = [
  { id: "sport", label: "Sport fairing GLB (LOD)", path: "/models/sport-bike-lod1.glb" },
  { id: "sport-hq", label: "Sport fairing GLB (HQ)", path: "/models/sport-bike.glb" },
  { id: "cruiser", label: "Cruiser GLB", path: "/models/cruiser-bike.glb" },
  { id: "street", label: "Street / tourer GLB", path: "/models/street-bike.glb" },
  { id: "custom", label: "Custom path…", path: "__custom__" },
  { id: "procedural", label: "Procedural (no GLB)", path: "" },
]

const RAW = [
  {
    id: "terra-450",
    name: "Terra 450 Rally",
    codename: "TERRA",
    brandId: "ktm",
    family: "Adventure Rally",
    category: "ADVENTURE",
    profile: "adventure",
    tagline: "Long-travel geometry for roads that refuse to stay roads.",
    price: 345000,
    power: "40 PS",
    weight: "172 kg",
    pace: "165 km/h",
    paceLabel: "Top Speed",
    bg: "#161512",
    accent: "#FF5A1F",
    text: "#F5F2EB",
    image: "/bikes/terra.jpg",
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Rally Ember", hex: "#FF5A1F" },
      { name: "Dune", hex: "#C4A574" },
      { name: "Canopy", hex: "#1F6B4A" },
    ],
    accessories: [
      { kind: "lamp", name: "Fog Lamp", price: 8500 },
      { kind: "bar", name: "Crash Bar", price: 6200 },
      { kind: "plate", name: "Skid Plate", price: 5400 },
      { kind: "box", name: "Tail Box", price: 14500 },
      { kind: "wing", name: "Handguard", price: 3200 },
    ],
  },
  {
    id: "vortex-rr-600",
    name: "Vortex RR 600",
    codename: "VORTEX",
    brandId: "yamaha",
    family: "Track Supersport",
    category: "SPORT",
    profile: "sport",
    tagline: "A 600 built to hunt apexes and ignore everything else.",
    price: 680000,
    power: "121 PS",
    weight: "169 kg",
    pace: "262 km/h",
    paceLabel: "Top Speed",
    bg: "#141821",
    accent: "#E11D48",
    text: "#F8FAFC",
    image: "/bikes/vortex.jpg",
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Signal", hex: "#E11D48" },
      { name: "Mono", hex: "#F4F4F5" },
      { name: "Carbon", hex: "#1F2228" },
    ],
    accessories: [
      { kind: "wing", name: "Aero Wing", price: 22000 },
      { kind: "caliper", name: "Caliper", price: 18500 },
      { kind: "tip", name: "Carbon Tip", price: 24000 },
      { kind: "lamp", name: "Shift Light", price: 4500 },
      { kind: "plate", name: "Heel Guard", price: 3800 },
    ],
  },
  {
    id: "nox-350",
    name: "Nox 350 Bobber",
    codename: "NOX",
    brandId: "royal-enfield",
    family: "Dark Custom",
    category: "CRUISER",
    profile: "cruiser",
    tagline: "Low, black, and happiest once the streetlights take over.",
    price: 235000,
    power: "28 PS",
    weight: "168 kg",
    pace: "140 km/h",
    paceLabel: "Top Speed",
    bg: "#2C2622",
    accent: "#D97706",
    text: "#FEF3C7",
    image: "/bikes/nox.jpg",
    modelPath: "/models/cruiser-bike.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Midnight", hex: "#121110" },
      { name: "Brass", hex: "#D97706" },
      { name: "Oxblood", hex: "#7F1D1D" },
    ],
    accessories: [
      { kind: "lamp", name: "Bullet Lamp", price: 4200 },
      { kind: "tip", name: "Slash Tip", price: 6800 },
      { kind: "bar", name: "Sissy Bar", price: 5500 },
      { kind: "caliper", name: "Caliper", price: 9800 },
      { kind: "box", name: "Tool Roll", price: 1800 },
    ],
  },
  {
    id: "volt-x",
    name: "Volt-X Hyper",
    codename: "VOLT",
    brandId: "ather",
    family: "Electric Streetfighter",
    category: "ELECTRIC",
    profile: "electric",
    tagline: "Instant torque, closed fairing, and a live wire for a heartbeat.",
    price: 290000,
    power: "32 kW",
    weight: "158 kg",
    pace: "180 km",
    paceLabel: "Range",
    bg: "#0B191E",
    accent: "#06B6D4",
    text: "#ECFEFF",
    image: "/bikes/volt.jpg",
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Ion", hex: "#06B6D4" },
      { name: "Glacier", hex: "#E2E8F0" },
      { name: "Arc", hex: "#FACC15" },
    ],
    accessories: [
      { kind: "lamp", name: "LED Bar", price: 7500 },
      { kind: "box", name: "Pack Module", price: 28000 },
      { kind: "caliper", name: "Caliper", price: 16000 },
      { kind: "wing", name: "Winglet", price: 12000 },
      { kind: "plate", name: "Belly Pan", price: 9000 },
    ],
  },
  {
    id: "alpine-800",
    name: "Alpine 800 GT",
    codename: "ALPINE",
    brandId: "honda",
    family: "Sport Tourer",
    category: "SPORT",
    profile: "tourer",
    tagline: "All-day pace, with a fairing that treats weather as optional.",
    price: 820000,
    power: "95 PS",
    weight: "229 kg",
    pace: "215 km/h",
    paceLabel: "Top Speed",
    bg: "#121A16",
    accent: "#10B981",
    text: "#ECFDF5",
    image: "/bikes/alpine.jpg",
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Spruce", hex: "#10B981" },
      { name: "Silver", hex: "#CBD5E1" },
      { name: "Fjord", hex: "#1E3A5F" },
    ],
    accessories: [
      { kind: "box", name: "Pannier", price: 18500 },
      { kind: "lamp", name: "Fog Lamp", price: 6400 },
      { kind: "tip", name: "Slip-on", price: 21000 },
      { kind: "wing", name: "Screen", price: 7800 },
      { kind: "bar", name: "Guard", price: 4600 },
    ],
  },
  {
    id: "pulse-250",
    name: "Pulse 250 NS",
    codename: "PULSE",
    brandId: "bajaj",
    family: "Naked Street",
    category: "SPORT",
    profile: "sport",
    tagline: "Pune-bred street heat for ring-road nights and weekend blasts.",
    price: 185000,
    power: "24 PS",
    weight: "162 kg",
    pace: "140 km/h",
    paceLabel: "Top Speed",
    bg: "#0F172A",
    accent: "#3B82F6",
    text: "#E2E8F0",
    image: "/bikes/vortex.jpg",
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Pulse Blue", hex: "#3B82F6" },
      { name: "Graphite", hex: "#64748B" },
      { name: "Inferno", hex: "#EF4444" },
    ],
    accessories: [
      { kind: "wing", name: "Tank Pad", price: 1200 },
      { kind: "caliper", name: "Brake Guard", price: 2800 },
      { kind: "tip", name: "Slip-on", price: 9500 },
      { kind: "lamp", name: "LED Kit", price: 3500 },
      { kind: "plate", name: "Number Plate", price: 900 },
    ],
  },
  {
    id: "apache-rift",
    name: "Rift 200 RR",
    codename: "RIFT",
    brandId: "tvs",
    family: "Race Replica",
    category: "SPORT",
    profile: "sport",
    tagline: "Hosur race DNA compressed into a sharp Indian RR silhouette.",
    price: 175000,
    power: "20.5 PS",
    weight: "152 kg",
    pace: "135 km/h",
    paceLabel: "Top Speed",
    bg: "#140F10",
    accent: "#EF4444",
    text: "#FEE2E2",
    image: "/bikes/terra.jpg",
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Racing Red", hex: "#EF4444" },
      { name: "Matte Black", hex: "#1F2937" },
      { name: "White Strike", hex: "#F8FAFC" },
    ],
    accessories: [
      { kind: "wing", name: "Aero Lip", price: 4500 },
      { kind: "caliper", name: "Caliper Cap", price: 1800 },
      { kind: "tip", name: "Race Tip", price: 7200 },
      { kind: "lamp", name: "Tail LED", price: 2600 },
      { kind: "bar", name: "Clip-on", price: 5800 },
    ],
  },
  {
    id: "trail-200",
    name: "Trail 200 X",
    codename: "TRAIL",
    brandId: "hero",
    family: "Adventure Lite",
    category: "ADVENTURE",
    profile: "adventure",
    tagline: "Weekend trails and broken ghat roads without the big-bike drama.",
    price: 155000,
    power: "19 PS",
    weight: "157 kg",
    pace: "120 km/h",
    paceLabel: "Top Speed",
    bg: "#1C1410",
    accent: "#F97316",
    text: "#FFEDD5",
    image: "/bikes/alpine.jpg",
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Hero Orange", hex: "#F97316" },
      { name: "Trail Green", hex: "#3F6212" },
      { name: "Dust", hex: "#A8A29E" },
    ],
    accessories: [
      { kind: "bar", name: "Crash Guard", price: 4200 },
      { kind: "plate", name: "Sumo Plate", price: 3100 },
      { kind: "box", name: "Soft Pannier", price: 6800 },
      { kind: "lamp", name: "Aux Light", price: 5400 },
      { kind: "wing", name: "Handguard", price: 2900 },
    ],
  },
  {
    id: "gixx-155",
    name: "Gixx 155 S",
    codename: "GIXX",
    brandId: "suzuki",
    family: "Street Sport",
    category: "SPORT",
    profile: "sport",
    tagline: "Compact supersport manners for college parking and canyon exits.",
    price: 148000,
    power: "18.5 PS",
    weight: "141 kg",
    pace: "125 km/h",
    paceLabel: "Top Speed",
    bg: "#0C1520",
    accent: "#38BDF8",
    text: "#E0F2FE",
    image: "/bikes/volt.jpg",
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1,
    modelRotationY: 0,
    modelOffsetY: -0.65,
    colors: [
      { name: "Suzuki Blue", hex: "#38BDF8" },
      { name: "Metallic Black", hex: "#111827" },
      { name: "Pearl White", hex: "#F1F5F9" },
    ],
    accessories: [
      { kind: "tip", name: "Canister", price: 8200 },
      { kind: "wing", name: "Visor", price: 2100 },
      { kind: "caliper", name: "Disc Guard", price: 1500 },
      { kind: "lamp", name: "Indicator Set", price: 1800 },
      { kind: "plate", name: "Tail Tidy", price: 2400 },
    ],
  },
]

function cardFromText(text = "#F5F2EB") {
  const hex = String(text).replace("#", "")
  if (hex.length !== 6) return "rgba(245, 242, 235, 0.08)"
  const r = Number.parseInt(hex.slice(0, 2), 16)
  const g = Number.parseInt(hex.slice(2, 4), 16)
  const b = Number.parseInt(hex.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, 0.08)`
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48)
}

export function normalizeBike(entry = {}) {
  const price = Number(entry.price ?? entry.priceNumeric ?? 0) || 0
  const colors = (entry.colors?.length ? entry.colors : [{ name: "Default", hex: entry.accent || "#FF5A1F" }]).map(
    (color) => {
      const photos = (Array.isArray(color.photos) ? color.photos : [])
        .map((photo) => ({
          id: photo?.id || null,
          name: photo?.name || "photo.png",
          size: Number(photo?.size) || 0,
        }))
        .filter((photo) => photo.id)
      return {
        name: color.name || "Paint",
        hex: color.hex || "#FFFFFF",
        image: color.image || null,
        // Per-color uploaded GLB (IndexedDB asset id)
        modelAssetId: color.modelAssetId || null,
        modelFileName: color.modelFileName || null,
        modelFileSize: Number(color.modelFileSize) || 0,
        // Ordered 2D cutout frames for a photo turntable (same spin/drag as 3D)
        photos,
      }
    },
  )
  const accessories = (entry.accessories || []).slice(0, 5).map((part) => {
    const name = part.name || part.label || "Part"
    return {
      kind: ACCESSORY_KINDS.includes(part.kind) ? part.kind : "wing",
      name,
      label: name,
      price: Number(part.price) || 0,
    }
  })
  while (accessories.length < 5) {
    accessories.push({ kind: "wing", name: `Part ${accessories.length + 1}`, label: `Part ${accessories.length + 1}`, price: 0 })
  }

  const bg = entry.bg || entry.theme?.bg || "#161512"
  const accent = entry.accent || entry.theme?.accent || "#FF5A1F"
  const text = entry.text || entry.theme?.text || "#F5F2EB"
  const power = entry.power || entry.specs?.[0]?.value || "—"
  const weight = entry.weight || entry.specs?.[1]?.value || "—"
  const pace = entry.pace || entry.specs?.[2]?.value || "—"
  const paceLabel = entry.paceLabel || entry.specs?.[2]?.label || "Top Speed"
  const id = entry.id || slugify(entry.name) || crypto.randomUUID()
  const profile = PROFILES.includes(entry.profile) ? entry.profile : "sport"
  const brandId = BRAND_IDS.includes(entry.brandId) ? entry.brandId : null
  const brand = brandId ? getBrand(brandId) : null
  const modelAssetId = entry.modelAssetId || null
  const hasColorModels = colors.some((color) => color.modelAssetId)
  // procedural: true or modelPath "" with no uploads → mesh fallback.
  const procedural =
    entry.procedural === true ||
    (entry.modelPath === "" && !modelAssetId && !hasColorModels)
  const modelPath = procedural
    ? null
    : entry.modelPath ||
      (modelAssetId || hasColorModels ? null : DEFAULT_MODELS[profile] || "/models/sport-bike.glb")
  const image =
    entry.image === "" || entry.image == null ? DEFAULT_IMAGES[id] || null : entry.image
  const spinSpeed = Number(entry.spinSpeed)
  const modelScale = Number(entry.modelScale)

  return {
    id,
    name: entry.name || "Untitled Bike",
    codename: String(entry.codename || "BIKE").toUpperCase().replace(/\s+/g, "").slice(0, 12),
    brandId,
    brandName: brand?.name || entry.brandName || "",
    family: entry.family || "Custom",
    category: CATEGORIES.includes(entry.category) ? entry.category : "SPORT",
    profile,
    tagline: entry.tagline || "",
    price,
    priceNumeric: price,
    power,
    weight,
    pace,
    paceLabel,
    bg,
    accent,
    text,
    image,
    card: entry.card || cardFromText(text),
    theme: { bg, accent, text },
    procedural,
    modelPath,
    modelAssetId,
    modelFileName: entry.modelFileName || null,
    modelFileSize: Number(entry.modelFileSize) || 0,
    modelScale: Number.isFinite(modelScale) && modelScale > 0 ? modelScale : 1.15,
    modelRotationY: Number(entry.modelRotationY ?? 0) || 0,
    modelOffsetY: Number(entry.modelOffsetY ?? -0.65) || -0.65,
    spinSpeed: Number.isFinite(spinSpeed) ? spinSpeed : 0.42,
    colors,
    accessories,
    specs: [
      { label: "Power", value: power },
      { label: "Kerb Weight", value: weight },
      { label: paceLabel, value: pace },
    ],
  }
}

export function createBlankBike() {
  return normalizeBike({
    id: `bike-${Date.now()}`,
    name: "New Motorcycle",
    codename: "NOVA",
    brandId: "hero",
    family: "Custom Build",
    category: "SPORT",
    profile: "sport",
    tagline: "Configure this machine in Admin.",
    price: 299000,
    power: "50 PS",
    weight: "180 kg",
    pace: "180 km/h",
    paceLabel: "Top Speed",
    bg: "#121212",
    accent: "#FF5A1F",
    text: "#F5F2EB",
    image: "/bikes/vortex.jpg",
    procedural: false,
    modelPath: "/models/sport-bike-lod1.glb",
    modelScale: 1.15,
    spinSpeed: 0.42,
    colors: [
      { name: "Ember", hex: "#FF5A1F" },
      { name: "Steel", hex: "#9CA3AF" },
      { name: "Ink", hex: "#111827" },
    ],
    accessories: [
      { kind: "lamp", name: "Lamp", price: 5000 },
      { kind: "box", name: "Case", price: 8000 },
      { kind: "caliper", name: "Caliper", price: 12000 },
      { kind: "tip", name: "Tip", price: 9000 },
      { kind: "wing", name: "Wing", price: 6000 },
    ],
  })
}

export const DEFAULT_BIKES = RAW.map(normalizeBike)
export const bikes = DEFAULT_BIKES
export const BIKES = DEFAULT_BIKES

export function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  })
    .format(Number(value) || 0)
    .replace(/\s/g, "")
}
