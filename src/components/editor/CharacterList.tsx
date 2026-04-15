"use client"

import { useEditorStore } from "@/store/editorStore"
import { Button } from "@/components/ui/Button"

export function CharacterList() {
  const { characters, addCharacter, deleteCharacter } = useEditorStore()

  const handleAddCharacter = () => {
    const newId = `char-${Date.now()}`
    addCharacter({
      id: newId,
      name: `新角色${characters.length + 1}`,
      color: "#E91E63",
      expressions: [],
    })
  }

  return (
    <div className="space-y-2">
      {characters.map((char) => (
        <div
          key={char.id}
          className="flex items-center gap-2 p-2 rounded-[var(--radius-sm)] hover:bg-[var(--color-primary-lighter)] cursor-pointer group"
        >
          {/* 角色头像占位 */}
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium"
            style={{ backgroundColor: char.color }}
          >
            {char.name.charAt(0)}
          </div>

          {/* 角色名 */}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-[var(--color-text)] truncate">
              {char.name}
            </div>
            <div className="text-xs text-[var(--color-text-secondary)]">
              {char.expressions.length} 个表情
            </div>
          </div>

          {/* 删除按钮 */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              deleteCharacter(char.id)
            }}
            className="opacity-0 group-hover:opacity-100 text-[var(--color-text-secondary)] hover:text-[var(--color-error)] transition-opacity"
          >
            ✕
          </button>
        </div>
      ))}

      {/* 添加角色 */}
      <button
        onClick={handleAddCharacter}
        className="w-full flex items-center justify-center gap-2 p-2 rounded-[var(--radius-sm)] border-2 border-dashed border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
      >
        <span className="text-lg">+</span>
        <span className="text-sm">添加角色</span>
      </button>
    </div>
  )
}
