"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { useEditorStore } from "@/store/editorStore"
import { DesktopPet } from "@/components/ai/DesktopPet"

type AssetType = "all" | "character" | "scene" | "bgm" | "se" | "voice"

interface Asset {
  id: string
  name: string
  type: AssetType
  preview?: string
  color?: string
  description?: string
}

// 模拟素材数据
const mockAssets: Asset[] = [
  { id: "1", name: "小红-微笑", type: "character", color: "#E91E63" },
  { id: "2", name: "三亚海滩", type: "scene" },
  { id: "3", name: "夏日.mp3", type: "bgm" },
  { id: "4", name: "海浪.mp3", type: "se" },
  { id: "5", name: "对话1.mp3", type: "voice" },
  { id: "6", name: "小红-生气", type: "character", color: "#E91E63" },
  { id: "7", name: "酒店房间", type: "scene" },
]

export default function GalleryPage({ params }: { params: { id: string } }) {
  const { id } = params as { id: string }

  const {
    characters,
    scenes,
    addCharacter,
    updateCharacter,
    deleteCharacter,
    addScene,
    updateScene,
    deleteScene,
  } = useEditorStore()

  const [activeTab, setActiveTab] = useState<AssetType>("all")
  const [aiMenuOpen, setAiMenuOpen] = useState(false)

  // 添加角色弹窗
  const [showAddCharacter, setShowAddCharacter] = useState(false)
  const [newCharName, setNewCharName] = useState("")
  const [newCharColor, setNewCharColor] = useState("#E91E63")

  // 添加场景弹窗
  const [showAddScene, setShowAddScene] = useState(false)
  const [newSceneName, setNewSceneName] = useState("")

  // 添加音频弹窗
  const [showAddAudio, setShowAddAudio] = useState(false)
  const [newAudioName, setNewAudioName] = useState("")
  const [newAudioType, setNewAudioType] = useState<"bgm" | "se" | "voice">("bgm")

  // 编辑角色弹窗
  const [editingChar, setEditingChar] = useState<any>(null)
  const [editCharName, setEditCharName] = useState("")
  const [editCharColor, setEditCharColor] = useState("")
  const [editCharDesc, setEditCharDesc] = useState("")
  const [editCharPersonality, setEditCharPersonality] = useState("")

  // 过滤素材
  const filteredAssets = activeTab === "all"
    ? mockAssets
    : mockAssets.filter((a) => a.type === activeTab)

  const getIcon = (type: AssetType) => {
    switch (type) {
      case "character": return "👤"
      case "scene": return "🏞️"
      case "bgm": return "🎵"
      case "se": return "🔊"
      case "voice": return "🎤"
      default: return "📁"
    }
  }

  // 处理添加角色
  const handleAddCharacter = () => {
    if (newCharName.trim()) {
      addCharacter({
        id: `char-${Date.now()}`,
        name: newCharName.trim(),
        color: newCharColor,
        expressions: [],
      })
      setNewCharName("")
      setNewCharColor("#E91E63")
      setShowAddCharacter(false)
    }
  }

  // 处理添加场景
  const handleAddScene = () => {
    if (newSceneName.trim()) {
      addScene({
        id: `scene-${Date.now()}`,
        name: newSceneName.trim(),
      })
      setNewSceneName("")
      setShowAddScene(false)
    }
  }

  // 处理编辑角色
  const handleEditCharacter = (char: any) => {
    setEditingChar(char)
    setEditCharName(char.name)
    setEditCharColor(char.color)
    setEditCharDesc(char.description || "")
    setEditCharPersonality(char.personality || "")
  }

  // 保存编辑后的角色
  const handleSaveCharacter = () => {
    if (editingChar && editCharName.trim()) {
      updateCharacter(editingChar.id, {
        name: editCharName.trim(),
        color: editCharColor,
        description: editCharDesc,
        personality: editCharPersonality,
      })
      setEditingChar(null)
    }
  }

  // 处理删除角色
  const handleDeleteCharacter = (charId: string) => {
    if (confirm("确定要删除这个角色吗？")) {
      deleteCharacter(charId)
    }
  }

  // 处理删除场景
  const handleDeleteScene = (sceneId: string) => {
    if (confirm("确定要删除这个场景吗？")) {
      deleteScene(sceneId)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/editor/${id}`} className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
              ← 返回
            </Link>
            <h1 className="text-xl font-bold text-[var(--color-text)]">素材库</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button>+ 上传素材</Button>
          </div>
        </div>
      </header>

      {/* 标签筛选 */}
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex gap-4 border-b border-[var(--color-border)]">
          {[
            { key: "all", label: "全部" },
            { key: "character", label: "角色" },
            { key: "scene", label: "场景" },
            { key: "bgm", label: "背景音乐" },
            { key: "se", label: "音效" },
            { key: "voice", label: "配音" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as AssetType)}
              className={`py-2 px-1 text-sm font-medium transition-colors relative ${
                activeTab === tab.key
                  ? "text-[var(--color-primary)]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
              }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-primary)]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 内容区域 */}
      <main className="max-w-6xl mx-auto px-6 py-4">
        {/* 角色管理 */}
        {(activeTab === "all" || activeTab === "character") && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-[var(--color-text)] flex items-center gap-2">
                👤 角色
              </h2>
              <Button size="sm" onClick={() => setShowAddCharacter(true)}>+ 添加角色</Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {characters.map((char) => (
                <Card
                  key={char.id}
                  className="p-4 cursor-pointer hover:border-[var(--color-primary)] group"
                  onClick={() => handleEditCharacter(char)}
                >
                  <div className="flex flex-col items-center">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl mb-2"
                      style={{ backgroundColor: char.color }}
                    >
                      {char.name.charAt(0)}
                    </div>
                    <div className="text-sm font-medium text-[var(--color-text)]">{char.name}</div>
                    <div className="text-xs text-[var(--color-text-secondary)] mt-1">
                      {char.expressions?.length || 0} 个表情
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteCharacter(char.id); }}
                      className="mt-2 opacity-0 group-hover:opacity-100 text-red-500 text-xs"
                    >
                      删除
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* 场景管理 */}
        {(activeTab === "all" || activeTab === "scene") && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-[var(--color-text)] flex items-center gap-2">
                🏞️ 场景
              </h2>
              <Button size="sm" onClick={() => setShowAddScene(true)}>+ 添加场景</Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {scenes.map((scene) => (
                <Card
                  key={scene.id}
                  className="h-32 cursor-pointer hover:border-[var(--color-primary)] group overflow-hidden"
                >
                  <div className="h-20 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-4xl">
                    🏞️
                  </div>
                  <div className="p-2 flex items-center justify-between">
                    <div className="text-sm font-medium text-[var(--color-text)] truncate">
                      {scene.name}
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteScene(scene.id); }}
                      className="opacity-0 group-hover:opacity-100 text-red-500 text-xs"
                    >
                      删除
                    </button>
                  </div>
                </Card>
              ))}
              {/* 添加场景卡片 */}
              <Card
                className="h-32 flex flex-col items-center justify-center cursor-pointer hover:border-[var(--color-primary)] border-2 border-dashed bg-[var(--color-primary-lighter)]/30"
                onClick={() => setShowAddScene(true)}
              >
                <span className="text-2xl text-[var(--color-primary)] mb-1">+</span>
                <span className="text-xs text-[var(--color-primary)]">添加场景</span>
              </Card>
            </div>
          </div>
        )}

        {/* 音频管理 */}
        {(activeTab === "all" || activeTab === "bgm" || activeTab === "se" || activeTab === "voice") && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-[var(--color-text)] flex items-center gap-2">
                🎵 音频
              </h2>
              <Button size="sm" onClick={() => setShowAddAudio(true)}>+ 添加音频</Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredAssets.filter(a => ['bgm', 'se', 'voice'].includes(a.type)).map((asset) => (
                <Card
                  key={asset.id}
                  className="p-4 cursor-pointer hover:border-[var(--color-primary)] group"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-14 h-14 rounded-lg bg-[var(--color-primary-lighter)] flex items-center justify-center text-2xl mb-2">
                      {getIcon(asset.type)}
                    </div>
                    <div className="text-sm font-medium text-[var(--color-text)] truncate w-full text-center">
                      {asset.name}
                    </div>
                    <div className="text-xs text-[var(--color-text-secondary)] mt-1">
                      {asset.type === 'bgm' ? '背景音乐' : asset.type === 'se' ? '音效' : '配音'}
                    </div>
                  </div>
                </Card>
              ))}
              {/* 添加音频卡片 */}
              <Card
                className="p-4 flex flex-col items-center justify-center cursor-pointer hover:border-[var(--color-primary)] border-2 border-dashed bg-[var(--color-primary-lighter)]/30"
                onClick={() => setShowAddAudio(true)}
              >
                <span className="text-2xl text-[var(--color-primary)] mb-1">+</span>
                <span className="text-xs text-[var(--color-primary)]">添加音频</span>
              </Card>
            </div>
          </div>
        )}
      </main>

      {/* 桌面宠物 */}
      <DesktopPet onOpenMenu={() => setAiMenuOpen(true)} />

      {/* AI 菜单弹窗 */}
      {aiMenuOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setAiMenuOpen(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-80 p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium">🤖 AI助手</h3>
              <button onClick={() => setAiMenuOpen(false)} className="text-gray-500">✕</button>
            </div>
            <div className="space-y-2">
              <button className="w-full p-3 text-left rounded hover:bg-pink-50">
                📝 生成剧本
              </button>
              <button className="w-full p-3 text-left rounded hover:bg-pink-50">
                ✨ 润色对白
              </button>
              <button className="w-full p-3 text-left rounded hover:bg-pink-50">
                🖼️ 生成立绘
              </button>
              <button className="w-full p-3 text-left rounded hover:bg-pink-50">
                🎵 生成配音
              </button>
            </div>
            <div className="mt-4 p-2 bg-yellow-50 rounded text-xs text-yellow-700">
              ⚠️ AI 功能暂未接入
            </div>
          </div>
        </div>
      )}

      {/* 添加角色弹窗 */}
      {showAddCharacter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAddCharacter(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-80 p-4">
            <h3 className="font-medium mb-4">添加角色</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">角色名称</label>
                <Input
                  value={newCharName}
                  onChange={(e) => setNewCharName(e.target.value)}
                  placeholder="输入角色名称"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">角色颜色</label>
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
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => setShowAddCharacter(false)}>取消</Button>
              <Button onClick={handleAddCharacter}>添加</Button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑角色弹窗 */}
      {editingChar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setEditingChar(null)} />
          <div className="relative bg-white rounded-lg shadow-xl w-96 p-4">
            <h3 className="font-medium mb-4">编辑角色</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">角色名称</label>
                <Input
                  value={editCharName}
                  onChange={(e) => setEditCharName(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">角色颜色</label>
                <div className="flex gap-2 mt-1">
                  <input
                    type="color"
                    value={editCharColor}
                    onChange={(e) => setEditCharColor(e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer"
                  />
                  <Input
                    value={editCharColor}
                    onChange={(e) => setEditCharColor(e.target.value)}
                    className="flex-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">角色描述</label>
                <Input
                  value={editCharDesc}
                  onChange={(e) => setEditCharDesc(e.target.value)}
                  placeholder="角色的外观描述"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">性格特点</label>
                <Input
                  value={editCharPersonality}
                  onChange={(e) => setEditCharPersonality(e.target.value)}
                  placeholder="角色的性格"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => setEditingChar(null)}>取消</Button>
              <Button onClick={handleSaveCharacter}>保存</Button>
            </div>
          </div>
        </div>
      )}

      {/* 添加场景弹窗 */}
      {showAddScene && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAddScene(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-80 p-4">
            <h3 className="font-medium mb-4">添加场景</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">场景名称</label>
                <Input
                  value={newSceneName}
                  onChange={(e) => setNewSceneName(e.target.value)}
                  placeholder="输入场景名称"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => setShowAddScene(false)}>取消</Button>
              <Button onClick={handleAddScene}>添加</Button>
            </div>
          </div>
        </div>
      )}

      {/* 添加音频弹窗 */}
      {showAddAudio && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAddAudio(false)} />
          <div className="relative bg-white rounded-lg shadow-xl w-80 p-4">
            <h3 className="font-medium mb-4">添加音频</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">音频名称</label>
                <Input
                  value={newAudioName}
                  onChange={(e) => setNewAudioName(e.target.value)}
                  placeholder="输入音频名称"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-secondary)]">音频类型</label>
                <div className="flex gap-2 mt-1">
                  {[
                    { key: "bgm", label: "背景音乐" },
                    { key: "se", label: "音效" },
                    { key: "voice", label: "配音" },
                  ].map((type) => (
                    <button
                      key={type.key}
                      onClick={() => setNewAudioType(type.key as any)}
                      className={`px-3 py-1.5 rounded-full text-sm ${
                        newAudioType === type.key
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-[var(--color-primary)]">
                <div className="text-3xl mb-2">📁</div>
                <div className="text-sm text-gray-500">点击或拖拽文件到这里</div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => setShowAddAudio(false)}>取消</Button>
              <Button onClick={() => setShowAddAudio(false)}>添加</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
