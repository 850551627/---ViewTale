"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useProjectListStore, ProjectInfo } from "@/store/projectListStore"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"

// 格式化日期的辅助组件（避免 Hydration 错误）
function FormatDate({ dateStr }: { dateStr: string }) {
  const [date, setDate] = useState<string>("")

  useEffect(() => {
    setDate(new Date(dateStr).toLocaleDateString('zh-CN'))
  }, [dateStr])

  if (!date) return null

  return <>{date}</>
}

export default function Home() {
  const { projects, addProject, deleteProject, updateProjectInfo } = useProjectListStore()
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjectTitle, setNewProjectTitle] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")

  // 创建新项目
  const handleCreateProject = () => {
    if (newProjectTitle.trim()) {
      addProject(newProjectTitle.trim())
      setNewProjectTitle("")
      setShowNewProject(false)
    }
  }

  // 开始编辑标题
  const startEdit = (id: string, title: string) => {
    setEditingId(id)
    setEditTitle(title)
  }

  // 保存编辑
  const saveEdit = () => {
    if (editingId && editTitle.trim()) {
      updateProjectInfo(editingId, { title: editTitle.trim() })
    }
    setEditingId(null)
    setEditTitle("")
  }

  // 删除项目
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (confirm("确定要删除这个项目吗？")) {
      deleteProject(id)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-[var(--color-text)]">
            ✦ AI视觉小说
          </h1>
          <Button onClick={() => setShowNewProject(true)}>+ 新建项目</Button>
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* 标题和搜索 */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-lg font-medium text-[var(--color-text)]">
            我的项目
          </h2>
          <Input
            placeholder="搜索..."
            className="w-64"
          />
        </div>

        {/* 项目卡片网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* 项目卡片 */}
          {projects.map((project: ProjectInfo) => (
            <div key={project.id} className="relative group">
              <Link href={`/chapters/${project.id}`}>
                <Card className="h-48 cursor-pointer hover:-translate-y-1 transition-transform">
                  {/* 封面 - 黑金渐变 */}
                  <div className={`h-28 bg-gradient-to-br ${project.coverColor || 'from-amber-700 via-yellow-600 to-amber-900'} rounded-t-[var(--radius-md)] flex items-center justify-center relative overflow-hidden`}>
                    {/* 鎏金光泽效果 */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12" />
                    <span className="text-4xl relative z-10">📖</span>
                  </div>
                  {/* 项目信息 */}
                  <div className="p-3">
                    {editingId === project.id ? (
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={saveEdit}
                        onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                        className="font-medium"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <h3
                        className="font-medium text-[var(--color-text)] truncate hover:text-amber-600"
                        onDoubleClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          startEdit(project.id, project.title)
                        }}
                        title="双击编辑名称"
                        suppressHydrationWarning
                      >
                        {project.title}
                      </h3>
                    )}
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      <FormatDate dateStr={project.updatedAt} />
                    </p>
                  </div>
                </Card>
              </Link>
              {/* 删除按钮 */}
              <button
                onClick={(e) => handleDelete(project.id, e)}
                className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs"
                title="删除项目"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </main>

      {/* 新建项目弹窗 */}
      {showNewProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl w-80 p-4">
            <h3 className="font-medium mb-4">创建新项目</h3>
            <Input
              value={newProjectTitle}
              onChange={(e) => setNewProjectTitle(e.target.value)}
              placeholder="输入项目名称"
              className="mb-4"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => { setShowNewProject(false); setNewProjectTitle("") }}>
                取消
              </Button>
              <Button onClick={handleCreateProject}>
                创建
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 底部 */}
      <footer className="py-6 text-center text-sm text-[var(--color-text-muted)]">
        Copyright © 2026 AI视觉小说
      </footer>
    </div>
  )
}
