// 素材类型
export type AssetType = 'background' | 'music' | 'sprite'

export interface Asset {
  id: string
  name: string
  type: AssetType
  url: string
  thumbnail?: string
  category?: string
  isLocal?: boolean  // 是否是本地上传
}

// 示例背景图片 (使用 Unsplash 免费图床)
export const SAMPLE_BACKGROUNDS: Asset[] = [
  { id: 'bg-1', name: '教室', type: 'background', url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800', category: '室内' },
  { id: 'bg-2', name: '操场', type: 'background', url: 'https://images.unsplash.com/photo-1576267423445-b2e0074d68a4?w=800', category: '户外' },
  { id: 'bg-3', name: '公园', type: 'background', url: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=800', category: '户外' },
  { id: 'bg-4', name: '街道', type: 'background', url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800', category: '户外' },
  { id: 'bg-5', name: '夜晚', type: 'background', url: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800', category: '夜景' },
  { id: 'bg-6', name: '樱花', type: 'background', url: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=800', category: '自然' },
  { id: 'bg-7', name: '森林', type: 'background', url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800', category: '自然' },
  { id: 'bg-8', name: '海边', type: 'background', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800', category: '自然' },
  { id: 'bg-9', name: '城市', type: 'background', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800', category: '户外' },
  { id: 'bg-10', name: '星空', type: 'background', url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=800', category: '夜景' },
  { id: 'bg-11', name: '咖啡厅', type: 'background', url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800', category: '室内' },
  { id: 'bg-12', name: '卧室', type: 'background', url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800', category: '室内' },
]

// 示例背景音乐 (使用占位，实际项目中需要真实音频文件)
export const SAMPLE_MUSIC: Asset[] = [
  { id: 'music-1', name: '温暖午后', type: 'music', url: '', category: '温暖' },
  { id: 'music-2', name: '浪漫之夜', type: 'music', url: '', category: '浪漫' },
  { id: 'music-3', name: '悬疑氛围', type: 'music', url: '', category: '悬疑' },
  { id: 'music-4', name: '紧张时刻', type: 'music', url: '', category: '紧张' },
  { id: 'music-5', name: '欢快节奏', type: 'music', url: '', category: '欢快' },
  { id: 'music-6', name: '悲伤旋律', type: 'music', url: '', category: '悲伤' },
]

// 示例角色立绘 (二次元风格占位图)
export const SAMPLE_SPRITES: Asset[] = [
  // 女生角色
  { id: 'sprite-f1', name: '女生-粉色常服', type: 'sprite', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4', category: '女生' },
  { id: 'sprite-f2', name: '女生-蓝色连衣裙', type: 'sprite', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Annie&backgroundColor=ffdfbf', category: '女生' },
  { id: 'sprite-f3', name: '女生-金色长发', type: 'sprite', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lily&backgroundColor=ffd5dc', category: '女生' },
  { id: 'sprite-f4', name: '女生-棕色短发', type: 'sprite', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoey&backgroundColor=c0aede', category: '女生' },
  // 男生角色
  { id: 'sprite-m1', name: '男生-黑色外套', type: 'sprite', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack&backgroundColor=d1d4f9', category: '男生' },
  { id: 'sprite-m2', name: '男生-白色衬衫', type: 'sprite', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Max&backgroundColor=ffeaa7', category: '男生' },
  { id: 'sprite-m3', name: '男生-灰色西装', type: 'sprite', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sam&backgroundColor=dfe6e9', category: '男生' },
  { id: 'sprite-m4', name: '男生-蓝色毛衣', type: 'sprite', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Owen&backgroundColor=a29bfe', category: '男生' },
  // Q版头像
  { id: 'sprite-q1', name: 'Q版-可爱女生', type: 'sprite', url: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=happy', category: 'Q版' },
  { id: 'sprite-q2', name: 'Q版-阳光男生', type: 'sprite', url: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=excited', category: 'Q版' },
]

// 素材 Store
import { create } from 'zustand'

interface AssetState {
  assets: Asset[]
  localAssets: Asset[]  // 本地上传的资源

  // 获取所有素材
  getAssets: () => Asset[]

  // 获取背景
  getBackgrounds: () => Asset[]

  // 获取音乐
  getMusic: () => Asset[]

  // 获取角色立绘
  getSprites: () => Asset[]

  // 添加本地上传素材
  addLocalAsset: (asset: Asset) => void

  // 删除本地上传素材
  removeLocalAsset: (id: string) => void
}

const STORAGE_KEY = 'ai-visual-novel-assets'

// 从 localStorage 加载本地上传素材
const loadLocalAssetsFromStorage = (): Asset[] => {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

// 保存本地上传素材到 localStorage
const saveLocalAssetsToStorage = (assets: Asset[]) => {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assets))
  } catch (e) {
    // localStorage 满了，删除最早的5个本地素材再试
    console.warn('localStorage 已满，尝试清理...')
    const localOnly = assets.filter(a => a.isLocal)
    if (localOnly.length > 5) {
      // 删除最早的本地素材
      const toRemove = localOnly.slice(0, 5)
      const remaining = assets.filter(a => !toRemove.includes(a))
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining))
        console.log('已清理旧素材，保存成功')
      } catch {
        console.error('无法保存，素材太大')
      }
    }
  }
}

export const useAssetStore = create<AssetState>((set, get) => ({
  assets: [],
  localAssets: loadLocalAssetsFromStorage(),

  getAssets: () => {
    const { assets, localAssets } = get()
    return [...SAMPLE_BACKGROUNDS, ...SAMPLE_MUSIC, ...assets, ...localAssets]
  },

  getBackgrounds: () => {
    const { localAssets } = get()
    return [...SAMPLE_BACKGROUNDS, ...localAssets.filter(a => a.type === 'background')]
  },

  getMusic: () => {
    const { localAssets } = get()
    return [...SAMPLE_MUSIC, ...localAssets.filter(a => a.type === 'music')]
  },

  getSprites: () => {
    const { localAssets } = get()
    return [...SAMPLE_SPRITES, ...localAssets.filter(a => a.type === 'sprite')]
  },

  addLocalAsset: (asset) => {
    const { localAssets } = get()
    const newAssets = [...localAssets, asset]
    saveLocalAssetsToStorage(newAssets)
    set({ localAssets: newAssets })
  },

  removeLocalAsset: (id) => {
    const { localAssets } = get()
    const newAssets = localAssets.filter(a => a.id !== id)
    saveLocalAssetsToStorage(newAssets)
    set({ localAssets: newAssets })
  }
}))
