"use client"

import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { generateScriptOutline, parseAIGeneratedScript } from "@/lib/aiService"
import { useSceneStore } from "@/store/sceneStore"

interface AIGenerateDialogProps {
  isOpen: boolean
  onClose: () => void
}

const STORY_TYPES = [
  { value: '浪漫', label: '浪漫爱情' },
  { value: '悬疑', label: '悬疑推理' },
  { value: '冒险', label: '奇幻冒险' },
  { value: '校园', label: '校园青春' },
  { value: '科幻', label: '科幻未来' },
  { value: '治愈', label: '温暖治愈' },
  { value: '成长', label: '成长励志' },
  { value: '搞笑', label: '欢乐喜剧' },
]

// 示例提示词
const EXAMPLE_PROMPTS = [
  "三亚海边度假的浪漫相遇",
  "高考结束后的青春告别",
  "古镇旅游的奇幻经历",
  "咖啡店里的命中注定",
  "一起追梦的音乐之旅",
  "跨年夜的温暖故事",
]

export function AIGenerateDialog({ isOpen, onClose }: AIGenerateDialogProps) {
  const [prompt, setPrompt] = useState("")
  const [storyType, setStoryType] = useState("浪漫")
  const [numChapters, setNumChapters] = useState(3)
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { addScene, addCharacter, addDialogue, updateScene, document } = useSceneStore()

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("请输入剧本主题")
      return
    }

    setIsGenerating(true)
    setError(null)
    setResult(null)

    try {
      const response = await generateScriptOutline({
        prompt: prompt.trim(),
        storyType,
        numChapters
      })

      setResult(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请重试")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleApplyToProject = () => {
    if (!result) return

    const parsed = parseAIGeneratedScript(result)
    if (!parsed) {
      setError("解析失败，请重试")
      return
    }

    // 清空现有内容
    // 添加角色
    if (parsed.characters) {
      parsed.characters.forEach((char: any) => {
        addCharacter({
          name: char.name,
          color: char.color || '#E91E63',
          description: char.personality
        })
      })
    }

    // 添加章节和对话
    if (parsed.chapters) {
      parsed.chapters.forEach((chapter: any, index: number) => {
        const sceneId = addScene({ name: chapter.title })

        // 设置背景
        if (chapter.background) {
          // 使用默认背景，后续可以改为AI推荐
        }

        // 添加对话
        if (chapter.dialogues) {
          chapter.dialogues.forEach((dialogue: any) => {
            // 找到对应的角色ID
            const char = document.characters.find(c => c.name === dialogue.character)
            addDialogue(sceneId, {
              characterName: dialogue.character || '旁白',
              content: dialogue.content,
              type: dialogue.type || 'normal',
              expression: dialogue.expression
            })
          })
        }
      })
    }

    // 更新项目标题
    if (parsed.title) {
      useSceneStore.getState().updateDocument({ title: parsed.title })
    }

    onClose()
    setPrompt("")
    setResult(null)
    alert("剧本已应用到项目!")
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-xl w-[600px] max-h-[80vh] overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-medium text-lg">AI生成剧本</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">
            ×
          </button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[calc(80vh-60px)]">
          {/* 输入区域 */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">剧本主题</label>
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="描述你想要的故事情节..."
                className="mt-1"
              />
              {/* 示例提示词 */}
              <div className="mt-2">
                <span className="text-xs text-gray-500">试试这些：</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {EXAMPLE_PROMPTS.map((example, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPrompt(example)}
                      className="text-xs px-2 py-1 bg-gray-100 hover:bg-amber-100 rounded transition-colors"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700">故事类型</label>
                <select
                  value={storyType}
                  onChange={(e) => setStoryType(e.target.value)}
                  className="w-full mt-1 p-2 border rounded"
                >
                  {STORY_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div className="w-24">
                <label className="text-sm font-medium text-gray-700">章节数</label>
                <select
                  value={numChapters}
                  onChange={(e) => setNumChapters(Number(e.target.value))}
                  className="w-full mt-1 p-2 border rounded"
                >
                  {[1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={n}>{n}章</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 生成按钮 */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⏳</span>
                  AI生成中...
                </span>
              ) : (
                <span>🤖 一键生成剧本</span>
              )}
            </Button>

            {/* 错误提示 */}
            {error && (
              <div className="p-3 bg-red-50 text-red-600 rounded text-sm">
                {error}
              </div>
            )}

            {/* 生成结果 */}
            {result && (
              <div className="mt-4">
                <div className="text-sm font-medium text-gray-700 mb-2">生成结果预览</div>
                <div className="p-3 bg-gray-50 rounded text-sm max-h-60 overflow-y-auto whitespace-pre-wrap font-mono">
                  {result}
                </div>

                <Button
                  onClick={handleApplyToProject}
                  className="w-full mt-3"
                  variant="secondary"
                >
                  应用到当前项目
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
