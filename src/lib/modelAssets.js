/**
 * Client-side GLB storage for Admin uploads.
 * Files live in IndexedDB; the catalogue only stores asset ids + file names.
 */

const DB_NAME = "motoverse-models-v1"
const DB_VERSION = 1
const STORE = "models"

const urlCache = new Map()

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error("IndexedDB open failed"))
  })
}

function withStore(mode, run) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode)
        const store = tx.objectStore(STORE)
        let result
        try {
          result = run(store)
        } catch (error) {
          reject(error)
          return
        }
        tx.oncomplete = () => {
          db.close()
          resolve(result)
        }
        tx.onerror = () => {
          db.close()
          reject(tx.error || new Error("IndexedDB transaction failed"))
        }
      }),
  )
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export async function putModelAsset(file) {
  if (!file) throw new Error("No file selected")
  const name = file.name || "model.glb"
  if (!/\.(glb|gltf)$/i.test(name)) {
    throw new Error("Upload a .glb or .gltf file")
  }
  const id = `glb_${crypto.randomUUID()}`
  const record = {
    id,
    name,
    size: file.size || 0,
    type: file.type || "model/gltf-binary",
    blob: file,
    createdAt: Date.now(),
  }
  await withStore("readwrite", (store) => {
    store.put(record)
  })
  return { id, name: record.name, size: record.size }
}

export async function getModelAsset(id) {
  if (!id) return null
  return withStore("readonly", (store) => requestToPromise(store.get(id)))
}

export async function deleteModelAsset(id) {
  if (!id) return
  const cached = urlCache.get(id)
  if (cached) {
    URL.revokeObjectURL(cached)
    urlCache.delete(id)
  }
  await withStore("readwrite", (store) => {
    store.delete(id)
  })
}

export async function resolveModelUrl(assetId) {
  if (!assetId) return null
  if (urlCache.has(assetId)) return urlCache.get(assetId)
  const record = await getModelAsset(assetId)
  if (!record?.blob) return null
  const url = URL.createObjectURL(record.blob)
  urlCache.set(assetId, url)
  return url
}

export async function clearAllModelAssets() {
  for (const url of urlCache.values()) URL.revokeObjectURL(url)
  urlCache.clear()
  await withStore("readwrite", (store) => {
    store.clear()
  })
}
