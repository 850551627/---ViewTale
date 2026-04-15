import { create } from 'zustand'
import { SceneCard, Character, Dialogue, ProjectDocument } from '@/types/scene'

interface SceneEditorState {
  // 文档数据
  document: ProjectDocument

  // 当前项目ID
  currentProjectId: string | null

  // 当前选中的场景
  currentSceneId: string | null
  selectedDialogueId: string | null

  // 视图模式
  viewMode: 'list' | 'editor'

  // 初始化：加载指定项目
  initProject: (projectId: string) => void

  // 文档操作
  newDocument: (title?: string) => void
  loadDocument: (doc: ProjectDocument) => void
  updateDocument: (updates: Partial<ProjectDocument>) => void

  // 场景操作
  addScene: (scene?: Partial<SceneCard>) => string
  updateScene: (id: string, updates: Partial<SceneCard>) => void
  deleteScene: (id: string) => void
  selectScene: (id: string | null) => void
  reorderScenes: (fromIndex: number, toIndex: number) => void

  // 对话操作
  addDialogue: (sceneId: string, dialogue?: Partial<Dialogue>) => string
  updateDialogue: (sceneId: string, dialogueId: string, updates: Partial<Dialogue>) => void
  deleteDialogue: (sceneId: string, dialogueId: string) => void
  selectDialogue: (id: string | null) => void
  reorderDialogues: (sceneId: string, fromIndex: number, toIndex: number) => void

  // 角色操作
  addCharacter: (character?: Partial<Character>) => string
  updateCharacter: (id: string, updates: Partial<Character>) => void
  deleteCharacter: (id: string) => void

  // 导出/导入
  exportProject: () => string
  importProject: (json: string) => boolean
}

// 创建默认项目数据
const createDefaultDocument = (projectId: string, title: string = '新项目'): ProjectDocument => ({
  id: projectId,
  title,
  characters: [],
  scenes: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
})

// 创建默认场景
const createDefaultScene = (index: number): SceneCard => ({
  id: `scene-${Date.now()}-${index}`,
  name: `第 ${index + 1} 章`,
  background: '',
  characters: {},
  dialogues: [],
  transition: { type: 'fade', duration: 1 }
})

// 创建默认对话
const createDefaultDialogue = (index: number): Dialogue => ({
  id: `dialogue-${Date.now()}-${index}`,
  characterName: '',
  content: '',
  type: 'normal'
})

// 获取项目数据存储Key
const getProjectStorageKey = (projectId: string) => `project-data-${projectId}`

// 从 localStorage 加载项目数据
const loadProjectFromStorage = (projectId: string): ProjectDocument | null => {
  if (typeof window === 'undefined') return null
  try {
    const data = localStorage.getItem(getProjectStorageKey(projectId))
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

// 保存项目数据到 localStorage
const saveProjectToStorage = (projectId: string, document: ProjectDocument) => {
  if (typeof window === 'undefined') return
  localStorage.setItem(getProjectStorageKey(projectId), JSON.stringify(document))
}

export const useSceneStore = create<SceneEditorState>((set, get) => ({
  document: createDefaultDocument('temp'),
  currentProjectId: null,
  currentSceneId: null,
  selectedDialogueId: null,
  viewMode: 'list',

  // 初始化：加载指定项目
  initProject: (projectId) => {
    // 先从 localStorage 加载
    let doc = loadProjectFromStorage(projectId)

    // 如果没有，创建新项目
    if (!doc) {
      doc = createDefaultDocument(projectId)
      saveProjectToStorage(projectId, doc)
    }

    set({
      document: doc,
      currentProjectId: projectId,
      currentSceneId: doc.scenes[0]?.id || null,
      selectedDialogueId: null
    })
  },

  newDocument: (title) => {
    const projectId = get().currentProjectId || `project-${Date.now()}`
    const doc = createDefaultDocument(projectId, title || '新项目')
    saveProjectToStorage(projectId, doc)
    set({
      document: doc,
      currentSceneId: null,
      selectedDialogueId: null
    })
  },

  loadDocument: (doc) => set({
    document: doc,
    currentSceneId: doc.scenes[0]?.id || null,
    selectedDialogueId: null
  }),

  updateDocument: (updates) => {
    const { document, currentProjectId } = get()
    const newDoc = { ...document, ...updates, updatedAt: new Date().toISOString() }
    set({ document: newDoc })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  addScene: (scene) => {
    const { document, currentProjectId } = get()
    const newScene: SceneCard = {
      ...createDefaultScene(document.scenes.length),
      ...scene
    }

    const newDoc = {
      ...document,
      scenes: [...document.scenes, newScene],
      updatedAt: new Date().toISOString()
    }

    set({
      document: newDoc,
      currentSceneId: newScene.id
    })

    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }

    return newScene.id
  },

  updateScene: (id, updates) => {
    const { document, currentProjectId } = get()
    const newDoc = {
      ...document,
      scenes: document.scenes.map(s =>
        s.id === id ? { ...s, ...updates } : s
      ),
      updatedAt: new Date().toISOString()
    }
    set({ document: newDoc })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  deleteScene: (id) => {
    const { document, currentSceneId, currentProjectId } = get()
    const newScenes = document.scenes.filter(s => s.id !== id)
    const newDoc = {
      ...document,
      scenes: newScenes,
      updatedAt: new Date().toISOString()
    }
    set({
      document: newDoc,
      currentSceneId: currentSceneId === id ? (newScenes[0]?.id || null) : currentSceneId
    })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  selectScene: (id) => set({ currentSceneId: id, selectedDialogueId: null }),

  reorderScenes: (fromIndex, toIndex) => {
    const { document, currentProjectId } = get()
    const scenes = [...document.scenes]
    const [removed] = scenes.splice(fromIndex, 1)
    scenes.splice(toIndex, 0, removed)
    const newDoc = { ...document, scenes, updatedAt: new Date().toISOString() }
    set({ document: newDoc })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  addDialogue: (sceneId, dialogue) => {
    const { document, currentProjectId } = get()
    const sceneIndex = document.scenes.findIndex(s => s.id === sceneId)
    if (sceneIndex === -1) return ''

    const newDialogue: Dialogue = {
      ...createDefaultDialogue(document.scenes[sceneIndex].dialogues.length),
      ...dialogue
    }

    const newScenes = [...document.scenes]
    newScenes[sceneIndex] = {
      ...newScenes[sceneIndex],
      dialogues: [...newScenes[sceneIndex].dialogues, newDialogue]
    }

    const newDoc = { ...document, scenes: newScenes, updatedAt: new Date().toISOString() }
    set({ document: newDoc, selectedDialogueId: newDialogue.id })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }

    return newDialogue.id
  },

  updateDialogue: (sceneId, dialogueId, updates) => {
    const { document, currentProjectId } = get()
    const sceneIndex = document.scenes.findIndex(s => s.id === sceneId)
    if (sceneIndex === -1) return

    const newScenes = [...document.scenes]
    newScenes[sceneIndex] = {
      ...newScenes[sceneIndex],
      dialogues: newScenes[sceneIndex].dialogues.map(d =>
        d.id === dialogueId ? { ...d, ...updates } : d
      )
    }

    const newDoc = { ...document, scenes: newScenes, updatedAt: new Date().toISOString() }
    set({ document: newDoc })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  deleteDialogue: (sceneId, dialogueId) => {
    const { document, selectedDialogueId, currentProjectId } = get()
    const sceneIndex = document.scenes.findIndex(s => s.id === sceneId)
    if (sceneIndex === -1) return

    const newScenes = [...document.scenes]
    newScenes[sceneIndex] = {
      ...newScenes[sceneIndex],
      dialogues: newScenes[sceneIndex].dialogues.filter(d => d.id !== dialogueId)
    }

    const newDoc = { ...document, scenes: newScenes, updatedAt: new Date().toISOString() }
    set({
      document: newDoc,
      selectedDialogueId: selectedDialogueId === dialogueId ? null : selectedDialogueId
    })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  selectDialogue: (id) => set({ selectedDialogueId: id }),

  reorderDialogues: (sceneId, fromIndex, toIndex) => {
    const { document, currentProjectId } = get()
    const sceneIndex = document.scenes.findIndex(s => s.id === sceneId)
    if (sceneIndex === -1) return

    const dialogues = [...document.scenes[sceneIndex].dialogues]
    const [removed] = dialogues.splice(fromIndex, 1)
    dialogues.splice(toIndex, 0, removed)

    const newScenes = [...document.scenes]
    newScenes[sceneIndex] = { ...newScenes[sceneIndex], dialogues }

    const newDoc = { ...document, scenes: newScenes, updatedAt: new Date().toISOString() }
    set({ document: newDoc })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  addCharacter: (character) => {
    const { document, currentProjectId, currentSceneId } = get()
    const newCharacter: Character = {
      id: `char-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: '新角色',
      color: '#E91E63',
      sprites: {},
      ...character
    }

    // 自动把角色放到当前场景的左侧位置
    let scenes = [...document.scenes]
    if (currentSceneId && character?.sprites && Object.keys(character.sprites).length > 0) {
      const sceneIndex = scenes.findIndex(s => s.id === currentSceneId)
      if (sceneIndex >= 0) {
        const scene = scenes[sceneIndex]
        // 如果左侧没有角色，放到左侧
        if (!scene.characters?.left) {
          scenes[sceneIndex] = {
            ...scene,
            characters: {
              ...scene.characters,
              left: { characterId: newCharacter.id, position: 'left' as const }
            }
          }
        }
      }
    }

    const newDoc = {
      ...document,
      characters: [...document.characters, newCharacter],
      scenes,
      updatedAt: new Date().toISOString()
    }

    set({ document: newDoc })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }

    return newCharacter.id
  },

  updateCharacter: (id, updates) => {
    const { document, currentProjectId } = get()
    const newDoc = {
      ...document,
      characters: document.characters.map(c =>
        c.id === id ? { ...c, ...updates } : c
      ),
      updatedAt: new Date().toISOString()
    }
    set({ document: newDoc })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  deleteCharacter: (id) => {
    const { document, currentProjectId } = get()
    const newDoc = {
      ...document,
      characters: document.characters.filter(c => c.id !== id),
      updatedAt: new Date().toISOString()
    }
    set({ document: newDoc })
    if (currentProjectId) {
      saveProjectToStorage(currentProjectId, newDoc)
    }
  },

  exportProject: () => {
    const { document } = get()
    return JSON.stringify(document, null, 2)
  },

  importProject: (json) => {
    try {
      const doc = JSON.parse(json) as ProjectDocument
      if (!doc.id || !doc.title || !Array.isArray(doc.scenes)) {
        return false
      }
      const { currentProjectId } = get()
      set({
        document: doc,
        currentSceneId: doc.scenes[0]?.id || null,
        selectedDialogueId: null
      })
      if (currentProjectId) {
        saveProjectToStorage(currentProjectId, doc)
      }
      return true
    } catch {
      return false
    }
  }
}))
