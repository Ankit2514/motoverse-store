/**
 * Client-side admin gate for the Vite SPA.
 * Credentials come from Vite env (baked into the bundle) — fine for a private
 * catalogue tool; use a real backend auth if you ever host truly sensitive data.
 */

const SESSION_KEY = "motoverse.admin.session.v1"
const FAIL_KEY = "motoverse.admin.fails.v1"
const SESSION_MS = 8 * 60 * 60 * 1000
const MAX_FAILS = 5
const LOCK_MS = 60 * 1000

export const ADMIN_USER = import.meta.env.VITE_ADMIN_USERNAME || "Admin"
export const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASSWORD || "Ankit@2514"

function readFails() {
  try {
    const raw = sessionStorage.getItem(FAIL_KEY)
    if (!raw) return { count: 0, lockedUntil: 0 }
    const parsed = JSON.parse(raw)
    return {
      count: Number(parsed.count) || 0,
      lockedUntil: Number(parsed.lockedUntil) || 0,
    }
  } catch {
    return { count: 0, lockedUntil: 0 }
  }
}

function writeFails(next) {
  sessionStorage.setItem(FAIL_KEY, JSON.stringify(next))
}

export function getLockRemainingMs() {
  const { lockedUntil } = readFails()
  return Math.max(0, lockedUntil - Date.now())
}

export function isAdminAuthenticated() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return false
    const session = JSON.parse(raw)
    if (!session?.ok || !session?.exp) return false
    if (Date.now() > session.exp) {
      sessionStorage.removeItem(SESSION_KEY)
      return false
    }
    return true
  } catch {
    return false
  }
}

export function logoutAdmin() {
  sessionStorage.removeItem(SESSION_KEY)
}

export async function loginAdmin(username, password) {
  const remaining = getLockRemainingMs()
  if (remaining > 0) {
    return {
      ok: false,
      error: `Too many attempts. Try again in ${Math.ceil(remaining / 1000)}s.`,
    }
  }

  const user = String(username || "").trim()
  const pass = String(password || "")

  // Username is case-insensitive; password must match exactly.
  const valid = user.toLowerCase() === String(ADMIN_USER).toLowerCase() && pass === ADMIN_PASS
  if (!valid) {
    const fails = readFails()
    const count = fails.count + 1
    const next = {
      count,
      lockedUntil: count >= MAX_FAILS ? Date.now() + LOCK_MS : 0,
    }
    if (count >= MAX_FAILS) next.count = 0
    writeFails(next)
    if (next.lockedUntil) {
      return { ok: false, error: "Too many attempts. Locked for 60 seconds." }
    }
    return { ok: false, error: "Invalid username or password." }
  }

  writeFails({ count: 0, lockedUntil: 0 })
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      ok: true,
      exp: Date.now() + SESSION_MS,
      at: Date.now(),
    }),
  )
  return { ok: true }
}
