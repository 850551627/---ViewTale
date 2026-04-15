"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useSceneStore } from "@/store/sceneStore"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { AssetLibraryPanel } from "./AssetPicker"
import { AssetPickerModal } from "./AssetPickerModal"
import { PreviewPanel } from "./PreviewPanel"
import { AIGenerateDialog } from "./AIGenerateDialog"
import { ScriptImportDialog } from "./ScriptImportDialog"
import { cn } from "@/lib/utils"
import { SceneCard } from "@/types/scene"

type ViewPanel = "scenes" | "characters" | "assets"

export function SceneEditor() {
  const {
    document: projectData,
    currentSceneId,
    selectedDialogueId,
    addScene,
    updateScene,
    deleteScene,
    selectScene,
    addDialogue,
    updateDialogue,
    deleteDialogue,
    selectDialogue,
    addCharacter,
    updateCharacter,
    exportProject,
  } = useSceneStore()

  const document = projectData

  const [leftPanel, setLeftPanel] = useState<ViewPanel>("scenes")
  const [leftPanelWidth, setLeftPanelWidth] = useState(280)
  const [isResizing, setIsResizing] = useState(false)
  const [rightPanelWidth, setRightPanelWidth] = useState(320)
  const [isResizingRight, setIsResizingRight] = useState(false)
  const [showAddScene, setShowAddScene] = useState(false)
  const [newSceneName, setNewSceneName] = useState("")
  const [showAddCharacter, setShowAddCharacter] = useState(false)
  const [newCharName, setNewCharName] = useState("")
  const [newCharColor, setNewCharColor] = useState("#E91E63")
  const [newCharSprite, setNewCharSprite] = useState("")
  const spriteInputRef = useRef<HTMLInputElement>(null)
  const [editingChar, setEditingChar] = useState<string | null>(null)
  const [showAssetPicker, setShowAssetPicker] = useState<"background" | "music" | "sprite" | null>(null)
  const [showAIGenerate, setShowAIGenerate] = useState(false)
  const [showScriptImport, setShowScriptImport] = useState(false)

  const currentScene = document.scenes.find(s => s.id === currentSceneId)
  const currentDialogue = currentScene?.dialogues.find(d => d.id === selectedDialogueId)

  // AE风格左侧面板拖拽
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizing) {
        const newWidth = Math.max(200, Math.min(e.clientX, 500))
        setLeftPanelWidth(newWidth)
      }
      if (isResizingRight) {
        const newWidth = Math.max(250, Math.min(window.innerWidth - e.clientX, 600))
        setRightPanelWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      setIsResizing(false)
      setIsResizingRight(false)
    }

    if (isResizing || isResizingRight) {
      window.document.addEventListener('mousemove', handleMouseMove)
      window.document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      window.document.removeEventListener('mousemove', handleMouseMove)
      window.document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing, isResizingRight])

  const handleAddScene = () => {
    if (newSceneName.trim()) {
      addScene({ name: newSceneName.trim() })
      setNewSceneName("")
      setShowAddScene(false)
    }
  }

  const handleAddCharacter = () => {
    if (newCharName.trim()) {
      const sprites: { [key: string]: string } = {}
      if (newCharSprite) {
        sprites["default"] = newCharSprite
      }
      addCharacter({
        name: newCharName.trim(),
        color: newCharColor,
        sprites
      })
      setNewCharName("")
      setNewCharColor("#E91E63")
      setNewCharSprite("")
      setShowAddCharacter(false)
    }
  }

  const handleAddDialogue = () => {
    if (currentSceneId) {
      addDialogue(currentSceneId, {
        characterName: document.characters[0]?.name || '',
        content: '',
        type: 'normal'
      })
    }
  }

  const handleExport = () => {
    const json = exportProject()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = window.document.createElement('a')
    link.href = url
    link.download = `${projectData.title || 'project'}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  // 立绘选择反馈
  const [spriteFeedback, setSpriteFeedback] = useState<string>("")

  const handleAssetPickerChange = (url: string) => {
    if (!currentSceneId || !currentScene) return

    if (showAssetPicker === "background") {
      updateScene(currentSceneId, { background: url })
    } else if (showAssetPicker === "music") {
      updateScene(currentSceneId, { backgroundMusic: url })
    } else if (showAssetPicker === "sprite") {
      // 获取当前选中的角色ID（左侧/中间/右侧）
      const selectedCharId = currentScene.characters?.left?.characterId ||
                           currentScene.characters?.center?.characterId ||
                           currentScene.characters?.right?.characterId

      if (selectedCharId) {
        const char = document.characters.find(c => c.id === selectedCharId)
        if (char) {
          updateCharacter(selectedCharId, {
            sprites: { ...char.sprites, default: url }
          })
          // 显示成功反馈
          setSpriteFeedback("立绘设置成功！")
          setTimeout(() => setSpriteFeedback(""), 2000)
        }
      } else {
        // 如果没有选中角色，提示用户
        setSpriteFeedback("请先在下方选择角色位置")
        setTimeout(() => setSpriteFeedback(""), 2000)
      }
    }
  }

  return (
    <div className="h-screen flex flex-col">
      {/* 顶部导航 */}
      <header className="h-12 flex items-center justify-between px-4 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="flex items-center gap-4">
          <Link href={`/chapters/${projectData.id}`} className="text-gray-500 hover:text-gray-700">
            ← 返回
          </Link>
          <h1 className="font-medium">{document.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={handleExport}>导出</Button>
          <Button size="sm" variant="ghost" onClick={() => setShowScriptImport(true)}>📝 导入脚本</Button>
          <Button size="sm" variant="ghost" onClick={() => setShowAIGenerate(true)}>🤖 AI生成</Button>
          <Link href={`/preview/${document.id}`}>
            <Button size="sm">预览</Button>
          </Link>
        </div>
      </header>

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧面板 */}
        <aside
          className="bg-[var(--color-surface)] border-r border-[var(--color-border)] flex flex-col relative"
          style={{ width: leftPanelWidth, flexShrink: 0 }}
        >
          {/* 拖拽条 */}
          <div
            className={`absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-pink-500 transition-colors ${isResizing ? 'bg-pink-500' : ''}`}
            onMouseDown={() => setIsResizing(true)}
          />

          {/* 标签切换 */}
          <div className="flex border-b border-[var(--color-border)]">
            <button
              onClick={() => setLeftPanel("scenes")}
              className={`flex-1 py-2 text-sm font-medium ${leftPanel === "scenes" ? 'text-amber-600 border-b-2 border-amber-600' : 'text-gray-500'}`}
            >
              场景
            </button>
            <button
              onClick={() => setLeftPanel("characters")}
              className={`flex-1 py-2 text-sm font-medium ${leftPanel === "characters" ? 'text-amber-600 border-b-2 border-amber-600' : 'text-gray-500'}`}
            >
              角色
            </button>
            <button
              onClick={() => setLeftPanel("assets")}
              className={`flex-1 py-2 text-sm font-medium ${leftPanel === "assets" ? 'text-amber-600 border-b-2 border-amber-600' : 'text-gray-500'}`}
            >
              素材库
            </button>
          </div>

          {/* 面板内容 */}
          <div className="flex-1 overflow-y-auto">
            {leftPanel === "scenes" ? (
              <div className="p-2">
                {/* 添加场景按钮 */}
                <button
                  onClick={() => setShowAddScene(true)}
                  className="w-full p-2 text-sm text-pink-500 border border-dashed border-pink-500 rounded hover:bg-pink-50 mb-2"
                >
                  + 添加场景
                </button>

                {/* 场景列表 */}
                <div className="space-y-1">
                  {document.scenes.map((scene, index) => (
                    <div key={scene.id}>
                      <div
                        onClick={() => selectScene(scene.id)}
                        onDoubleClick={() => {
                          selectScene(scene.id)
                          // 滚动到对话列表
                          setTimeout(() => {
                            const dialoguePanel = window.document.getElementById('dialogue-panel')
                            dialoguePanel?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                          }, 100)
                        }}
                        className={cn(
                          "p-2 rounded cursor-pointer group",
                          currentSceneId === scene.id ? 'bg-pink-100 border-l-4 border-pink-500' : 'hover:bg-gray-100'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium truncate">{scene.name}</span>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                            <button
                              onClick={(e) => { e.stopPropagation(); deleteScene(scene.id) }}
                              className="text-xs text-red-500 hover:text-red-700"
                            >
                              删除
                            </button>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {scene.dialogues.length} 句对话
                        </div>
                      </div>
                      {/* 添加场景素材按钮 */}
                      <button
                        onClick={() => {
                          selectScene(scene.id)
                          setLeftPanel('assets')
                        }}
                        className="w-full py-1 text-xs text-gray-400 hover:text-amber-600 hover:bg-gray-50 border border-dashed border-gray-200 rounded mb-1"
                      >
                        + 背景素材
                      </button>
                    </div>
                  ))}
                </div>

                {document.scenes.length === 0 && (
                  <div className="text-center text-gray-400 py-8 text-sm">
                    暂无场景<br />点击上方添加
                  </div>
                )}
              </div>
            ) : leftPanel === "characters" ? (
              <div className="p-2">
                {/* 添加角色按钮 */}
                <button
                  onClick={() => setShowAddCharacter(true)}
                  className="w-full p-2 text-sm text-pink-500 border border-dashed border-pink-500 rounded hover:bg-pink-50 mb-2"
                >
                  + 添加角色
                </button>

                {/* 角色列表 */}
                <div className="space-y-1">
                  {document.characters.map(char => (
                    <div key={char.id}>
                      <div
                        className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs overflow-hidden">
                          {char.sprites?.default ? (
                            <img src={char.sprites.default} alt={char.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: char.color }}>
                              {char.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <span className="text-sm flex-1">{char.name}</span>
                      </div>
                      {/* 添加角色素材按钮 - 点击打开素材选择器 */}
                      <button
                        onClick={() => {
                          // 先选中这个角色到场景左侧，然后打开素材选择器
                          if (currentSceneId) {
                            updateScene(currentSceneId, {
                              characters: { ...currentScene?.characters, left: { characterId: char.id, position: 'left' as const } }
                            })
                          }
                          setShowAssetPicker("sprite")
                        }}
                        className="w-full py-1 text-xs text-gray-400 hover:text-amber-600 hover:bg-gray-50 border border-dashed border-gray-200 rounded mb-1"
                      >
                        + 表情/动作素材 ({Object.keys(char.sprites || {}).length})
                      </button>
                    </div>
                  ))}
                </div>

                {document.characters.length === 0 && (
                  <div className="text-center text-gray-400 py-8 text-sm">
                    暂无角色<br />点击上方添加
                  </div>
                )}
              </div>
            ) : leftPanel === "assets" ? (
              <div className="h-full">
                <AssetLibraryPanel
                  onSelectBackground={(url) => {
                    if (currentSceneId) {
                      updateScene(currentSceneId, { background: url })
                    }
                  }}
                  onSelectMusic={(url) => {
                    if (currentSceneId) {
                      updateScene(currentSceneId, { backgroundMusic: url })
                    }
                  }}
                />
              </div>
            ) : null}
          </div>
        </aside>

        {/* 中央预览区 */}
        <main className="flex-1 flex flex-col">
          <PreviewPanel
            scene={currentScene}
            dialogue={currentDialogue}
            characters={document.characters}
            onAddDialogue={handleAddDialogue}
            onUpdateScene={(updates) => currentScene && updateScene(currentScene.id, updates)}
          />

          {/* 对话列表 */}
          <div id="dialogue-panel" className="h-48 bg-white border-t border-[var(--color-border)] overflow-y-auto">
            <div className="p-2">
              <div className="text-xs text-gray-500 mb-2">对话列表</div>
              <div className="space-y-1">
                {currentScene?.dialogues.map((dialogue, index) => (
                  <div
                    key={dialogue.id}
                    onClick={() => selectDialogue(dialogue.id)}
                    className={cn(
                      "p-2 rounded cursor-pointer flex items-center gap-2",
                      selectedDialogueId === dialogue.id ? 'bg-pink-100 border border-pink-300' : 'bg-gray-50 hover:bg-gray-100'
                    )}
                  >
                    <span className="text-xs text-gray-400 w-6">{index + 1}</span>
                    <span className="text-xs font-medium w-16 truncate">
                      {dialogue.type === 'narration' ? '旁白' : dialogue.characterName || '未设置'}
                    </span>
                    <span className="text-sm flex-1 truncate text-gray-600">
                      {dialogue.content || '（空）'}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); currentSceneId && deleteDialogue(currentSceneId, dialogue.id) }}
                      className="text-xs text-red-400 hover:text-red-600"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>

        {/* 右侧属性面板 */}
        <aside
          className="bg-[var(--color-surface)] border-l border-[var(--color-border)] flex flex-col relative overflow-y-auto"
          style={{ width: rightPanelWidth, flexShrink: 0 }}
        >
          {/* 拖拽条 */}
          <div
            className={`absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-pink-500 transition-colors ${isResizingRight ? 'bg-pink-500' : ''}`}
            onMouseDown={() => setIsResizingRight(true)}
          />

          <div className="p-4">
            <h3 className="font-medium mb-4">属性</h3>

            {currentDialogue ? (
              <div className="space-y-4">
                {/* 对话类型 */}
                <div>
                  <label className="text-xs text-gray-500">类型</label>
                  <div className="flex gap-1 mt-1">
                    {(['normal', 'thinking', 'narration'] as const).map(type => (
                      <button
                        key={type}
                        onClick={() => currentSceneId && updateDialogue(currentSceneId, currentDialogue.id, { type })}
                        className={cn(
                          "px-2 py-1 text-xs rounded",
                          currentDialogue.type === type ? 'bg-pink-500 text-white' : 'bg-gray-100'
                        )}
                      >
                        {type === 'normal' ? '对话' : type === 'thinking' ? '思考' : '旁白'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 角色选择 */}
                <div>
                  <label className="text-xs text-gray-500">角色</label>
                  <select
                    value={currentDialogue.characterId || ''}
                    onChange={(e) => currentSceneId && updateDialogue(currentSceneId, currentDialogue.id, {
                      characterId: e.target.value,
                      characterName: document.characters.find(c => c.id === e.target.value)?.name || ''
                    })}
                    className="w-full mt-1 p-2 border rounded text-sm"
                  >
                    <option value="">（无/旁白）</option>
                    {document.characters.map(char => (
                      <option key={char.id} value={char.id}>{char.name}</option>
                    ))}
                  </select>
                </div>

                {/* 对话内容 */}
                <div>
                  <label className="text-xs text-gray-500">对话内容</label>
                  <textarea
                    value={currentDialogue.content}
                    onChange={(e) => currentSceneId && updateDialogue(currentSceneId, currentDialogue.id, { content: e.target.value })}
                    className="w-full mt-1 p-2 border rounded text-sm min-h-[100px]"
                    placeholder="输入对话内容..."
                  />
                </div>

                {/* 立绘位置 */}
                {currentDialogue.characterId && (
                  <div>
                    <label className="text-xs text-gray-500">立绘位置</label>
                    <div className="flex gap-2 mt-1">
                      {(['left', 'center', 'right'] as const).map(pos => (
                        <button
                          key={pos}
                          onClick={() => {
                            if (!currentSceneId || !currentDialogue.characterId || !currentScene) return
                            const currentChars = currentScene.characters
                            const newChars: SceneCard['characters'] = {}
                            // 复制其他位置的角色（除了当前角色）
                            if (currentChars.left && currentChars.left.characterId !== currentDialogue.characterId) {
                              newChars.left = currentChars.left
                            }
                            if (currentChars.center && currentChars.center.characterId !== currentDialogue.characterId) {
                              newChars.center = currentChars.center
                            }
                            if (currentChars.right && currentChars.right.characterId !== currentDialogue.characterId) {
                              newChars.right = currentChars.right
                            }
                            // 设置新位置
                            const charData = { characterId: currentDialogue.characterId, position: pos } as { characterId: string; expression?: string; position: "left" | "center" | "right" }
                            if (pos === 'left') newChars.left = charData
                            else if (pos === 'center') newChars.center = charData
                            else if (pos === 'right') newChars.right = charData
                            updateScene(currentSceneId, { characters: newChars })
                          }}
                          className="flex-1 py-2 text-xs bg-gray-100 rounded hover:bg-gray-200"
                        >
                          {pos === 'left' ? '左' : pos === 'center' ? '中' : '右'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : currentScene ? (
              <div className="space-y-4">
                {/* 场景名称 */}
                <div>
                  <label className="text-xs text-gray-500">场景名称</label>
                  <Input
                    value={currentScene.name}
                    onChange={(e) => updateScene(currentScene.id, { name: e.target.value })}
                    className="mt-1"
                  />
                </div>

                {/* 背景图片 */}
                <div>
                  <label className="text-xs text-gray-500">背景图片</label>
                  <div className="mt-1 flex gap-2">
                    {currentScene.background && (
                      <div className="w-16 h-12 rounded overflow-hidden bg-gray-100 border">
                        <img
                          src={currentScene.background}
                          alt="预览"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowAssetPicker("background")}
                      className="flex-1"
                    >
                      {currentScene.background ? "更换背景" : "选择背景"}
                    </Button>
                  </div>
                </div>

                {/* 立绘位置 */}
                <div>
                  <label className="text-xs text-gray-500">立绘位置</label>
                  <div className="flex gap-2 mt-1">
                    <select
                      value={currentScene.characters?.left?.characterId || ""}
                      onChange={(e) => {
                        if (e.target.value) {
                          updateScene(currentScene.id, {
                            characters: { ...currentScene.characters, left: { characterId: e.target.value, position: "left" as const, x: 0, y: 0, scale: 1 } }
                          })
                        }
                      }}
                      className="flex-1 p-2 border rounded text-sm"
                    >
                      <option value="">无</option>
                      {document.characters.map(char => (
                        <option key={char.id} value={char.id}>{char.name}</option>
                      ))}
                    </select>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowAssetPicker("sprite")}
                    >
                      {currentScene.characters?.left?.characterId ? "更换" : "选择"}
                    </Button>
                  </div>
                  {/* 立绘选择反馈 */}
                  {spriteFeedback && (
                    <div className="text-xs text-green-600 mt-1">{spriteFeedback}</div>
                  )}
                </div>

                {/* 立绘位置微调 - X/Y/缩放 */}
                {currentScene.characters?.left?.characterId && (
                  <div className="space-y-2 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-gray-500">立绘微调</label>
                      <button
                        onClick={() => {
                          const left = currentScene.characters!.left!
                          updateScene(currentScene.id, {
                            characters: { ...currentScene.characters, left: { ...left, x: 0, y: 0, scale: 1 } }
                          })
                        }}
                        className="text-xs text-blue-500 hover:text-blue-700"
                      >
                        重置
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-xs text-gray-400">X</label>
                        <Input
                          type="number"
                          value={currentScene.characters.left?.x || 0}
                          onChange={(e) => {
                            const left = currentScene.characters!.left!
                            updateScene(currentScene.id, {
                              characters: { ...currentScene.characters, left: { ...left, x: Number(e.target.value) } }
                            })
                          }}
                          className="h-8"
                          placeholder="X"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400">Y</label>
                        <Input
                          type="number"
                          value={currentScene.characters.left?.y || 0}
                          onChange={(e) => {
                            const left = currentScene.characters!.left!
                            updateScene(currentScene.id, {
                              characters: { ...currentScene.characters, left: { ...left, y: Number(e.target.value) } }
                            })
                          }}
                          className="h-8"
                          placeholder="Y"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400">缩放</label>
                        <Input
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="3"
                          value={currentScene.characters.left?.scale || 1}
                          onChange={(e) => {
                            const left = currentScene.characters!.left!
                            updateScene(currentScene.id, {
                              characters: { ...currentScene.characters, left: { ...left, scale: Number(e.target.value) } }
                            })
                          }}
                          className="h-8"
                          placeholder="1"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 背景音乐 */}
                <div>
                  <label className="text-xs text-gray-500">背景音乐</label>
                  <div className="mt-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowAssetPicker("music")}
                      className="w-full"
                    >
                      {currentScene.backgroundMusic ? "🎵 已选择音乐" : "选择音乐"}
                    </Button>
                  </div>
                </div>

                {/* 转场效果 */}
                <div>
                  <label className="text-xs text-gray-500">转场效果</label>
                  <select
                    value={currentScene.transition?.type || 'fade'}
                    onChange={(e) => updateScene(currentScene.id, {
                      transition: { ...currentScene.transition, type: e.target.value as any }
                    })}
                    className="w-full mt-1 p-2 border rounded text-sm"
                  >
                    <option value="fade">淡入淡出</option>
                    <option value="slide">滑动</option>
                    <option value="none">无</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                选择一个场景或对话<br />查看属性
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* 添加场景弹窗 */}
      {showAddScene && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl w-80 p-4">
            <h3 className="font-medium mb-4">添加场景</h3>
            <Input
              value={newSceneName}
              onChange={(e) => setNewSceneName(e.target.value)}
              placeholder="场景名称"
              className="mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowAddScene(false)}>取消</Button>
              <Button onClick={handleAddScene}>添加</Button>
            </div>
          </div>
        </div>
      )}

      {/* 添加角色弹窗 */}
      {showAddCharacter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl w-80 p-4">
            <h3 className="font-medium mb-4">添加角色</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-500">角色名称</label>
                <Input
                  value={newCharName}
                  onChange={(e) => setNewCharName(e.target.value)}
                  placeholder="输入角色名称"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">角色颜色</label>
                <div className="flex gap-2 mt-1">
                  <input
                    type="color"
                    value={newCharColor}
                    onChange={(e) => setNewCharColor(e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer"
                  />
                  <Input
                    value={newCharColor}
                    onChange={(e) => setNewCharColor(e.target.value)}
                    className="flex-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-500">立绘图片</label>
                <input
                  ref={spriteInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (ev) => {
                        setNewCharSprite(ev.target?.result as string)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                />
                <div className="mt-1 flex gap-2 items-center">
                  {newCharSprite && (
                    <div className="w-12 h-12 rounded overflow-hidden bg-gray-100 border">
                      <img src={newCharSprite} alt="预览" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => spriteInputRef.current?.click()}
                  >
                    {newCharSprite ? "更换图片" : "上传立绘"}
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => {
                setShowAddCharacter(false)
                setNewCharSprite("")
              }}>取消</Button>
              <Button onClick={() => {
                handleAddCharacter()
                setNewCharSprite("")
              }}>添加</Button>
            </div>
          </div>
        </div>
      )}

      {/* 素材选择器弹窗 */}
      {showAssetPicker && currentScene && (
        <AssetPickerModal
          type={showAssetPicker}
          value={
            showAssetPicker === "background" ? currentScene.background || "" :
            showAssetPicker === "music" ? currentScene.backgroundMusic || "" : ""
          }
          onChange={handleAssetPickerChange}
          onClose={() => setShowAssetPicker(null)}
        />
      )}

      {/* AI生成弹窗 */}
      <AIGenerateDialog
        isOpen={showAIGenerate}
        onClose={() => setShowAIGenerate(false)}
      />

      {/* 脚本导入弹窗 */}
      <ScriptImportDialog
        isOpen={showScriptImport}
        onClose={() => setShowScriptImport(false)}
      />
    </div>
  )
}
