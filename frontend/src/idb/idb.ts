import { openDB } from 'idb'
import { databaseReloadRequired } from '@/services/local-writes'

export const studyScope = () => localStorage.getItem('study_user') || 'guest'
export const scopedKey = (key: string, owner = studyScope()) =>
  owner === 'guest' ? key : owner + ':' + key
export const dbPromise = openDB('user-info', 7, {
  upgrade(db, _oldVersion, _newVersion, transaction) {
    if (!db.objectStoreNames.contains('practice_sessions')) {
      const store = db.createObjectStore('practice_sessions', {
        keyPath: ['owner', 'id'],
      })
      store.createIndex('owner', 'owner')
    }
    for (const name of ['memory_attempts', 'memory_states']) {
      if (!db.objectStoreNames.contains(name)) {
        const store = db.createObjectStore(name, {
          keyPath: ['owner', name === 'memory_attempts' ? 'event_id' : 'pid'],
        })
        store.createIndex('owner', 'owner')
      }
    }
    const attempts = transaction.objectStore('memory_attempts')
    if (!attempts.indexNames.contains('owner_pid'))
      attempts.createIndex('owner_pid', ['owner', 'pid'])
    if (!db.objectStoreNames.contains('memory_questions'))
      db.createObjectStore('memory_questions', { keyPath: 'pid' })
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
    if (!db.objectStoreNames.contains('study_sync'))
      db.createObjectStore('study_sync')
    if (!db.objectStoreNames.contains('browser_locks'))
      db.createObjectStore('browser_locks')
    if (!db.objectStoreNames.contains('oj_drafts')) {
      const store = db.createObjectStore('oj_drafts', { keyPath: 'key' })
      store.createIndex('owner', 'owner')
    }
  },
  blocking(_currentVersion, _blockedVersion, event) {
    // Let another tab upgrade without leaving its database open request blocked.
    ;(event.target as IDBDatabase).close()
    databaseReloadRequired.value = true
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
