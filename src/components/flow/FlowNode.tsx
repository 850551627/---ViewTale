"use client"

import { memo } from 'react'
import { Handle, Position, NodeProps } from '@xyflow/react'
import { getNodeTypeDef, Pin } from '@/types/flow'

// 节点颜色
const getNodeColor = (typeId: string): string => {
  const colors: Record<string, string> = {
    'entry': '#33cc55',
    'switch_scene': '#4d80e6',
    'switch_background': '#3399cc',
    'add_foreground': '#3399cc',
    'show_letterboxing': '#666688',
    'show_subtitle': '#eeeebb',
    'show_choice_button': '#e66666',
    'delay': '#888888',
    'wait_interaction': '#888888',
    'play_audio': '#4eb89d',
    'branch': '#cc9933',
    'print': '#888888',
  }
  return colors[typeId] || '#999999'
}

// 获取节点显示名称
const getNodeName = (typeId: string): string => {
  const names: Record<string, string> = {
    'entry': '入口',
    'switch_scene': '跳转场景',
    'switch_background': '切换背景',
    'add_foreground': '添加前景',
    'remove_foreground': '删除前景',
    'show_letterboxing': '显示遮幅',
    'show_subtitle': '显示字幕',
    'show_choice_button': '分支按钮',
    'hide_subtitle': '隐藏字幕',
    'delay': '延迟',
    'wait_interaction': '等待互动',
    'play_audio': '播放音频',
    'stop_audio': '停止音频',
    'stop_all_audio': '停止全部',
    'branch': '分支判断',
    'loop': '循环',
    'print': '打印',
  }
  return names[typeId] || typeId
}

// 类型定义
interface FlowNodeData {
  label: string
  type_id: string
  input_pin_list?: Pin[]
  output_pin_list?: Pin[]
  [key: string]: any
}

function FlowNode({ data, selected }: NodeProps) {
  const flowData = data as FlowNodeData
  const color = getNodeColor(flowData.type_id)
  const nodeName = getNodeName(flowData.type_id)

  // 获取输入引脚（排除flow类型，只显示有名称的）
  const inputPins = flowData.input_pin_list?.filter(p => p.type_id !== 'flow') || []
  const outputPins = flowData.output_pin_list?.filter(p => p.type_id !== 'flow') || []

  // 检查是否有flow输出
  const hasFlowOutput = flowData.output_pin_list?.some(p => p.type_id === 'flow')
  const hasFlowInput = flowData.input_pin_list?.some(p => p.type_id === 'flow')

  return (
    <div
      className={`
        min-w-[140px] rounded-lg border-2 transition-all duration-200 overflow-hidden
        ${selected ? 'border-[#E91E63] shadow-lg' : 'border-[#ccc]'}
      `}
      style={{ backgroundColor: '#fff' }}
    >
      {/* 标题栏 */}
      <div
        className="px-3 py-2 text-white text-sm font-medium flex items-center gap-2"
        style={{ backgroundColor: color }}
      >
        <span>{nodeName}</span>
      </div>

      {/* 输入引脚（非flow） */}
      {inputPins.length > 0 && (
        <div className="px-2 py-1 bg-gray-50 text-xs space-y-1">
          {inputPins.map((pin) => (
            <div key={pin.id} className="flex items-center gap-1">
              <span className="text-gray-500">{pin.name}:</span>
              <span className="text-gray-700 truncate max-w-[80px]">
                {String(pin.val ?? '')}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* 输入Handle */}
      {hasFlowInput && (
        <Handle
          type="target"
          position={Position.Top}
          className="!bg-[#E91E63] !w-3 !h-3 !border-2 !border-white"
        />
      )}

      {/* 输出Handle */}
      {hasFlowOutput && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!bg-[#E91E63] !w-3 !h-3 !border-2 !border-white"
        />
      )}

      {/* 输出引脚（非flow） */}
      {outputPins.length > 0 && (
        <div className="px-2 py-1 bg-gray-50 text-xs">
          {outputPins.map((pin) => (
            <div key={pin.id} className="text-gray-700">
              {pin.name}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default memo(FlowNode)
