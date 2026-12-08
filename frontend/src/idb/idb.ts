import { openDB } from 'idb'

export const studyScope = () => localStorage.getItem('study_user') || 'guest'
export const scopedKey = (key: string, owner = studyScope()) =>
  owner === 'guest' ? key : owner + ':' + key
export const dbPromise = openDB('user-info', 2, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('user_progress'))
      db.createObjectStore('user_progress')
    if (!db.objectStoreNames.contains('star_questions'))
      db.createObjectStore('star_questions', { keyPath: 'folderName' })
    if (!db.objectStoreNames.contains('questions'))
      db.createObjectStore('questions', { keyPath: 'unique_code' })
    if (!db.objectStoreNames.contains('user_settings'))
      db.createObjectStore('user_settings', { keyPath: 'id' })
    if (!db.objectStoreNames.contains('practice_attempts')) {
      const store = db.createObjectStore('practice_attempts', {
        keyPath: ['owner', 'event_id'],
      })
      store.createIndex('owner', 'owner')
    }
  },
})
export async function initDB() {
  await dbPromise
}
export async function checkIndexedDBSupport() {
  try {
    await dbPromise
    return true
  } catch {
    return false
  }
}
