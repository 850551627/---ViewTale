"use client"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"

type PetState = "idle" | "thinking" | "happy" | "sad" | "dragging"

interface DesktopPetProps {
  onOpenMenu: () => void
}

export function DesktopPet({ onOpenMenu }: DesktopPetProps) {
  const [position, setPosition] = useState({ x: 20, y: 20 })
  const [isDragging, setIsDragging] = useState(false)
  const [petState, setPetState] = useState<PetState | "idle" | "thinking" | "happy" | "sad">("idle")
  const [bounce, setBounce] = useState(0)
  const dragOffset = useRef({ x: 0, y: 0 })
  const dragged = useRef(false)  // 跟踪是否真的拖拽了
  const dragStartPos = useRef({ x: 0, y: 0 })

  // 弹跳动画
  useEffect(() => {
    if (isDragging) {
      setBounce(0)
      return
    }

    const interval = setInterval(() => {
      setBounce(prev => prev === 0 ? -4 : 0)
    }, 800)
    return () => clearInterval(interval)
  }, [isDragging])

  // 待机状态变化
  useEffect(() => {
    if (isDragging) return

    const interval = setInterval(() => {
      const states: Array<"idle" | "happy" | "thinking"> = ["idle", "idle", "happy", "thinking"]
      const newState = states[Math.floor(Math.random() * states.length)]
      setPetState(newState)
      setTimeout(() => setPetState("idle"), 2000)
    }, 4000)
    return () => clearInterval(interval)
  }, [isDragging])

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    setPetState("dragging")
    dragged.current = false  // 重置拖拽标志
    dragStartPos.current = { x: e.clientX, y: e.clientY }
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    }
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragOffset.current.x
      const newY = e.clientY - dragOffset.current.y

      // 计算移动距离
      const moved = Math.abs(e.clientX - dragStartPos.current.x) + Math.abs(e.clientY - dragStartPos.current.y)
      if (moved > 5) {
        dragged.current = true  // 移动超过5px认为是在拖拽
      }

      // 限制在视口内
      const boundedX = Math.max(0, Math.min(newX, window.innerWidth - 70))
      const boundedY = Math.max(0, Math.min(newY, window.innerHeight - 70))
      setPosition({ x: boundedX, y: boundedY })
    }
  }

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false)
      setPetState("idle")
      // 弹跳效果
      setBounce(-8)
      setTimeout(() => setBounce(0), 150)

      // 只有没有真正拖拽时才打开菜单
      if (!dragged.current) {
        onOpenMenu()
      }
    }
  }

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove)
      window.addEventListener("mouseup", handleMouseUp)
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging])

  const getEyes = () => {
    switch (petState) {
      case "happy":
        return "◕ ◕"
      case "thinking":
        return "- -"
      case "sad":
        return "T T"
      case "dragging":
        return "⊙ ⊙"
      default:
        return "◕ ◕"
    }
  }

  return (
    <div
      className={cn(
        "fixed z-50 cursor-grab active:cursor-grabbing select-none",
        isDragging && "cursor-grabbing"
      )}
      style={{
        left: position.x,
        top: position.y,
      }}
      onMouseDown={handleMouseDown}
    >
      {/* 拖拽时的动画效果 */}
      <div
        className={cn(
          "transition-all duration-150",
          isDragging && "scale-125 rotate-3",
        )}
        style={{
          transform: isDragging ? "scale(1.15) rotate(5deg)" : `translateY(${bounce}px)`,
        }}
      >
        {/* 兔子身体 - 粉粉的圆润造型 */}
        <div className="relative">
          {/* 兔子耳朵 */}
          <div
            className="absolute -top-6 left-2 w-3 h-8 bg-[#E91E63] rounded-full transition-transform duration-300"
            style={{ transform: `rotate(${petState === 'happy' ? -15 : petState === 'dragging' ? -20 : -10}deg)` }}
          />
          <div
            className="absolute -top-6 right-2 w-3 h-8 bg-[#E91E63] rounded-full transition-transform duration-300"
            style={{ transform: `rotate(${petState === 'happy' ? 15 : petState === 'dragging' ? 20 : 10}deg)` }}
          />
          <div className="absolute -top-5 left-2.5 w-1.5 h-6 bg-[#F8D7DA] rounded-full" style={{ transform: `rotate(${petState === 'happy' ? -15 : -10}deg)` }} />
          <div className="absolute -top-5 right-2.5 w-1.5 h-6 bg-[#F8D7DA] rounded-full" style={{ transform: `rotate(${petState === 'happy' ? 15 : 10}deg)` }} />

          {/* 兔子脸 */}
          <div
            className={cn(
              "w-14 h-14 bg-[#E91E63] rounded-full flex items-center justify-center shadow-lg transition-transform duration-200",
              petState === "happy" && "animate-bounce"
            )}
          >
            <div className="text-white text-sm font-bold tracking-wider">
              {getEyes()}
            </div>
          </div>

          {/* 腮红 */}
          <div className="absolute top-7 left-0 w-3 h-2 bg-[#F48FB1] rounded-full opacity-60" />
          <div className="absolute top-7 right-0 w-3 h-2 bg-[#F48FB1] rounded-full opacity-60" />

          {/* 鼻子 */}
          <div className="absolute top-9 left-1/2 -translate-x-1/2 w-2 h-1.5 bg-[#C2185B] rounded-full" />

          {/* 嘴巴 */}
          {petState === "happy" || petState === "dragging" ? (
            <div className="absolute top-10 left-1/2 -translate-x-1/2 text-[#C2185B] text-xs">▽</div>
          ) : petState === "sad" ? (
            <div className="absolute top-10 left-1/2 -translate-x-1/2 text-[#C2185B] text-xs">△</div>
          ) : (
            <div className="absolute top-10 left-1/2 -translate-x-1/2 w-3 h-1.5 border-b-2 border-[#C2185B] rounded-full" />
          )}
        </div>

        {/* 底部椭圆阴影 */}
        <div
          className={cn(
            "absolute -bottom-1 left-1/2 -translate-x-1/2 bg-black/20 rounded-full blur-sm transition-all duration-200",
            isDragging ? "w-8 h-1.5 opacity-50" : "w-10 h-2"
          )}
        />
      </div>

      {/* 提示文字 */}
      {!isDragging && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity">
          拖拽我试试
        </div>
      )}
    </div>
  )
}
