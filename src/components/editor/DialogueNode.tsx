"use client"

import { Handle, Position } from "@xyflow/react"

type DialogueNodeData = {
  label: string
  chapter?: string
  dialogues?: { id: string; characterName?: string; text: string }[]
  color?: string
}

export type { DialogueNodeData }

export function DialogueNode(props: any) {
  const data = props.data || {}
  const selected = props.selected || false

  return (
    <div
      className={`
        min-w-[160px] px-4 py-3 rounded-[var(--radius-md)] bg-[var(--color-surface)]
        border-2 transition-all duration-200
        ${selected ? "border-[var(--color-primary)] shadow-[var(--shadow-card-hover)]" : "border-[var(--color-border)]"}
        hover:border-[var(--color-primary-light)]
      `}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-[var(--color-primary)] !w-3 !h-3 !border-2 !border-white"
      />

      {data?.chapter && (
        <div className="text-xs text-[var(--color-primary)] mb-1 font-medium">
          {data.chapter}
        </div>
      )}

      <div className="font-medium text-[var(--color-text)] text-sm">
        {data?.label || '节点'}
      </div>

      <div className="text-xs text-[var(--color-text-secondary)] mt-1">
        {data?.dialogues?.length || 0} 句对话
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-[var(--color-primary)] !w-3 !h-3 !border-2 !border-white"
      />
    </div>
  )
}
