"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { ProjectDocument, Character } from "@/types/scene"

type DeviceMode = "desktop" | "tablet" | "mobile"

export default function PreviewPage() {
  const params = useParams()
  const projectId = params?.id as string

  const [deviceMode, setDeviceMode] = useState<DeviceMode>("desktop")
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showTitle, setShowTitle] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 窗口大小调整
  const [windowWidth, setWindowWidth] = useState(400)
  const [windowHeight, setWindowHeight] = useState(600)

  const [projectDoc, setProjectDoc] = useState<ProjectDocument | null>(null)
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0)
  const [currentDialogueIndex, setCurrentDialogueIndex] = useState(0)

  const audioRef = useRef<HTMLAudioElement>(null)
  const vocalRef = useRef<HTMLAudioElement>(null)

  // 加载项目数据
  useEffect(() => {
    if (!projectId) {
      setIsLoading(false)
      return
    }

    try {
      const data = localStorage.getItem(`project-data-${projectId}`)
      if (data) {
        const doc = JSON.parse(data) as ProjectDocument
        setProjectDoc(doc)
      }
    } catch (e) {
      console.error('加载项目失败:', e)
      setError('加载项目失败')
    }
    setIsLoading(false)
  }, [projectId])

  // 背景音乐
  useEffect(() => {
    if (!projectDoc || !isPlaying) return

    const scene = projectDoc.scenes[currentSceneIndex]
    if (scene?.backgroundMusic && audioRef.current) {
      audioRef.current.src = scene.backgroundMusic
      audioRef.current.volume = scene.musicVolume ?? 0.5
      audioRef.current.play().catch(() => {})
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [projectDoc, currentSceneIndex, isPlaying])

  const currentScene = projectDoc?.scenes[currentSceneIndex]
  const currentDialogue = currentScene?.dialogues[currentDialogueIndex]
  const allDialoguesDone = currentSceneIndex >= (projectDoc?.scenes.length ?? 0) - 1 &&
    currentDialogueIndex >= (currentScene?.dialogues.length ?? 0) - 1

  const getCharacterById = (id: string): Character | undefined => {
    return projectDoc?.characters.find(c => c.id === id)
  }

  const getCharacterByName = (name: string): Character | undefined => {
    return projectDoc?.characters.find(c => c.name === name)
  }

  const getCharacterColor = (name: string): string => {
    const char = getCharacterByName(name)
    return char?.color || '#E91E63'
  }

  // 点击继续到下一句对话
  const handleContinue = () => {
    if (!currentScene) return

    // 检查当前对话是否有音频命令
    if (currentDialogue) {
      // 播放语音
      if (currentDialogue.vocal && vocalRef.current) {
        vocalRef.current.src = currentDialogue.vocal
        vocalRef.current.play().catch(() => {})
      }
      // 播放BGM
      if (currentDialogue.bgm && audioRef.current) {
        audioRef.current.src = currentDialogue.bgm
        audioRef.current.volume = 0.5
        audioRef.current.play().catch(() => {})
      }
      // 停止BGM
      if (currentDialogue.stopBgm && audioRef.current) {
        audioRef.current.pause()
      }
    }

    // 下一句对话
    if (currentDialogueIndex < currentScene.dialogues.length - 1) {
      setCurrentDialogueIndex(prev => prev + 1)
      return
    }

    // 下一场景
    if (currentSceneIndex < (projectDoc?.scenes.length ?? 0) - 1) {
      setCurrentSceneIndex(prev => prev + 1)
      setCurrentDialogueIndex(0)
      return
    }

    // 结束
    setIsPlaying(false)
  }

  const startGame = () => {
    setShowTitle(false)
    setIsPlaying(true)
    setCurrentSceneIndex(0)
    setCurrentDialogueIndex(0)
  }

  const restartGame = () => {
    setCurrentSceneIndex(0)
    setCurrentDialogueIndex(0)
    setIsPlaying(true)
  }

  // 设备尺寸配置
  const deviceConfigs = {
    desktop: { width: 800, height: 600 },
    tablet: { width: 600, height: 500 },
    mobile: { width: 375, height: 667 }
  }

  // 调整大小处理
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault()

    const startX = e.clientX
    const startY = e.clientY
    const startWidth = windowWidth
    const startHeight = windowHeight

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX
      const deltaY = moveEvent.clientY - startY
      setWindowWidth(Math.max(300, startWidth + deltaX))
      setWindowHeight(Math.max(400, startHeight + deltaY))
    }

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-slate-400">加载中...</p>
        </div>
      </div>
    )
  }

  if (error || !projectDoc || projectDoc.scenes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">📭</div>
          <h2 className="text-xl text-white mb-2">暂无内容</h2>
          <p className="text-slate-400 mb-4">{error || '请先在编辑器中添加场景'}</p>
          <Link href="/">
            <Button variant="secondary">返回首页</Button>
          </Link>
        </div>
      </div>
    )
  }

  // 标题画面
  if (showTitle) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-2">{projectDoc.title || '视觉小说'}</h1>
          <p className="text-slate-400 mb-8">
            {projectDoc.characters.length ? `${projectDoc.characters.length}个角色 · ` : ''}
            {projectDoc.scenes.length}个场景
          </p>
          <Button onClick={startGame} className="text-lg px-8 py-3">开始游戏</Button>
          <Link href="/" className="block mt-8 text-slate-500 hover:text-slate-300">← 返回首页</Link>
        </div>
        <audio ref={audioRef} loop />
      </div>
    )
  }

  // 结束画面
  if (allDialoguesDone) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">～ 完 ～</h2>
          <p className="text-slate-400 mb-8">感谢游玩</p>
          <Button onClick={restartGame} className="mr-4">重新开始</Button>
          <Link href="/"><Button variant="secondary">返回首页</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* 工具栏 */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => { setIsPlaying(false); setShowTitle(true) }} className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
              ← 退出
            </button>
            <span className="text-sm text-gray-500">{currentScene?.name || `场景 ${currentSceneIndex + 1}`}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsFullscreen(!isFullscreen)}>
              {isFullscreen ? "⛶" : "⛶"}
            </Button>
            <Button variant={deviceMode === "mobile" ? "primary" : "ghost"} size="sm" onClick={() => setDeviceMode("mobile")}>📱</Button>
            <Button variant={deviceMode === "tablet" ? "primary" : "ghost"} size="sm" onClick={() => setDeviceMode("tablet")}>📱</Button>
            <Button variant={deviceMode === "desktop" ? "primary" : "ghost"} size="sm" onClick={() => setDeviceMode("desktop")}>💻</Button>
          </div>
        </div>
      </header>

      {/* 预览区域 */}
      <main className={`mx-auto py-4 px-2 ${isFullscreen ? "h-screen py-0" : ""} flex justify-center`} onClick={handleContinue}>
        {/* 设备外壳 */}
        <div
          className="relative bg-gray-900 rounded-3xl overflow-hidden shadow-2xl"
          style={{
            width: isFullscreen ? '100%' : `${deviceConfigs[deviceMode].width}px`,
            height: isFullscreen ? '100%' : `${deviceConfigs[deviceMode].height}px`,
            transition: 'all 0.3s ease'
          }}
        >
          {/* 调整大小手柄 */}
          {!isFullscreen && (
            <div
              onMouseDown={handleResizeStart}
              className="absolute bottom-0 right-0 w-8 h-8 cursor-se-resize flex items-center justify-center"
            >
              <div className="w-4 h-4 border-r-2 border-b-2 border-gray-600 rounded-br-lg" />
            </div>
          )}

          {/* 手机刘海 */}
          {deviceMode === 'mobile' && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-xl z-20" />
          )}

          {/* 屏幕内容 */}
          <div
            className="absolute inset-0 bg-black overflow-hidden cursor-pointer"
            style={{
              top: deviceMode === 'mobile' ? '24px' : '0',
              bottom: '0'
            }}
          >
            <audio ref={audioRef} loop />
            <audio ref={vocalRef} />

            {/* 背景 */}
            <div className="absolute inset-0 bg-cover bg-center" style={{
              backgroundImage: currentScene?.background ? `url(${currentScene.background})` : undefined,
              backgroundColor: !currentScene?.background ? '#1a1a2e' : undefined
            }}>
              {!currentScene?.background && (
                <div className="absolute inset-0 flex items-center justify-center text-white/20 text-8xl">🎬</div>
              )}
            </div>

            {/* 立绘 */}
            {currentScene?.characters && Object.entries(currentScene.characters).map(([pos, charData]) => {
              if (!charData) return null
              const character = getCharacterById(charData.characterId)
              const x = charData.x || 0
              const y = charData.y || 0
              const scale = charData.scale || 1

              return (
                <div
                  key={pos}
                  className="absolute bottom-0"
                  style={{
                    left: charData.position === 'left' ? '3%' : charData.position === 'center' ? '50%' : '97%',
                    transform: `translateX(${charData.position === 'center' ? '-50%' : '0%'}) translate(${x}px, ${y}px) scale(${scale})`,
                    transition: 'transform 0.3s ease'
                  }}
                >
                  {character?.sprites?.default ? (
                    <img src={character.sprites.default} alt={character.name} className="h-[75%] object-contain" />
                  ) : (
                    <div className="w-36 h-[450px] flex items-center justify-center">
                      <div className="w-24 h-24 rounded-full flex items-center justify-center text-4xl text-white" style={{
                        backgroundColor: getCharacterColor(character?.name || '')
                      }}>
                        {character?.name?.charAt(0) || '?'}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}

            {/* 对话框 - 始终显示 */}
            {currentDialogue && (
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
                  {currentDialogue.type !== 'narration' && currentDialogue.characterName && (
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold text-lg" style={{ color: getCharacterColor(currentDialogue.characterName) }}>
                        {currentDialogue.characterName}
                      </span>
                      {currentDialogue.expression && (
                        <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">{currentDialogue.expression}</span>
                      )}
                    </div>
                  )}
                  <p className={`text-gray-800 mb-2 leading-relaxed ${currentDialogue.type === 'narration' ? 'italic text-gray-600' : ''} ${currentDialogue.type === 'thinking' ? 'text-gray-500' : ''}`}>
                    {currentDialogue.type === 'thinking' && '💭 '}
                    {currentDialogue.content}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{currentSceneIndex + 1}/{projectDoc.scenes.length} · {currentDialogueIndex + 1}/{currentScene.dialogues.length}</span>
                    <span className="text-gray-500">点击继续 ▼</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
