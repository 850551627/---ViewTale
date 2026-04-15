"use client"

import { useEditorStore } from "@/store/editorStore"

export function SceneList() {
  const { scenes, addScene, deleteScene } = useEditorStore()

  const handleAddScene = () => {
    const newId = `scene-${Date.now()}`
    addScene({
      id: newId,
      name: `新场景${scenes.length + 1}`,
    })
  }

  return (
    <div className="space-y-2">
      {scenes.map((scene) => (
        <div
          key={scene.id}
          className="flex items-center gap-2 p-2 rounded-[var(--radius-sm)] hover:bg-[var(--color-primary-lighter)] cursor-pointer group"
        >
          {/* 场景缩略图占位 */}
          <div className="w-10 h-10 rounded-[var(--radius-sm)] bg-[var(--color-primary-lighter)] flex items-center justify-center text-xl">
            🏞️
          </div>

          {/* 场景名 */}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-[var(--color-text)] truncate">
              {scene.name}
            </div>
          </div>

          {/* 删除按钮 */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              deleteScene(scene.id)
            }}
            className="opacity-0 group-hover:opacity-100 text-[var(--color-text-secondary)] hover:text-[var(--color-error)] transition-opacity"
          >
            ✕
          </button>
        </div>
      ))}

      {/* 添加场景 */}
      <button
        onClick={handleAddScene}
        className="w-full flex items-center justify-center gap-2 p-2 rounded-[var(--radius-sm)] border-2 border-dashed border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
      >
        <span className="text-lg">+</span>
        <span className="text-sm">添加场景</span>
      </button>
    </div>
  )
}
