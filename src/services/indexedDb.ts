const DB_NAME = 'novacalc-db'
const DB_VERSION = 1
const STORE_NAME = 'history-backup'

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

  return dbPromise
}

/** Backup history entries to IndexedDB for durability beyond localStorage limits */
export async function backupHistory(entries: unknown[]): Promise<void> {
  try {
    const db = await openDb()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)

    await new Promise<void>((resolve, reject) => {
      const clearReq = store.clear()
      clearReq.onsuccess = () => {
        for (const entry of entries) {
          store.put(entry)
        }
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error)
      }
      clearReq.onerror = () => reject(clearReq.error)
    })
  } catch {
    // IndexedDB is optional enhancement; localStorage remains primary
  }
}

export async function restoreHistoryBackup<T>(): Promise<T[]> {
  try {
    const db = await openDb()
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)

    return new Promise((resolve, reject) => {
      const req = store.getAll()
      req.onsuccess = () => resolve((req.result as T[]) ?? [])
      req.onerror = () => reject(req.error)
    })
  } catch {
    return []
  }
}
