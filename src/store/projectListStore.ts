import { create } from 'zustand'

// 项目列表类型
export interface ProjectInfo {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  coverColor?: string  // 项目封面渐变色
}

// 项目列表 Store - 管理所有项目
interface ProjectListState {
  projects: ProjectInfo[]
  currentProjectId: string | null

  // 项目列表操作
  getProjects: () => ProjectInfo[]
  addProject: (title: string) => string
  deleteProject: (id: string) => void
  updateProjectInfo: (id: string, updates: Partial<ProjectInfo>) => void
  setCurrentProject: (id: string | null) => void
  getProject: (id: string) => ProjectInfo | undefined
}

// 基于项目ID生成固定的渐变色（避免hydration mismatch）
const generateCoverColor = (projectId?: string): string => {
  const gradients = [
    'from-amber-700 via-yellow-600 to-amber-900',  // 金色
    'from-slate-800 via-gray-700 to-slate-900',     // 银灰
    'from-yellow-600 via-amber-500 to-orange-700',   // 橙金
    'from-stone-700 via-zinc-600 to-stone-800',     // 石金
    'from-amber-900 via-yellow-800 to-amber-950',    // 深金
    'from-neutral-700 via-stone-600 to-neutral-800',  // 银色
    'from-orange-900 via-amber-800 to-yellow-900',    // 暖金
    'from-gray-800 via-zinc-700 to-gray-900',        // 冷银
  ]

  // 使用项目ID的哈希值来选择颜色，确保服务器和客户端一致
  if (projectId) {
    let hash = 0
    for (let i = 0; i < projectId.length; i++) {
      hash = ((hash << 5) - hash) + projectId.charCodeAt(i)
      hash = hash & hash
    }
    return gradients[Math.abs(hash) % gradients.length]
  }

  return gradients[0] // 默认金色
}

const STORAGE_KEY = 'ai-visual-novel-projects'

// 从 localStorage 加载项目列表
const loadProjectsFromStorage = (): ProjectInfo[] => {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

// 保存到 localStorage
const saveProjectsToStorage = (projects: ProjectInfo[]) => {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
}

// 默认示例项目
const createDefaultProjects = (): ProjectInfo[] => [
  {
    id: 'project-sanya',
    title: '时尚顽童流浪三亚',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    coverColor: 'from-amber-700 via-yellow-600 to-amber-900'
  },
  {
    id: 'project-love',
    title: '我的甜蜜恋爱',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    coverColor: 'from-yellow-600 via-amber-500 to-orange-700'
  },
  {
    id: 'project-clinic',
    title: '悬疑诊所',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    coverColor: 'from-slate-800 via-gray-700 to-slate-900'
  }
]

export const useProjectListStore = create<ProjectListState>((set, get) => {
  // 初始化时加载
  let initialProjects = loadProjectsFromStorage()
  if (initialProjects.length === 0) {
    initialProjects = createDefaultProjects()
    saveProjectsToStorage(initialProjects)
  }

  return {
    projects: initialProjects,
    currentProjectId: null,

    getProjects: () => get().projects,

    addProject: (title) => {
      const id = `project-${Date.now()}`
      const newProject: ProjectInfo = {
        id,
        title,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        coverColor: generateCoverColor(id)
      }

      const projects = [...get().projects, newProject]
      saveProjectsToStorage(projects)
      set({ projects })

      return id
    },

    deleteProject: (id) => {
      const projects = get().projects.filter(p => p.id !== id)
      saveProjectsToStorage(projects)
      set({ projects })

      // 如果删除的是当前项目，清除当前选择
      if (get().currentProjectId === id) {
        set({ currentProjectId: null })
      }

      // 删除该项目的数据存储
      if (typeof window !== 'undefined') {
        localStorage.removeItem(`project-data-${id}`)
      }
    },

    updateProjectInfo: (id, updates) => {
      const projects = get().projects.map(p =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      )
      saveProjectsToStorage(projects)
      set({ projects })
    },

    setCurrentProject: (id) => set({ currentProjectId: id }),

    getProject: (id) => get().projects.find(p => p.id === id)
  }
})
