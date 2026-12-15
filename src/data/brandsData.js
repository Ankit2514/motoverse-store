/**
 * Indian two-wheeler market marques for Motoverse brand catalogue.
 */

export const BRANDS = [
  {
    id: "royal-enfield",
    name: "Royal Enfield",
    short: "RE",
    origin: "Chennai",
    tagline: "Pure motorcycling — thump, chrome, and open roads.",
    accent: "#C4A35A",
    bg: "#1A1612",
  },
  {
    id: "bajaj",
    name: "Bajaj",
    short: "BAJAJ",
    origin: "Pune",
    tagline: "Street heat and everyday firepower from Pune.",
    accent: "#1D4ED8",
    bg: "#0F172A",
  },
  {
    id: "tvs",
    name: "TVS",
    short: "TVS",
    origin: "Hosur",
    tagline: "Racetrack DNA tuned for Indian tarmac.",
    accent: "#DC2626",
    bg: "#140F10",
  },
  {
    id: "hero",
    name: "Hero",
    short: "HERO",
    origin: "Gurugram",
    tagline: "India’s volume leader — from commute to trail.",
    accent: "#EA580C",
    bg: "#1C1410",
  },
  {
    id: "honda",
    name: "Honda",
    short: "HONDA",
    origin: "Japan / India",
    tagline: "Refined miles — BigWing touring and city polish.",
    accent: "#DC2626",
    bg: "#121212",
  },
  {
    id: "yamaha",
    name: "Yamaha",
    short: "YAMAHA",
    origin: "Japan / India",
    tagline: "Blue-core performance for apex hunters.",
    accent: "#2563EB",
    bg: "#0B1220",
  },
  {
    id: "ktm",
    name: "KTM",
    short: "KTM",
    origin: "Austria / India",
    tagline: "Ready to Race — orange aggression for the dirt and street.",
    accent: "#F97316",
    bg: "#1A1008",
  },
  {
    id: "suzuki",
    name: "Suzuki",
    short: "SUZUKI",
    origin: "Japan / India",
    tagline: "Sharp geometry and everyday supersport manners.",
    accent: "#0EA5E9",
    bg: "#0C1520",
  },
  {
    id: "ather",
    name: "Ather",
    short: "ATHER",
    origin: "Bengaluru",
    tagline: "Connected electric performance for Indian cities.",
    accent: "#22D3EE",
    bg: "#07151A",
  },
]

export const BRAND_IDS = BRANDS.map((brand) => brand.id)

export function getBrand(id) {
  return BRANDS.find((brand) => brand.id === id) || null
}

export function groupBikesByBrand(bikes = []) {
  const map = new Map(BRANDS.map((brand) => [brand.id, []]))
  const other = []
  bikes.forEach((bike) => {
    if (bike.brandId && map.has(bike.brandId)) map.get(bike.brandId).push(bike)
    else other.push(bike)
  })
  const groups = BRANDS.map((brand) => ({
    brand,
    bikes: map.get(brand.id) || [],
  })).filter((group) => group.bikes.length > 0)
  if (other.length) {
    groups.push({
      brand: {
        id: "other",
        name: "Other",
        short: "OTHER",
        origin: "—",
        tagline: "Unassigned fleet machines.",
        accent: "#FF5A1F",
        bg: "#121212",
      },
      bikes: other,
    })
  }
  return groups
}
