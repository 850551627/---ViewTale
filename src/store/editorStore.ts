import { create } from 'zustand'

// 角色类型
export interface Character {
  id: string
  name: string
  color: string
  description?: string
  personality?: string
  expressions: Expression[]
}

export interface Expression {
  id: string
  name: string
  imageUrl?: string
}

// 场景类型
export interface Scene {
  id: string
  name: string
  backgroundUrl?: string
}

// 对话类型
export interface Dialogue {
  id: string
  characterId?: string
  characterName?: string
  expression?: string
  text: string
  options?: { id: string; text: string; nextNodeId?: string }[]
}

// 节点数据
export interface DialogueNodeData {
  label: string
  dialogues: Dialogue[]
  chapter?: string
  color?: string
}

// 简化节点类型
interface NodeData {
  [key: string]: any
}

// 编辑器状态
interface EditorState {
  projectId: string
  projectName: string
  characters: Character[]
  scenes: Scene[]
  nodes: NodeData[]
  edges: NodeData[]
  selectedNodeId: string | null
  setProjectInfo: (id: string, name: string) => void
  addCharacter: (character: Character) => void
  updateCharacter: (id: string, data: Partial<Character>) => void
  deleteCharacter: (id: string) => void
  addScene: (scene: Scene) => void
  updateScene: (id: string, data: Partial<Scene>) => void
  deleteScene: (id: string) => void
  setNodes: (nodes: NodeData[]) => void
  setEdges: (edges: NodeData[]) => void
  addNode: (node: NodeData) => void
  updateNode: (id: string, data: Partial<DialogueNodeData>) => void
  deleteNode: (id: string) => void
  setSelectedNode: (id: string | null) => void
}

const initialCharacters: Character[] = [
  { id: 'char-1', name: '小红', color: '#E91E63', description: '活泼可爱的大学生', personality: '外向开朗', expressions: [] },
  { id: 'char-2', name: '小明', color: '#3B82F6', description: '腼腆温柔的男孩', personality: '内向害羞', expressions: [] },
]

const initialScenes: Scene[] = [
  { id: 'scene-1', name: '三亚海滩' },
  { id: 'scene-2', name: '酒店房间' },
]

const initialNodes = [
  {
    id: 'node-1',
    type: 'dialogue',
    position: { x: 100, y: 200 },
    data: {
      label: '开始',
      dialogues: [
        { id: 'd1', characterName: '小红', text: '今天天气真好呀，我们去三亚海边玩吧！' },
        { id: 'd2', characterName: '小明', text: '好呀好呀！让我准备一下！' },
      ],
      chapter: '第一章：三亚之旅',
    },
  },
]

export const useEditorStore = create<EditorState>((set) => ({
  projectId: '1',
  projectName: '时尚顽童流浪三亚',
  characters: initialCharacters,
  scenes: initialScenes,
  nodes: initialNodes,
  edges: [],
  selectedNodeId: null,

  setProjectInfo: (id, name) => set({ projectId: id, projectName: name }),

  addCharacter: (character) =>
    set((state) => ({ characters: [...state.characters, character] })),

  updateCharacter: (id, data) =>
    set((state) => ({
      characters: state.characters.map((c) =>
        c.id === id ? { ...c, ...data } : c
      ),
    })),

  deleteCharacter: (id) =>
    set((state) => ({
      characters: state.characters.filter((c) => c.id !== id),
    })),

  addScene: (scene) =>
    set((state) => ({ scenes: [...state.scenes, scene] })),

  updateScene: (id, data) =>
    set((state) => ({
      scenes: state.scenes.map((s) => (s.id === id ? { ...s, ...data } : s)),
    })),

  deleteScene: (id) =>
    set((state) => ({ scenes: state.scenes.filter((s) => s.id !== id) })),

  setNodes: (nodes) => set({ nodes }),

  setEdges: (edges) => set({ edges }),

  addNode: (node) => set((state) => ({ nodes: [...state.nodes, node] })),

  updateNode: (id, data) =>
    set((state) => ({
      nodes: state.nodes.map((n: any) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      ),
    })),

  deleteNode: (id) =>
    set((state) => ({
      nodes: state.nodes.filter((n: any) => n.id !== id),
      edges: state.edges.filter((e: any) => e.source !== id && e.target !== id),
    })),

  setSelectedNode: (id) => set({ selectedNodeId: id }),
}))
