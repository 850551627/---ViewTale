"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useSceneStore } from "@/store/sceneStore"
import { useProjectListStore } from "@/store/projectListStore"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { cn } from "@/lib/utils"

interface ChapterCardProps {
  sceneId: string
  index: number
  isFlipped: boolean
  onFlip: () => void
  mousePosition?: { x: number; y: number }
  onDoubleClick?: () => void
}

function ChapterCard({ sceneId, index, isFlipped, onFlip, mousePosition, onDoubleClick }: ChapterCardProps) {
  const { document, updateScene, deleteScene } = useSceneStore()
  const scene = document.scenes.find(s => s.id === sceneId)
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState("")

  if (!scene) return null

  // 角色映射
  const getCharacterName = (charId?: string) => {
    if (!charId) return null
    return document.characters.find(c => c.id === charId)?.name || null
  }

  // 获取角色颜色
  const getCharacterColor = (charId?: string) => {
    if (!charId) return '#666'
    return document.characters.find(c => c.id === charId)?.color || '#666'
  }

  // 生成剧本内容
  const renderScriptContent = () => {
    return scene.dialogues.map((dialogue, idx) => {
      const charName = dialogue.type === 'narration' ? '旁白' : (getCharacterName(dialogue.characterId) || dialogue.characterName || '未知')
      const charColor = getCharacterColor(dialogue.characterId)

      return (
        <div key={idx} className="flex gap-2 py-1 px-2 hover:bg-gray-50">
          <span className="text-xs text-gray-400 w-6 flex-shrink-0">{idx + 1}</span>
          <span className="text-xs font-medium w-16 truncate flex-shrink-0" style={{ color: charColor }}>
            {charName}：
          </span>
          <span className={cn(
            "text-sm flex-1",
            dialogue.type === 'thinking' && "italic text-gray-500",
            dialogue.type === 'narration' && "text-gray-400"
          )}>
            {dialogue.content || '（空）'}
          </span>
        </div>
      )
    })
  }

  // 倾斜角度
  const rotation = -6 + (index % 3) * 6

  // 鼠标视差
  const parallaxX = mousePosition ? mousePosition.x * 3 : 0
  const parallaxY = mousePosition ? mousePosition.y * 3 : 0

  // 处理标题编辑
  const handleNameEdit = () => {
    setEditName(scene.name)
    setIsEditing(true)
  }

  const handleNameSave = () => {
    if (editName.trim()) {
      updateScene(scene.id, { name: editName.trim() })
    }
    setIsEditing(false)
  }

  // 灰黑渐变色系（基于索引）
  const grayGradients = [
    'from-gray-800 via-gray-700 to-gray-900',
    'from-slate-700 via-gray-600 to-slate-800',
    'from-zinc-700 via-gray-600 to-zinc-800',
    'from-neutral-700 via-gray-600 to-neutral-800',
    'from-stone-700 via-gray-600 to-stone-800',
  ]
  const grayGradient = grayGradients[index % grayGradients.length]

  return (
    <div
      className="group relative w-64 h-80 flex-shrink-0"
      style={{
        transform: `translateY(${parallaxY}px) rotate(${rotation + parallaxX}deg)`,
        transition: 'transform 0.15s ease-out',
      }}
      onDoubleClick={onDoubleClick}
      title="双击进入编辑"
    >
      {/* 卡片容器 - 使用条件渲染切换正背面 */}
      <div className="absolute inset-0 w-full h-full transition-all duration-500" style={{ perspective: '1000px' }}>
        {/* 正面 */}
        <div
          className={cn(
            "absolute inset-0 w-full h-full rounded-2xl shadow-xl overflow-hidden",
            isFlipped && "invisible"
          )}
          style={{
            background: `linear-gradient(135deg, #374151 0%, #4b5563 30%, #374151 70%, #1f2937 100%)`,
          }}
        >
          {/* 光泽效果 */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-white/10 to-transparent -skew-x-12" />

          {/* 边框 */}
          <div className="absolute inset-0 rounded-2xl border border-gray-500/30" />

          {/* 内容 */}
          <div className="h-full flex flex-col p-5 text-white relative z-10">
            <div className="text-xs text-gray-400 mb-2">第 {index + 1} 章</div>

            {isEditing ? (
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
                className="text-xl font-bold bg-white/10 border-gray-500/50 text-white"
                autoFocus
              />
            ) : (
              <h3
                className="text-xl font-bold mb-4 line-clamp-2 cursor-pointer hover:text-gray-200"
                onClick={handleNameEdit}
              >
                {scene.name}
              </h3>
            )}

            <div className="mt-auto space-y-2 text-sm text-gray-300">
              <div className="flex items-center gap-2">
                <span>💬</span>
                <span>{scene.dialogues.length} 句对话</span>
              </div>
              <div className="flex items-center gap-2">
                <span>👤</span>
                <span>{Object.values(scene.characters).filter(Boolean).length} 个角色</span>
              </div>
            </div>

            {/* 角色头像 */}
            {document.characters.length > 0 && (
              <div className="flex gap-1 mt-4">
                {Object.values(scene.characters).filter(Boolean).slice(0, 3).map((char, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 border-gray-500/50"
                    style={{ backgroundColor: getCharacterColor(char?.characterId) }}
                  >
                    {getCharacterName(char?.characterId)?.charAt(0) || '?'}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 按钮 */}
          <div className="absolute bottom-4 right-4 flex gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onFlip() }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
              title="查看剧本"
            >
              <span className="text-white">📝</span>
            </button>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation()
              e.preventDefault()
              if (confirm(`确定要删除"${scene.name}"吗？`)) {
                deleteScene(scene.id)
              }
            }}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500/70 hover:bg-red-600 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            title="删除"
          >
            <span className="text-white text-sm">×</span>
          </button>
        </div>

        {/* 背面 */}
        <div
          className={cn(
            "absolute inset-0 w-full h-full rounded-2xl shadow-xl overflow-hidden bg-white",
            !isFlipped && "invisible"
          )}
        >
          <div className="absolute inset-0 rounded-2xl border border-gray-300" />

          <div className="h-full flex flex-col">
            {/* 标题栏 */}
            <div className={`bg-gradient-to-r ${grayGradient} p-3 text-white`}>
              <div className="text-xs text-gray-300">第 {index + 1} 章</div>
              <h3 className="font-bold truncate">{scene.name}</h3>
            </div>

            {/* 剧本内容 */}
            <div className="flex-1 overflow-y-auto p-3">
              {scene.dialogues.length > 0 ? (
                renderScriptContent()
              ) : (
                <div className="text-center text-gray-400 py-8">暂无内容</div>
              )}
            </div>

            {/* 返回按钮 */}
            <div className="p-3 border-t">
              <button
                onClick={(e) => { e.stopPropagation(); onFlip() }}
                className="w-full py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium"
              >
                ← 返回
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ChaptersPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params?.id as string

  const { document: projectData, exportProject, importProject, newDocument, initProject, updateDocument, selectScene } = useSceneStore()
  const { updateProjectInfo } = useProjectListStore()
  const document = projectData
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set())
  const [showImport, setShowImport] = useState(false)
  const [importData, setImportData] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState("")
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  // 双击进入编辑界面
  const handleSceneDoubleClick = (sceneId: string) => {
    selectScene(sceneId)
    router.push(`/editor/${projectId}`)
  }

  // 初始化项目数据
  useEffect(() => {
    if (projectId) {
      initProject(projectId)
    }
  }, [projectId])

  // 鼠标移动视差效果
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // 如果没有场景，添加示例数据
  useEffect(() => {
    if (document.scenes.length === 0 && projectId) {
      const store = useSceneStore.getState()
      store.addScene({ name: "第1章 - 教室" })
      store.addScene({ name: "第2章 - 走廊" })
      store.addScene({ name: "第3章 - 操场" })

      // 添加示例角色
      store.addCharacter({ name: "小明", color: "#E91E63" })
      store.addCharacter({ name: "小红", color: "#2196F3" })

      // 添加示例对话
      const scenes = useSceneStore.getState().document.scenes
      if (scenes.length > 0) {
        store.addDialogue(scenes[0].id, {
          characterName: "小明",
          content: "今天天气真好啊！",
          type: "normal"
        })
        store.addDialogue(scenes[0].id, {
          characterName: "小红",
          content: "是啊，我们去操场走走吧！",
          type: "normal"
        })
      }
    }
  }, [document.scenes.length, projectId])

  const handleFlip = (sceneId: string) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev)
      if (newSet.has(sceneId)) {
        newSet.delete(sceneId)
      } else {
        newSet.add(sceneId)
      }
      return newSet
    })
  }

  const handleExport = () => {
    const json = exportProject()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = window.document.createElement('a')
    a.href = url
    a.download = `${projectData.title || 'project'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    if (importProject(importData)) {
      setShowImport(false)
      setImportData("")
      alert("导入成功！")
    } else {
      alert("导入失败，请检查JSON格式是否正确")
    }
  }

  const handleNewProject = () => {
    if (confirm("确定要新建项目吗？当前未保存的内容将会丢失。")) {
      newDocument()
      setFlippedCards(new Set())
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300">
      {/* 顶部导航 */}
      <header className="h-14 flex items-center justify-between px-6 bg-white/80 backdrop-blur-md shadow-sm border-b border-amber-400/20">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xl font-bold text-amber-700">
            ✦ AI视觉小说
          </Link>
          <span className="text-amber-400/50">|</span>
          <h1 className="font-medium text-gray-800">{document.title}</h1>
          <button
            onClick={() => { setEditTitle(document.title); setIsEditing(true) }}
            className="text-sm text-gray-500 hover:text-amber-600"
          >
            ✏️
          </button>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={handleNewProject}>
            新建项目
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setShowImport(true)}>
            导入
          </Button>
          <Button size="sm" variant="ghost" onClick={handleExport}>
            导出
          </Button>
          <Link href={`/preview/${document.id}`}>
            <Button size="sm" variant="secondary">预览</Button>
          </Link>
          <Link href={`/editor/${document.id}`}>
            <Button size="sm">编辑</Button>
          </Link>
        </div>
      </header>

      {/* 主内容区 - 居中显示 */}
      <main className="flex-1 overflow-auto p-8">
        <div className="min-h-full flex items-center justify-center">
          {document.scenes.length > 0 ? (
            <div className="flex gap-8 flex-wrap justify-center items-center max-w-5xl">
              {document.scenes.map((scene, index) => (
                <ChapterCard
                  key={scene.id}
                  sceneId={scene.id}
                  index={index}
                  isFlipped={flippedCards.has(scene.id)}
                  onFlip={() => handleFlip(scene.id)}
                  mousePosition={mousePosition}
                  onDoubleClick={() => handleSceneDoubleClick(scene.id)}
                />
              ))}

              {/* 添加新章节卡片 */}
              <div
                className="w-64 h-80 flex-shrink-0 rounded-2xl border-2 border-dashed border-amber-400/50 flex items-center justify-center hover:border-amber-400 hover:bg-amber-50/50 cursor-pointer transition-all"
                onClick={() => {
                  const store = useSceneStore.getState()
                  store.addScene({ name: `第${document.scenes.length + 1}章` })
                }}
              >
                <div className="text-center text-amber-600/70">
                  <div className="text-4xl mb-2">+</div>
                  <div className="text-sm font-medium">添加章节</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-6xl mb-4">📚</div>
              <div className="text-gray-500 mb-4">暂无章节</div>
              <Button onClick={() => {
                const store = useSceneStore.getState()
                store.addScene({ name: "第1章" })
              }}>
                添加第一章
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* 编辑标题弹窗 */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-80 p-4 border border-amber-400/30">
            <h3 className="font-medium mb-4 text-amber-800">编辑项目标题</h3>
            <Input
              value={editTitle || document.title}
              onChange={(e) => setEditTitle(e.target.value)}
              className="mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => { setIsEditing(false); setEditTitle("") }}>取消</Button>
              <Button onClick={() => {
                const newTitle = editTitle || document.title
                updateDocument({ title: newTitle })
                if (projectId) {
                  updateProjectInfo(projectId, { title: newTitle })
                }
                setIsEditing(false)
                setEditTitle("")
              }}>确定</Button>
            </div>
          </div>
        </div>
      )}

      {/* 导入弹窗 */}
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-[500px] p-4 border border-amber-400/30">
            <h3 className="font-medium mb-4 text-amber-800">导入项目</h3>
            <textarea
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              className="w-full h-48 p-2 border rounded text-sm font-mono"
              placeholder="粘贴JSON数据..."
            />
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => { setShowImport(false); setImportData("") }}>取消</Button>
              <Button onClick={handleImport}>导入</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
