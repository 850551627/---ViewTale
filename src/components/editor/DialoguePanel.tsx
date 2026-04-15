"use client"

import { useEditorStore } from "@/store/editorStore"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

export function DialoguePanel() {
  const { nodes, selectedNodeId, updateNode, characters } = useEditorStore()

  const selectedNode = nodes.find((n) => n.id === selectedNodeId)

  if (!selectedNode) return null

  const dialogues: any[] = selectedNode.data.dialogues || []

  const handleAddDialogue = () => {
    if (!selectedNodeId) return
    const newDialogue = {
      id: `d-${Date.now()}`,
      characterName: characters[0]?.name || '',
      text: '',
    }
    updateNode(selectedNodeId, {
      dialogues: [...dialogues, newDialogue],
    })
  }

  const handleUpdateDialogue = (index: number, field: string, value: string) => {
    if (!selectedNodeId) return
    const updated = [...dialogues]
    updated[index] = { ...updated[index], [field]: value }
    updateNode(selectedNodeId, { dialogues: updated })
  }

  const handleDeleteDialogue = (index: number) => {
    if (!selectedNodeId) return
    const updated = dialogues.filter((_: any, i: number) => i !== index)
    updateNode(selectedNodeId, { dialogues: updated })
  }

  return (
    <div className="flex flex-col h-full">
      {/* 标题 */}
      <div className="p-4 border-b border-[var(--color-border)]">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-[var(--color-text)]">💬 对话编辑</h3>
          <Button variant="ghost" size="sm">
            ✨ AI润色
          </Button>
        </div>
      </div>

      {/* 对话列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {dialogues.map((dialogue, index) => (
          <div
            key={dialogue.id}
            className="p-3 rounded-[var(--radius-sm)] bg-[var(--color-primary-lighter)]/30 border border-[var(--color-border)]"
          >
            {/* 角色和删除按钮 */}
            <div className="flex items-center justify-between mb-2">
              <select
                value={dialogue.characterName}
                onChange={(e) => handleUpdateDialogue(index, 'characterName', e.target.value)}
                className="text-sm bg-transparent border-none text-[var(--color-text)] focus:outline-none"
              >
                {characters.map((char) => (
                  <option key={char.id} value={char.name}>
                    {char.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleDeleteDialogue(index)}
                className="text-[var(--color-text-secondary)] hover:text-[var(--color-error)]"
              >
                ✕
              </button>
            </div>

            {/* 对话内容 */}
            <textarea
              value={dialogue.text}
              onChange={(e) => handleUpdateDialogue(index, 'text', e.target.value)}
              placeholder="输入对话内容..."
              className="w-full p-2 text-sm rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] resize-none focus:border-[var(--color-primary)] focus:outline-none"
              rows={2}
            />
          </div>
        ))}

        {/* 添加对话按钮 */}
        <button
          onClick={handleAddDialogue}
          className="w-full p-3 rounded-[var(--radius-sm)] border-2 border-dashed border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors text-sm"
        >
          + 添加对话
        </button>
      </div>

      {/* 章节设置 */}
      <div className="p-4 border-t border-[var(--color-border)]">
        <label className="text-xs text-[var(--color-text-secondary)]">章节</label>
        <Input
          value={selectedNode.data.chapter || ''}
          onChange={(e) => selectedNodeId && updateNode(selectedNodeId, { chapter: e.target.value })}
          placeholder="第一章：..."
          className="mt-1"
        />
      </div>
    </div>
  )
}
