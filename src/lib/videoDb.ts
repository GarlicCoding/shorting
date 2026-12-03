// Uploaded videos stay in this browser (IndexedDB). Nothing is sent to a server.
const DB = 'shorting'
const STORE = 'videos'

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export const putVideo = (key: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, key))
export const getVideo = (key: string) => tx<Blob | undefined>('readonly', (s) => s.get(key))
export const deleteVideo = (key: string) => tx('readwrite', (s) => s.delete(key))
export const clearVideos = () => tx('readwrite', (s) => s.clear())
export const videoKeys = () => tx<IDBValidKey[]>('readonly', (s) => s.getAllKeys())
