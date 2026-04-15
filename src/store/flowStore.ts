import { create } from 'zustand'
import { FlowDocument, Node, Link, Pin, PinType } from '@/types/flow'

interface FlowState {
  document: FlowDocument
  selectedNodeId: number | null
  selectedPinId: number | null
  isConnecting: boolean
  connectingFromPinId: number | null

  // 文档操作
  newDocument: () => void
  loadDocument: (doc: FlowDocument) => void
  getDocument: () => FlowDocument

  // 节点操作
  addNode: (typeId: string, position: { x: number; y: number }) => number
  updateNodePosition: (id: number, position: { x: number; y: number }) => void
  updateNodeInputPin: (nodeId: number, pinName: string, value: any) => void
  deleteNode: (id: number) => void
  selectNode: (id: number | null) => void

  // 连接操作
  startConnecting: (pinId: number) => void
  endConnecting: (toPinId: number) => void
  cancelConnecting: () => void
  deleteLink: (id: number) => void
}

const createDefaultDocument = (): FlowDocument => ({
  is_open: true,
  node_pool: [
    {
      id: 1,
      type_id: 'entry',
      position: { x: 100, y: 200 },
      input_pin_list: [],
      output_pin_list: [
        { id: 2, type_id: 'flow', name: '输出', is_output: true }
      ]
    }
  ],
  link_pool: [],
  max_uid: 10
})

export const useFlowStore = create<FlowState>((set, get) => ({
  document: createDefaultDocument(),
  selectedNodeId: null,
  selectedPinId: null,
  isConnecting: false,
  connectingFromPinId: null,

  newDocument: () => set({ document: createDefaultDocument(), selectedNodeId: null }),

  loadDocument: (doc) => set({ document: doc, selectedNodeId: null }),

  getDocument: () => get().document,

  addNode: (typeId, position) => {
    const { document } = get()
    const newId = document.max_uid + 1

    // 查找节点类型定义
    const nodeDefs = getNodeInputOutputPins(typeId)

    const newNode: Node = {
      id: newId,
      type_id: typeId,
      position,
      input_pin_list: nodeDefs.inputPins.map((pin, idx) => ({
        id: newId * 100 + idx,
        type_id: pin.typeId as PinType,
        name: pin.name,
        is_output: false,
        val: pin.defaultVal
      })),
      output_pin_list: nodeDefs.outputPins.map((pin, idx) => ({
        id: newId * 100 + 50 + idx,
        type_id: pin.typeId as PinType,
        name: pin.name,
        is_output: true
      }))
    }

    set({
      document: {
        ...document,
        node_pool: [...document.node_pool, newNode],
        max_uid: newId
      }
    })

    return newId
  },

  updateNodePosition: (id, position) => {
    const { document } = get()
    set({
      document: {
        ...document,
        node_pool: document.node_pool.map(node =>
          node.id === id ? { ...node, position } : node
        )
      }
    })
  },

  updateNodeInputPin: (nodeId, pinName, value) => {
    const { document } = get()
    set({
      document: {
        ...document,
        node_pool: document.node_pool.map(node => {
          if (node.id !== nodeId) return node
          return {
            ...node,
            input_pin_list: node.input_pin_list.map(pin =>
              pin.name === pinName ? { ...pin, val: value } : pin
            )
          }
        })
      }
    })
  },

  deleteNode: (id) => {
    const { document } = get()
    // 删除节点及其所有连接
    const nodePinIds = new Set<number>()
    const node = document.node_pool.find(n => n.id === id)
    if (node) {
      node.input_pin_list.forEach(p => nodePinIds.add(p.id))
      node.output_pin_list.forEach(p => nodePinIds.add(p.id))
    }

    set({
      document: {
        ...document,
        node_pool: document.node_pool.filter(n => n.id !== id),
        link_pool: document.link_pool.filter(link =>
          !nodePinIds.has(link.input_pin_id) && !nodePinIds.has(link.output_pin_id)
        )
      },
      selectedNodeId: null
    })
  },

  selectNode: (id) => set({ selectedNodeId: id }),

  startConnecting: (pinId) => set({ isConnecting: true, connectingFromPinId: pinId }),

  endConnecting: (toPinId) => {
    const { document, connectingFromPinId } = get()
    if (!connectingFromPinId) return

    // 找到连接的引脚
    const fromPin = findPinById(document, connectingFromPinId)
    const toPin = findPinById(document, toPinId)

    if (!fromPin || !toPin) return
    if (fromPin.is_output === toPin.is_output) return // 不能连接同类型引脚
    if (!fromPin.is_output && toPin.is_output) return // 方向必须是从输出到输入

    const inputPinId = fromPin.is_output ? toPinId : connectingFromPinId
    const outputPinId = fromPin.is_output ? connectingFromPinId : toPinId

    // 检查是否已存在连接
    const exists = document.link_pool.some(
      l => l.input_pin_id === inputPinId || l.output_pin_id === outputPinId
    )
    if (exists) return

    const newLink: Link = {
      id: document.max_uid + 1,
      input_pin_id: inputPinId,
      output_pin_id: outputPinId
    }

    set({
      document: {
        ...document,
        link_pool: [...document.link_pool, newLink],
        max_uid: document.max_uid + 1
      },
      isConnecting: false,
      connectingFromPinId: null
    })
  },

  cancelConnecting: () => set({ isConnecting: false, connectingFromPinId: null }),

  deleteLink: (id) => {
    const { document } = get()
    set({
      document: {
        ...document,
        link_pool: document.link_pool.filter(l => l.id !== id)
      }
    })
  }
}))

// 辅助函数：获取节点的输入输出引脚定义
function getNodeInputOutputPins(typeId: string): {
  inputPins: { typeId: string; name: string; defaultVal?: any }[]
  outputPins: { typeId: string; name: string }[]
} {
  const defs: Record<string, { inputPins: { typeId: string; name: string; defaultVal?: any }[], outputPins: { typeId: string; name: string }[] }> = {
    'entry': { inputPins: [], outputPins: [{ typeId: 'flow', name: '输出' }] },
    'switch_scene': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'string', name: '场景ID', defaultVal: '' }], outputPins: [] },
    'switch_background': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'texture', name: '纹理', defaultVal: '' }, { typeId: 'float', name: '淡入时间', defaultVal: 1 }, { typeId: 'bool', name: '等待互动', defaultVal: true }], outputPins: [{ typeId: 'flow', name: '输出' }] },
    'add_foreground': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'texture', name: '纹理', defaultVal: '' }, { typeId: 'float', name: '淡入时间', defaultVal: 1 }], outputPins: [{ typeId: 'flow', name: '输出' }] },
    'show_letterboxing': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'float', name: '高度', defaultVal: 120 }, { typeId: 'float', name: '缓入时间', defaultVal: 1.5 }, { typeId: 'bool', name: '等待互动', defaultVal: false }], outputPins: [{ typeId: 'flow', name: '输出' }] },
    'show_subtitle': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'string', name: '文本', defaultVal: '' }, { typeId: 'float', name: '字符间隔', defaultVal: 0.03 }, { typeId: 'float', name: '底部距离', defaultVal: 40 }, { typeId: 'font', name: '字体', defaultVal: 'font' }, { typeId: 'int', name: '字号', defaultVal: 25 }, { typeId: 'color', name: '颜色', defaultVal: { r: 1, g: 1, b: 1, a: 1 } }, { typeId: 'bool', name: '等待互动', defaultVal: true }], outputPins: [{ typeId: 'flow', name: '输出' }] },
    'show_choice_button': {
      inputPins: [
        { typeId: 'flow', name: '输入' },
        { typeId: 'string', name: '分支文本1', defaultVal: '' },
        { typeId: 'string', name: '分支文本2', defaultVal: '' },
        { typeId: 'string', name: '分支文本3', defaultVal: '' },
        { typeId: 'string', name: '分支文本4', defaultVal: '' },
        { typeId: 'string', name: '分支文本5', defaultVal: '' },
        { typeId: 'font', name: '字体', defaultVal: 'font' },
        { typeId: 'int', name: '字号', defaultVal: 25 },
        { typeId: 'color', name: '默认颜色', defaultVal: { r: 1, g: 1, b: 1, a: 1 } },
        { typeId: 'color', name: '高亮颜色', defaultVal: { r: 0.4, g: 0.64, b: 0.27, a: 0.88 } },
        { typeId: 'color', name: '背景颜色', defaultVal: { r: 0, g: 0, b: 0, a: 0.69 } },
        { typeId: 'color', name: '边框颜色', defaultVal: { r: 0.37, g: 0.37, b: 0.37, a: 0.69 } },
        { typeId: 'int', name: '按钮间隔', defaultVal: 20 },
        { typeId: 'vector2', name: '按钮内边距', defaultVal: { x: 100, y: 12 } },
        { typeId: 'float', name: '屏幕底部距离', defaultVal: 150 },
        { typeId: 'float', name: '按钮最小宽度', defaultVal: 400 }
      ],
      outputPins: [
        { typeId: 'flow', name: '分支1' },
        { typeId: 'flow', name: '分支2' },
        { typeId: 'flow', name: '分支3' },
        { typeId: 'flow', name: '分支4' },
        { typeId: 'flow', name: '分支5' }
      ]
    },
    'delay': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'float', name: '时长(秒)', defaultVal: 1 }], outputPins: [{ typeId: 'flow', name: '输出' }] },
    'wait_interaction': { inputPins: [{ typeId: 'flow', name: '输入' }], outputPins: [{ typeId: 'flow', name: '输出' }] },
    'play_audio': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'audio', name: '音频', defaultVal: '' }, { typeId: 'float', name: '音量', defaultVal: 1 }, { typeId: 'bool', name: '循环', defaultVal: false }], outputPins: [{ typeId: 'flow', name: '输出' }] },
    'branch': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'bool', name: '条件', defaultVal: true }], outputPins: [{ typeId: 'flow', name: '真' }, { typeId: 'flow', name: '假' }] },
    'print': { inputPins: [{ typeId: 'flow', name: '输入' }, { typeId: 'string', name: '内容', defaultVal: '' }], outputPins: [{ typeId: 'flow', name: '输出' }] },
  }

  return defs[typeId] || { inputPins: [], outputPins: [] }
}

// 辅助函数：通过ID查找引脚
function findPinById(doc: FlowDocument, pinId: number): Pin | undefined {
  for (const node of doc.node_pool) {
    const pin = node.input_pin_list.find(p => p.id === pinId)
    if (pin) return pin
    const pout = node.output_pin_list.find(p => p.id === pinId)
    if (pout) return pout
  }
  return undefined
}
