"use client"

import { useCallback, useState, useMemo, useEffect } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  NodeTypes,
  OnConnect,
  OnNodesChange,
  OnEdgesChange,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import FlowNode from './FlowNode'
import { useFlowStore } from '@/store/flowStore'
import { Button } from '@/components/ui/Button'
import { Modal, ModalHeader, ModalContent, ModalFooter } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'

// 节点类型
const nodeTypes: NodeTypes = {
  flowNode: FlowNode,
}

// 节点分类
const NODE_CATEGORIES = {
  '流程控制': ['entry', 'branch', 'loop', 'switch_scene', 'switch_to_game_scene'],
  '演出效果': ['switch_background', 'add_foreground', 'remove_foreground', 'move_foreground', 'show_letterboxing', 'hide_letterboxing', 'show_subtitle', 'hide_subtitle', 'show_dialog_box', 'hide_dialog_box', 'transition_fade_in', 'transition_fade_out', 'show_choice_button', 'play_video'],
  '时间控制': ['delay', 'wait_interaction'],
  '音频': ['play_audio', 'stop_audio', 'stop_all_audio'],
  '环境变量': ['save_global', 'load_global'],
  '调试': ['print'],
}

// 节点名称映射
const NODE_NAMES: Record<string, string> = {
  'entry': '入口节点',
  'switch_scene': '跳转场景',
  'switch_background': '切换背景',
  'add_foreground': '添加前景',
  'remove_foreground': '删除前景',
  'move_foreground': '移动前景',
  'show_letterboxing': '显示遮幅',
  'hide_letterboxing': '隐藏遮幅',
  'show_subtitle': '显示字幕',
  'hide_subtitle': '隐藏字幕',
  'show_dialog_box': '显示对话框',
  'hide_dialog_box': '隐藏对话框',
  'transition_fade_in': '淡入转场',
  'transition_fade_out': '淡出转场',
  'show_choice_button': '分支按钮',
  'play_video': '播放视频',
  'delay': '延迟',
  'wait_interaction': '等待互动',
  'play_audio': '播放音频',
  'stop_audio': '停止音频',
  'stop_all_audio': '停止全部音频',
  'branch': '分支判断',
  'loop': '循环',
  'save_global': '存储变量',
  'load_global': '读取变量',
  'print': '打印',
}

interface FlowEditorProps {
  projectId: string
}

export function FlowEditor({ projectId }: FlowEditorProps) {
  const [showNodeMenu, setShowNodeMenu] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('流程控制')
  const [rightPanelWidth, setRightPanelWidth] = useState(280)
  const [isResizingRight, setIsResizingRight] = useState(false)

  const {
    document,
    addNode,
    updateNodePosition,
    updateNodeInputPin,
    deleteNode,
    selectNode,
    selectedNodeId,
  } = useFlowStore()

  // 获取当前选中的节点
  const selectedNode = selectedNodeId !== null
    ? document.node_pool.find(n => n.id === selectedNodeId)
    : null

  // 转换store数据到React Flow格式
  const initialNodes: Node[] = useMemo(() => {
    return document.node_pool.map(node => ({
      id: String(node.id),
      type: 'flowNode',
      position: node.position,
      data: {
        label: NODE_NAMES[node.type_id] || node.type_id,
        type_id: node.type_id,
        input_pin_list: node.input_pin_list,
        output_pin_list: node.output_pin_list,
      },
      selected: node.id === selectedNodeId,
    }))
  }, [document.node_pool, selectedNodeId])

  const initialEdges: Edge[] = useMemo(() => {
    return document.link_pool.map(link => ({
      id: String(link.id),
      source: String(document.node_pool.find(n =>
        n.output_pin_list.some(p => p.id === link.output_pin_id)
      )?.id || ''),
      target: String(document.node_pool.find(n =>
        n.input_pin_list.some(p => p.id === link.input_pin_id)
      )?.id || ''),
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#E91E63', strokeWidth: 2 },
    }))
      .filter(e => e.source && e.target)
  }, [document.link_pool, document.node_pool])

  const [nodes, setNodes] = useNodesState(initialNodes)
  const [edges, setEdges] = useEdgesState(initialEdges)

  // 同步nodes变化到store
  const onNodesChange: OnNodesChange = useCallback((changes) => {
    setNodes((nds) => applyNodeChanges(changes, nds))

    // 更新位置到store
    changes.forEach(change => {
      if (change.type === 'position' && change.position && change.dragging === false) {
        updateNodePosition(Number(change.id), change.position)
      }
    })
  }, [setNodes, updateNodePosition])

  const onEdgesChange: OnEdgesChange = useCallback((changes) => {
    setEdges((eds) => applyEdgeChanges(changes, eds))
  }, [setEdges])

  const onConnect: OnConnect = useCallback((connection: Connection) => {
    setEdges((eds) => addEdge({
      ...connection,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#E91E63', strokeWidth: 2 },
    }, eds))
  }, [setEdges])

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    selectNode(Number(node.id))
  }, [selectNode])

  const onPaneClick = useCallback(() => {
    selectNode(null)
  }, [selectNode])

  // 添加节点
  const handleAddNode = useCallback((typeId: string) => {
    const newId = addNode(typeId, { x: 200 + Math.random() * 200, y: 200 + Math.random() * 200 })
    setShowNodeMenu(false)
  }, [addNode])

  // 删除选中节点
  const handleDeleteNode = useCallback(() => {
    if (selectedNodeId) {
      deleteNode(selectedNodeId)
    }
  }, [selectedNodeId, deleteNode])

  // 获取当前分类的节点
  const currentCategoryNodes = NODE_CATEGORIES[selectedCategory as keyof typeof NODE_CATEGORIES] || []

  // AE风格右侧面板拖拽调整宽度
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizingRight) {
        const newWidth = Math.max(200, Math.min(window.innerWidth - e.clientX, 500))
        setRightPanelWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      setIsResizingRight(false)
    }

    if (isResizingRight) {
      window.document.addEventListener('mousemove', handleMouseMove)
      window.document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      window.document.removeEventListener('mousemove', handleMouseMove)
      window.document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizingRight])

  return (
    <div className="h-full w-full relative">
      {/* 工具栏 */}
      <div className="absolute top-2 left-2 z-10 flex gap-2">
        <Button size="sm" onClick={() => setShowNodeMenu(true)}>
          + 添加节点
        </Button>
        {selectedNodeId && (
          <Button size="sm" variant="danger" onClick={handleDeleteNode}>
            删除节点
          </Button>
        )}
      </div>

      {/* React Flow 画布 */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
      >
        <Background variant={BackgroundVariant.Dots} gap={15} size={1} color="#ddd" />
        <Controls />
        <MiniMap nodeColor={(node) => {
          const data = node.data as any
          const colors: Record<string, string> = {
            'entry': '#33cc55',
            'switch_scene': '#4d80e6',
            'switch_background': '#3399cc',
            'show_choice_button': '#e66666',
            'branch': '#cc9933',
          }
          return colors[data.type_id] || '#999999'
        }} />
      </ReactFlow>

      {/* 右侧属性面板 - AE风格可调整宽度 */}
      {selectedNode && (
        <>
          {/* 拖拽调整宽度 */}
          <div
            className={`absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-[#E91E63] transition-colors z-10 ${
              isResizingRight ? 'bg-[#E91E63]' : ''
            }`}
            onMouseDown={(e) => {
              e.preventDefault()
              setIsResizingRight(true)
            }}
          />
          <aside
            className="absolute right-0 top-0 bottom-0 bg-[var(--color-surface)] border-l border-[var(--color-border)] overflow-y-auto p-4"
            style={{ width: rightPanelWidth }}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium">节点属性</h3>
              <button
                onClick={() => selectNode(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            {/* 节点类型 */}
            <div className="mb-4">
              <label className="text-xs text-[var(--color-text-secondary)]">节点类型</label>
              <div className="mt-1 px-2 py-1.5 bg-gray-100 rounded text-sm font-medium">
                {NODE_NAMES[selectedNode.type_id] || selectedNode.type_id}
              </div>
            </div>

            {/* 节点输入属性 */}
            <div className="space-y-3">
              {selectedNode.input_pin_list
                .filter(pin => pin.type_id !== 'flow')
                .map(pin => {
                  const pinName = pin.name || ''
                  return (<div key={pin.id}>
                    <label className="text-xs text-[var(--color-text-secondary)]">{pinName}</label>
                    {pin.type_id === 'string' || pin.type_id === 'texture' || pin.type_id === 'audio' || pin.type_id === 'font' ? (
                      <Input
                        value={String(pin.val || '')}
                        onChange={(e) => updateNodeInputPin(selectedNode.id, pinName, e.target.value)}
                        className="mt-1"
                        placeholder={pinName}
                      />
                    ) : pin.type_id === 'float' || pin.type_id === 'int' ? (
                      <Input
                        type="number"
                        value={pin.val ?? 0}
                        onChange={(e) => updateNodeInputPin(selectedNode.id, pinName, parseFloat(e.target.value) || 0)}
                        className="mt-1"
                      />
                    ) : pin.type_id === 'bool' ? (
                      <div className="mt-1 flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(pin.val)}
                          onChange={(e) => updateNodeInputPin(selectedNode.id, pinName, e.target.checked)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">{pin.val ? '是' : '否'}</span>
                      </div>
                    ) : pin.type_id === 'color' ? (
                      <div className="flex gap-2 mt-1">
                        <input
                          type="color"
                          value={pin.val ? '#' + [pin.val.r, pin.val.g, pin.val.b].map(c => Math.round((c || 0) * 255).toString(16).padStart(2, '0')).join('') : '#000000'}
                          onChange={(e) => {
                            const hex = e.target.value
                            updateNodeInputPin(selectedNode.id, pinName, {
                              r: parseInt(hex.slice(1, 3), 16) / 255,
                              g: parseInt(hex.slice(3, 5), 16) / 255,
                              b: parseInt(hex.slice(5, 7), 16) / 255,
                              a: pin.val?.a ?? 1
                            })
                          }}
                          className="w-8 h-8 rounded cursor-pointer"
                        />
                        <Input
                          value={JSON.stringify(pin.val)}
                          onChange={(e) => {
                            try {
                              updateNodeInputPin(selectedNode.id, pinName, JSON.parse(e.target.value))
                            } catch {}
                          }}
                          className="flex-1 text-xs"
                        />
                      </div>
                    ) : (
                      <Input
                        value={String(pin.val || '')}
                        onChange={(e) => updateNodeInputPin(selectedNode.id, pinName, e.target.value)}
                        className="mt-1"
                      />
                    )}
                  </div>)
                })}
            </div>

            {/* 删除按钮 */}
            <div className="mt-6 pt-4 border-t border-[var(--color-border)]">
              <Button
                variant="danger"
                size="sm"
                className="w-full"
                onClick={handleDeleteNode}
              >
                删除节点
              </Button>
            </div>
          </aside>
        </>
      )}

      {/* 节点菜单 */}
      {showNodeMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl w-[600px] max-h-[500px] flex overflow-hidden">
            {/* 左侧分类 */}
            <div className="w-36 bg-gray-50 border-r border-gray-200 p-2">
              {Object.keys(NODE_CATEGORIES).map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`w-full text-left px-3 py-2 rounded text-sm ${
                    selectedCategory === category
                      ? 'bg-[#E91E63] text-white'
                      : 'hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* 右侧节点列表 */}
            <div className="flex-1 p-3 overflow-y-auto">
              <div className="grid grid-cols-2 gap-2">
                {currentCategoryNodes.map(typeId => (
                  <button
                    key={typeId}
                    onClick={() => handleAddNode(typeId)}
                    className="p-3 text-left rounded border border-gray-200 hover:border-[#E91E63] hover:bg-pink-50 transition-colors"
                  >
                    <div className="font-medium text-sm">{NODE_NAMES[typeId] || typeId}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 关闭按钮 */}
            <button
              onClick={() => setShowNodeMenu(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
