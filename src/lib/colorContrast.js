/**
 * Feed / stage contrast helpers for near-black paint on dark themes.
 */

function parseHex(hex) {
  const raw = String(hex || "").replace("#", "").trim()
  if (raw.length !== 6) return null
  const r = Number.parseInt(raw.slice(0, 2), 16)
  const g = Number.parseInt(raw.slice(2, 4), 16)
  const b = Number.parseInt(raw.slice(4, 6), 16)
  if ([r, g, b].some((n) => Number.isNaN(n))) return null
  return { r, g, b }
}

function channel(c) {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

/** Relative luminance 0–1 (WCAG). */
export function hexLuminance(hex) {
  const rgb = parseHex(hex)
  if (!rgb) return 0.5
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b)
}

/** Paint that would vanish on a dark stage / kill UI accent. */
export function isDarkPaint(hex) {
  return hexLuminance(hex) < 0.14
}

/** True when paint and background are too close to separate. */
export function paintBlendsIntoBg(paintHex, bgHex) {
  return Math.abs(hexLuminance(paintHex) - hexLuminance(bgHex)) < 0.08 && hexLuminance(paintHex) < 0.22
}

/**
 * UI / spotlight accent: keep brand accent when paint is near-black
 * so filters, CTAs, and the wash stay readable.
 */
export function resolveFeedAccent(paintHex, themeAccent) {
  if (isDarkPaint(paintHex)) return themeAccent || "#FF5A1F"
  return paintHex
}

/**
 * Slightly lift stage background when the active paint would silhouette poorly.
 */
export function resolveFeedBg(paintHex, themeBg) {
  if (!paintBlendsIntoBg(paintHex, themeBg)) return themeBg
  const rgb = parseHex(themeBg)
  if (!rgb) return themeBg
  const lift = 28
  const r = Math.min(255, rgb.r + lift)
  const g = Math.min(255, rgb.g + lift)
  const b = Math.min(255, rgb.b + lift)
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`
}

/**
 * Stage paint color: keep “black” character but raise floor so materials catch light.
 */
export function resolveStagePaint(paintHex) {
  if (!isDarkPaint(paintHex)) return paintHex
  const rgb = parseHex(paintHex) || { r: 24, g: 24, b: 28 }
  const floor = 36
  const r = Math.max(rgb.r, floor)
  const g = Math.max(rgb.g, floor)
  const b = Math.max(rgb.b, Math.min(48, floor + 6))
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`
}
