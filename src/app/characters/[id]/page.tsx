"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"

interface Character {
  id: string
  name: string
  description: string
  personality: string
  color: string
}

const mockCharacters: Character[] = [
  {
    id: "1",
    name: "小红",
    description: "活泼可爱的大学生",
    personality: "外向、热情",
    color: "#E91E63",
  },
  {
    id: "2",
    name: "小明",
    description: "腼腆的旅行者",
    personality: "内向、温柔",
    color: "#3B82F6",
  },
]

export default function CharactersPage({ params }: { params: { id: string } }) {
  const [selectedChar, setSelectedChar] = useState<Character | null>(mockCharacters[0])

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
              ← 返回
            </Link>
            <h1 className="text-xl font-bold text-[var(--color-text)]">人设管理</h1>
          </div>
          <Button>+ 创建角色</Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 左侧角色列表 */}
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-[var(--color-text-secondary)]">角色列表</h2>
            {mockCharacters.map((char) => (
              <Card
                key={char.id}
                onClick={() => setSelectedChar(char)}
                className={`cursor-pointer p-3 ${
                  selectedChar?.id === char.id
                    ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary-lighter)]"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-medium"
                    style={{ backgroundColor: char.color }}
                  >
                    {char.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-[var(--color-text)]">{char.name}</div>
                    <div className="text-xs text-[var(--color-text-secondary)]">{char.personality}</div>
                  </div>
                </div>
              </Card>
            ))}

            <button className="w-full p-3 rounded-[var(--radius-md)] border-2 border-dashed border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors text-sm">
              + 添加角色
            </button>
          </div>

          {/* 右侧角色详情 */}
          {selectedChar && (
            <div className="md:col-span-2 space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-medium text-[var(--color-text)] mb-4">角色详情</h2>

                {/* 头像 */}
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-3xl text-white font-bold"
                    style={{ backgroundColor: selectedChar.color }}
                  >
                    {selectedChar.name.charAt(0)}
                  </div>
                  <div>
                    <Input
                      value={selectedChar.name}
                      className="font-medium text-lg w-40"
                      readOnly
                    />
                  </div>
                </div>

                {/* 描述 */}
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-[var(--color-text-secondary)]">角色描述</label>
                    <Input
                      value={selectedChar.description}
                      className="mt-1"
                      readOnly
                    />
                  </div>

                  <div>
                    <label className="text-sm text-[var(--color-text-secondary)]">性格特点</label>
                    <Input
                      value={selectedChar.personality}
                      className="mt-1"
                      readOnly
                    />
                  </div>
                </div>
              </Card>

              {/* 立绘管理 */}
              <Card className="p-6">
                <h2 className="text-lg font-medium text-[var(--color-text)] mb-4">立绘管理</h2>

                <div className="grid grid-cols-4 gap-3">
                  {["微笑", "开心", "生气", "哭泣"].map((expr) => (
                    <div
                      key={expr}
                      className="aspect-square rounded-[var(--radius-md)] bg-[var(--color-primary-lighter)] flex items-center justify-center text-2xl cursor-pointer hover:ring-2 hover:ring-[var(--color-primary)] transition-all"
                    >
                      {expr === "微笑" ? "😊" : expr === "开心" ? "😄" : expr === "生气" ? "😠" : "😢"}
                    </div>
                  ))}
                  <button className="aspect-square rounded-[var(--radius-md)] border-2 border-dashed border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">
                    +
                  </button>
                </div>
              </Card>

              {/* 保存按钮 */}
              <div className="flex justify-end gap-2">
                <Button variant="secondary">取消</Button>
                <Button>保存</Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
