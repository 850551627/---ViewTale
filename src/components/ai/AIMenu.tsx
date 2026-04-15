"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Modal, ModalHeader, ModalContent, ModalFooter } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

type AIFeature = "script" | "polish" | "image" | "voice" | "translate" | null

interface AIMenuProps {
  open: boolean
  onClose: () => void
  onSelectFeature: (feature: AIFeature) => void
}

export function AIMenu({ open, onClose, onSelectFeature }: AIMenuProps) {
  const features = [
    { key: "script", icon: "📝", title: "生成剧本", desc: "根据主题生成完整剧情流程" },
    { key: "polish", icon: "✨", title: "润色对白", desc: "优化当前对话的文案" },
    { key: "image", icon: "🖼️", title: "生成立绘", desc: "AI生成角色图片" },
    { key: "voice", icon: "🎵", title: "生成配音", desc: "文字转语音" },
    { key: "translate", icon: "🌐", title: "翻译", desc: "多语言翻译" },
  ]

  return (
    <Modal open={open} onClose={onClose} className="w-80">
      <ModalHeader onClose={onClose}>
        🤖 AI助手
      </ModalHeader>
      <ModalContent className="p-3">
        <div className="space-y-2">
          {features.map((feature) => (
            <button
              key={feature.key}
              onClick={() => onSelectFeature(feature.key as AIFeature)}
              className="w-full p-3 rounded-[var(--radius-md)] hover:bg-[var(--color-primary-lighter)] transition-colors text-left group"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{feature.icon}</span>
                <div>
                  <div className="font-medium text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                    {feature.title}
                  </div>
                  <div className="text-xs text-[var(--color-text-secondary)]">
                    {feature.desc}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* 预留提示 */}
        <div className="mt-4 p-3 rounded-[var(--radius-sm)] bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/30">
          <div className="text-xs text-[var(--color-warning)]">
            ⚠️ AI 功能暂未接入，当前为预留界面
          </div>
        </div>
      </ModalContent>
    </Modal>
  )
}

// 生成剧本 Modal
export function GenerateScriptModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [topic, setTopic] = useState("")
  const [style, setStyle] = useState("轻松")
  const [length, setLength] = useState("中")

  return (
    <Modal open={open} onClose={onClose}>
      <ModalHeader onClose={onClose}>📝 生成剧本</ModalHeader>
      <ModalContent>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--color-text-secondary)]">主题/概要</label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="描述你的故事..."
              className="w-full mt-1 p-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] resize-none focus:border-[var(--color-primary)] focus:outline-none"
              rows={3}
            />
          </div>

          <div>
            <label className="text-sm text-[var(--color-text-secondary)]">风格</label>
            <div className="flex gap-2 mt-1">
              {["轻松", "虐心", "悬疑", "甜宠"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStyle(s)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm transition-colors",
                    style === s
                      ? "bg-[var(--color-primary)] text-white"
                      : "bg-[var(--color-primary-lighter)] text-[var(--color-text)] hover:bg-[var(--color-primary-light)]"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-[var(--color-text-secondary)]">长度</label>
            <div className="flex gap-2 mt-1">
              {["短(3-5章)", "中(6-10章)", "长(10章+)"].map((l) => (
                <button
                  key={l}
                  onClick={() => setLength(l)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm transition-colors",
                    length === l
                      ? "bg-[var(--color-primary)] text-white"
                      : "bg-[var(--color-primary-lighter)] text-[var(--color-text)] hover:bg-[var(--color-primary-light)]"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </ModalContent>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>取消</Button>
        <Button>🚀 开始生成</Button>
      </ModalFooter>
    </Modal>
  )
}

// 润色对白 Modal
export function PolishDialogueModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [method, setMethod] = useState("文学化")

  return (
    <Modal open={open} onClose={onClose}>
      <ModalHeader onClose={onClose}>✨ 润色对白</ModalHeader>
      <ModalContent>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--color-text-secondary)]">润色方式</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {["文学化", "甜宠", "搞笑", "戏剧化"].map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm transition-colors",
                    method === m
                      ? "bg-[var(--color-primary)] text-white"
                      : "bg-[var(--color-primary-lighter)] text-[var(--color-text)] hover:bg-[var(--color-primary-light)]"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-[var(--radius-md)] bg-[var(--color-primary-lighter)]/30">
            <div className="text-xs text-[var(--color-text-secondary)] mb-1">当前对话</div>
            <div className="text-[var(--color-text)]">
              "今天天气真好呀，我们去三亚海边玩吧！"
            </div>
          </div>
        </div>
      </ModalContent>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>取消</Button>
        <Button>✨ 开始润色</Button>
      </ModalFooter>
    </Modal>
  )
}

// 生成立绘 Modal
export function GenerateImageModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  return (
    <Modal open={open} onClose={onClose}>
      <ModalHeader onClose={onClose}>🖼️ 生成立绘</ModalHeader>
      <ModalContent>
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/30">
          <div className="text-sm text-[var(--color-warning)]">
            ⚠️ 此功能为预留接口，暂未接入 AI 服务
          </div>
        </div>
      </ModalContent>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>关闭</Button>
      </ModalFooter>
    </Modal>
  )
}

// 生成配音 Modal
export function GenerateVoiceModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  return (
    <Modal open={open} onClose={onClose}>
      <ModalHeader onClose={onClose}>🎵 生成配音</ModalHeader>
      <ModalContent>
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/30">
          <div className="text-sm text-[var(--color-warning)]">
            ⚠️ 此功能为预留接口，暂未接入 AI 服务
          </div>
        </div>
      </ModalContent>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>关闭</Button>
      </ModalFooter>
    </Modal>
  )
}
