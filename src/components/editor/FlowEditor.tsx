"use client"

import { useCallback, useState, useMemo } from 'react'
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  NodeTypes,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useSceneStore } from '@/store/sceneStore'
import { Dialogue } from '@/types/scene'

// 自定义对话节点
function DialogueNode({ data, selected }: any) {
  const dialogue = data.dialogue as Dialogue | undefined
  const sceneName = data.sceneName as string
  const dialogueIndex = data.dialogueIndex as number

  return (
    <div className={`px-4 py-3 rounded-lg shadow-md min-w-[200px] ${
      selected ? 'bg-blue-50 border-2 border-blue-500' : 'bg-white border border-gray-300'
    }`}>
      <div className="text-xs text-gray-500 mb-1">{sceneName}</div>
      <div className="text-sm font-medium">
        {dialogue?.characterName || '旁白'}
      </div>
      <div className="text-xs text-gray-600 mt-1 line-clamp-2">
        {dialogue?.content || '（空对话）'}
      </div>
      {dialogue?.choices && dialogue.choices.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-200">
          <div className="text-xs text-blue-600">⚡ {dialogue.choices.length}个选项</div>
        </div>
      )}
      <div className="text-xs text-gray-400 mt-1">#{dialogueIndex + 1}</div>
    </div>
  )
}

// 分支节点
function ChoiceNode({ data, selected }: any) {
  const choices = data.choices as any[]

  return (
    <div className={`px-4 py-3 rounded-lg shadow-md min-w-[180px] ${
      selected ? 'bg-purple-50 border-2 border-purple-500' : 'bg-purple-100 border border-purple-300'
    }`}>
      <div className="text-xs text-purple-600 mb-2 font-medium">🎯 分支选择</div>
      {choices?.map((choice, i) => (
        <div key={i} className="text-xs text-gray-700 py-1">
          {i + 1}. {choice.text}
        </div>
      ))}
    </div>
  )
}

const nodeTypes: NodeTypes = {
  dialogue: DialogueNode,
  choice: ChoiceNode,
}

interface FlowEditorProps {
  onClose?: () => void
}

export function FlowEditor({ onClose }: FlowEditorProps) {
  const { document } = useSceneStore()

  // 构建节点和边
  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node[] = []
    const edges: Edge[] = []

    document.scenes.forEach((scene, sceneIndex) => {
      scene.dialogues.forEach((dialogue, dialogueIndex) => {
        const nodeId = `${scene.id}-${dialogue.id}`

        // 确定节点类型
        const nodeType = dialogue.type === 'choice' ? 'choice' : 'dialogue'

        // 计算位置 - 使用网格布局
        const row = Math.floor(dialogueIndex / 2)
        const col = sceneIndex % 3
        const x = col * 320 + 50
        const y = row * 150 + sceneIndex * 50 + 50

        nodes.push({
          id: nodeId,
          type: nodeType,
          position: { x, y },
          data: {
            dialogue,
            sceneName: scene.name,
            dialogueIndex,
            choices: dialogue.choices,
          },
        })

        // 添加边（连接到下一个对话）
        if (dialogueIndex < scene.dialogues.length - 1) {
          const nextNodeId = `${scene.id}-${scene.dialogues[dialogueIndex + 1].id}`
          edges.push({
            id: `${nodeId}-${nextNodeId}`,
            source: nodeId,
            target: nextNodeId,
            animated: true,
            style: { stroke: '#888' },
          })
        }

        // 如果有选项，添加分支边
        if (dialogue.choices) {
          dialogue.choices.forEach((choice, choiceIndex) => {
            if (choice.targetSceneId) {
              // 跳转到其他场景
              const targetScene = document.scenes.find(s => s.id === choice.targetSceneId)
              if (targetScene && targetScene.dialogues.length > 0) {
                const targetNodeId = `${choice.targetSceneId}-${targetScene.dialogues[0].id}`
                edges.push({
                  id: `${nodeId}-choice-${choiceIndex}`,
                  source: nodeId,
                  target: targetNodeId,
                  label: choice.text,
                  style: { stroke: '#9b59b6', strokeWidth: 2 },
                  animated: false,
                })
              }
            }
          })
        }
      })
    })

    return { initialNodes: nodes, initialEdges: edges }
  }, [document])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
      >
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
        />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
      </ReactFlow>
    </div>
  )
}
