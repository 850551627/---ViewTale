"use client"

import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { importFromText, EXAMPLE_SCRIPT } from "@/lib/scriptParser"
import { useSceneStore } from "@/store/sceneStore"

interface ScriptImportDialogProps {
  isOpen: boolean
  onClose: () => void
}

export function ScriptImportDialog({ isOpen, onClose }: ScriptImportDialogProps) {
  const [scriptText, setScriptText] = useState("")
  const [projectTitle, setProjectTitle] = useState("我的视觉小说")
  const [error, setError] = useState<string | null>(null)
  const [isImporting, setIsImporting] = useState(false)

  const { newDocument, addScene, addCharacter, addDialogue, updateScene, document } = useSceneStore()

  const handleImport = () => {
    if (!scriptText.trim()) {
      setError("请输入脚本内容")
      return
    }

    setIsImporting(true)
    setError(null)

    try {
      // 解析脚本
      const parsed = importFromText(scriptText)

      if (parsed.scenes.length === 0) {
        setError("未找到有效的场景内容")
        setIsImporting(false)
        return
      }

      // 创建新项目
      newDocument(projectTitle || "视觉小说")

      // 添加角色
      const charColors = ['#E91E63', '#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4']
      parsed.characters.forEach((charName, index) => {
        addCharacter({
          name: charName,
          color: charColors[index % charColors.length],
          description: ''
        })
      })

      // 添加场景和对话
      parsed.scenes.forEach((scene, sceneIndex) => {
        const sceneId = addScene({ name: scene.name })

        // 设置背景
        if (scene.background) {
          updateScene(sceneId, { background: scene.background })
        }

        // 添加对话
        scene.dialogues.forEach((dialogue) => {
          addDialogue(sceneId, {
            characterName: dialogue.character || '旁白',
            content: dialogue.content,
            type: dialogue.type
          })
        })
      })

      // 更新项目标题
      useSceneStore.getState().updateDocument({ title: projectTitle })

      setScriptText("")
      onClose()
      alert("脚本导入成功！")
    } catch (err) {
      setError("导入失败，请检查脚本格式")
      console.error(err)
    } finally {
      setIsImporting(false)
    }
  }

  const handleLoadExample = () => {
    setScriptText(EXAMPLE_SCRIPT)
    setProjectTitle("樱花树下的约定")
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-xl w-[700px] max-h-[80vh] overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-medium text-lg">📝 导入脚本</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">
            ×
          </button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[calc(80vh-60px)]">
          {/* 项目标题 */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700">项目标题</label>
            <Input
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="输入项目标题"
              className="mt-1"
            />
          </div>

          {/* 脚本输入 */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700">脚本内容</label>
              <button
                onClick={handleLoadExample}
                className="text-xs text-amber-600 hover:text-amber-700"
              >
                加载示例
              </button>
            </div>
            <textarea
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              placeholder={`# 第一章
bg: 校园
@角色名
角色名: "对话内容"
旁白: 直接写的文字是旁白
# 第二章
...`}
              className="w-full h-64 p-3 border rounded-lg font-mono text-sm resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              格式说明: #章节名 设置章节, bg:背景 设置背景, @角色名 设置说话角色, figure:角色-表情 设置立绘, vocal:语音 播放语音, playBgm:音乐 播放BGM, stopBgm 停止音乐
            </p>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded text-sm mb-4">
              {error}
            </div>
          )}

          {/* 按钮 */}
          <div className="flex gap-2">
            <Button onClick={handleImport} disabled={isImporting} className="flex-1">
              {isImporting ? "导入中..." : "📥 导入项目"}
            </Button>
            <Button variant="secondary" onClick={onClose}>
              取消
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
