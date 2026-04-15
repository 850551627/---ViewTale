// IndexedDB 存储工具 - 替代 localStorage

const DB_NAME = 'viewtale-db'
const DB_VERSION = 1
const PROJECT_STORE = 'projects'
const ASSET_STORE = 'assets'

let db: IDBDatabase | null = null

// 打开数据库
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db)
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result

      // 创建项目存储
      if (!database.objectStoreNames.contains(PROJECT_STORE)) {
        database.createObjectStore(PROJECT_STORE, { keyPath: 'id' })
      }

      // 创建素材存储
      if (!database.objectStoreNames.contains(ASSET_STORE)) {
        database.createObjectStore(ASSET_STORE, { keyPath: 'id' })
      }
    }
  })
}

// 通用存储方法
const store = async <T>(storeName: string, key: string, value: T): Promise<void> => {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.put({ id: key, data: value })
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
  })
}

// 通用读取方法
const retrieve = async <T>(storeName: string, key: string): Promise<T | null> => {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const store = transaction.objectStore(storeName)
    const request = store.get(key)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const result = request.result
      resolve(result ? result.data : null)
    }
  })
}

// 通用删除方法
const remove = async (storeName: string, key: string): Promise<void> => {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.delete(key)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
  })
}

// 通用获取所有方法
const getAllKeys = async (storeName: string): Promise<string[]> => {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const store = transaction.objectStore(storeName)
    const request = store.getAllKeys()
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result as string[])
  })
}

// 通用批量获取方法 - 优化性能
const getAll = async <T>(storeName: string): Promise<T[]> => {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const store = transaction.objectStore(storeName)
    const request = store.getAll()
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const results = request.result.map((item: { id: string; data: T }) => item.data)
      resolve(results)
    }
  })
}

// 通用批量保存方法 - 优化性能
const saveBatch = async <T>(storeName: string, items: { key: string; value: T }[]): Promise<void> => {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)

    for (const item of items) {
      store.put({ id: item.key, data: item.value })
    }

    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}

// 项目存储
export const projectStorage = {
  save: async (projectId: string, data: unknown) => {
    try {
      await store(PROJECT_STORE, projectId, data)
    } catch (e) {
      console.error('保存项目失败:', e)
    }
  },

  load: async (projectId: string): Promise<unknown | null> => {
    try {
      return await retrieve(PROJECT_STORE, projectId)
    } catch (e) {
      console.error('加载项目失败:', e)
      return null
    }
  },

  delete: async (projectId: string) => {
    try {
      await remove(PROJECT_STORE, projectId)
    } catch (e) {
      console.error('删除项目失败:', e)
    }
  },

  getAllIds: async (): Promise<string[]> => {
    try {
      return await getAllKeys(PROJECT_STORE)
    } catch (e) {
      console.error('获取项目列表失败:', e)
      return []
    }
  }
}

// 素材存储
export const assetStorage = {
  save: async (assetId: string, data: unknown) => {
    try {
      await store(ASSET_STORE, assetId, data)
    } catch (e) {
      console.error('保存素材失败:', e)
    }
  },

  load: async (assetId: string): Promise<unknown | null> => {
    try {
      return await retrieve(ASSET_STORE, assetId)
    } catch (e) {
      console.error('加载素材失败:', e)
      return null
    }
  },

  delete: async (assetId: string) => {
    try {
      await remove(ASSET_STORE, assetId)
    } catch (e) {
      console.error('删除素材失败:', e)
    }
  },

  getAllIds: async (): Promise<string[]> => {
    try {
      return await getAllKeys(ASSET_STORE)
    } catch (e) {
      console.error('获取素材列表失败:', e)
      return []
    }
  },

  // 批量加载所有素材 - 优化性能
  getAll: async (): Promise<unknown[]> => {
    try {
      return await getAll(ASSET_STORE)
    } catch (e) {
      console.error('批量加载素材失败:', e)
      return []
    }
  },

  // 批量保存素材 - 优化性能
  saveBatch: async (assets: { key: string; value: unknown }[]): Promise<void> => {
    try {
      await saveBatch(ASSET_STORE, assets)
    } catch (e) {
      console.error('批量保存素材失败:', e)
    }
  }
}

// 检查存储状态
export const getStorageInfo = async () => {
  if (navigator.storage && navigator.storage.estimate) {
    const estimate = await navigator.storage.estimate()
    return {
      usage: estimate.usage || 0,
      quota: estimate.quota || 0,
      usagePercentage: estimate.quota ? ((estimate.usage || 0) / estimate.quota * 100).toFixed(2) : '未知'
    }
  }
  return null
}
