import { DEFAULT_BIKES, DEFAULT_STORE, normalizeBike } from "../data/bikesData.js"
import { clearAllModelAssets } from "./modelAssets.js"

const STORAGE_KEY = "motoverse.catalogue.v4"
const EVENT = "motoverse:catalogue"

function cloneState(state) {
  return {
    store: { ...state.store },
    bikes: state.bikes.map((bike) => normalizeBike(bike)),
  }
}

export function getDefaultCatalogue() {
  return {
    store: { ...DEFAULT_STORE },
    bikes: DEFAULT_BIKES.map((bike) => normalizeBike(bike)),
  }
}

export function loadCatalogue() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getDefaultCatalogue()
    const parsed = JSON.parse(raw)
    const store = {
      title: parsed?.store?.title || DEFAULT_STORE.title,
      mark: parsed?.store?.mark || DEFAULT_STORE.mark,
    }
    const bikes = Array.isArray(parsed?.bikes) && parsed.bikes.length
      ? parsed.bikes.map((bike) => normalizeBike(bike))
      : getDefaultCatalogue().bikes
    return { store, bikes }
  } catch {
    return getDefaultCatalogue()
  }
}

export function saveCatalogue(next) {
  const state = cloneState(next)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent(EVENT, { detail: state }))
  return state
}

export function resetCatalogue() {
  localStorage.removeItem(STORAGE_KEY)
  clearAllModelAssets().catch(() => {})
  const state = getDefaultCatalogue()
  window.dispatchEvent(new CustomEvent(EVENT, { detail: state }))
  return state
}

export function subscribeCatalogue(listener) {
  const onCustom = (event) => listener(event.detail || loadCatalogue())
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) listener(loadCatalogue())
  }
  window.addEventListener(EVENT, onCustom)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(EVENT, onCustom)
    window.removeEventListener("storage", onStorage)
  }
}
