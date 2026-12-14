import { useCallback, useEffect, useState } from "react"
import { loadCatalogue, resetCatalogue, saveCatalogue, subscribeCatalogue } from "../lib/catalogueStore.js"

export function useCatalogue() {
  const [catalogue, setCatalogue] = useState(() => loadCatalogue())

  useEffect(() => subscribeCatalogue(setCatalogue), [])

  const save = useCallback((next) => {
    const saved = saveCatalogue(next)
    setCatalogue(saved)
    return saved
  }, [])

  const reset = useCallback(() => {
    const defaults = resetCatalogue()
    setCatalogue(defaults)
    return defaults
  }, [])

  return {
    store: catalogue.store,
    bikes: catalogue.bikes,
    save,
    reset,
  }
}
