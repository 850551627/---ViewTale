"use client"

import { useState, useRef } from "react"
import { useAssetStore, Asset, AssetType } from "@/store/assetStore"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

type TabType = "background" | "music" | "sprite" | "upload"

interface AssetPickerProps {
  type: "background" | "music" | "sprite"
  value: string
  onChange: (url: string) => void
}

function getInitialTab(type: string): TabType {
  if (type === "background") return "background"
  if (type === "sprite") return "sprite"
  return "music"
}

export function AssetPicker({ type, value, onChange }: AssetPickerProps) {
  const [activeTab, setActiveTab] = useState<TabType>(getInitialTab(type))
  const [selectedAsset, setSelectedAsset] = useState<string>(value)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { getBackgrounds, getMusic, getSprites, addLocalAsset } = useAssetStore()

  const backgrounds = getBackgrounds()
  const music = getMusic()
  const sprites = getSprites()

  const handleSelectAsset = (url: string) => {
    setSelectedAsset(url)
    onChange(url)
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadProgress(0)

    try {
      // 检查文件类型
      const isImage = file.type.startsWith('image/')
      const isAudio = file.type.startsWith('audio/')

      if (type === "background" && !isImage) {
        alert("请上传图片文件")
        setUploading(false)
        return
      }
      if (type === "music" && !isAudio) {
        alert("请上传音频文件")
        setUploading(false)
        return
      }

      // 读取文件为 base64
      const reader = new FileReader()

      // 模拟上传进度
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90))
      }, 100)

      reader.onload = async (e) => {
        clearInterval(progressInterval)
        setUploadProgress(100)

        const base64 = e.target?.result as string

        // 创建素材对象
        const asset: Asset = {
          id: `local-${Date.now()}`,
          name: file.name.replace(/\.[^/.]+$/, ""),
          type: type as AssetType,
          url: base64,
          isLocal: true,
          category: "本地"
        }

        // 添加到本地素材库
        addLocalAsset(asset)

        // 选中新上传的素材
        setSelectedAsset(base64)
        onChange(base64)

        setUploading(false)
        setUploadProgress(0)

        // 清除文件输入
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }
      }

      reader.onerror = () => {
        clearInterval(progressInterval)
        setUploading(false)
        setUploadProgress(0)
        alert("文件读取失败")
      }

      reader.readAsDataURL(file)
    } catch (error) {
      console.error("Upload error:", error)
      setUploading(false)
      setUploadProgress(0)
      alert("上传失败")
    }
  }

  const handleUrlInput = (url: string) => {
    setSelectedAsset(url)
    onChange(url)
  }

  // 预览当前选中的素材
  const renderPreview = () => {
    if (!selectedAsset) {
      return (
        <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
          暂无预览
        </div>
      )
    }

    if (type === "background") {
      return (
        <div
          className="w-full h-24 rounded-lg bg-cover bg-center border"
          style={{ backgroundImage: `url(${selectedAsset})` }}
        />
      )
    } else if (type === "sprite") {
      return (
        <div
          className="w-full h-24 rounded-lg bg-cover bg-center border"
          style={{ backgroundImage: `url(${selectedAsset})` }}
        />
      )
    } else {
      return (
        <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl mb-1">🎵</div>
            <div className="text-xs text-gray-500">音频已选择</div>
          </div>
        </div>
      )
    }
  }

  return (
    <div className="bg-white rounded-lg border">
      {/* 标签切换 - 只显示对应的标签 */}
      <div className="flex border-b">
        {type === "background" && (
          <button
            onClick={() => setActiveTab("background")}
            className={`flex-1 py-2 text-sm font-medium ${
              activeTab === "background"
                ? 'text-amber-600 border-b-2 border-amber-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            背景图
          </button>
        )}
        {type === "sprite" && (
          <button
            onClick={() => setActiveTab("sprite")}
            className={`flex-1 py-2 text-sm font-medium ${
              activeTab === "sprite"
                ? 'text-amber-600 border-b-2 border-amber-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            立绘
          </button>
        )}
        {type === "music" && (
          <button
            onClick={() => setActiveTab("music")}
            className={`flex-1 py-2 text-sm font-medium ${
              activeTab === "music"
                ? 'text-amber-600 border-b-2 border-amber-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            音乐
          </button>
        )}
      </div>

      {/* 内容区域 */}
      <div className="p-3">
        {/* 预览 */}
        <div className="mb-3">
          <div className="text-xs text-gray-500 mb-1">当前选择</div>
          {renderPreview()}
        </div>

        {activeTab === "background" && (
          <div>
            <div className="text-xs text-gray-500 mb-2">示例背景</div>
            <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
              {backgrounds.map((bg) => (
                <div
                  key={bg.id}
                  onClick={() => handleSelectAsset(bg.url)}
                  className={`aspect-video rounded cursor-pointer overflow-hidden border-2 transition-all hover:scale-105 ${
                    selectedAsset === bg.url
                      ? 'border-amber-500 ring-2 ring-amber-200'
                      : 'border-transparent hover:border-gray-300'
                  }`}
                  title={bg.name}
                >
                  <img
                    src={bg.url}
                    alt={bg.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
            {backgrounds.length === 0 && (
              <div className="text-center text-gray-400 py-4 text-sm">
                暂无背景图
              </div>
            )}
          </div>
        )}

        {activeTab === "sprite" && (
          <div>
            <div className="text-xs text-gray-500 mb-2">示例立绘</div>
            <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
              {sprites.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleSelectAsset(s.url)}
                  className={`aspect-square rounded cursor-pointer overflow-hidden border-2 transition-all hover:scale-105 ${
                    selectedAsset === s.url
                      ? 'border-amber-500 ring-2 ring-amber-200'
                      : 'border-transparent hover:border-gray-300'
                  }`}
                  title={s.name}
                >
                  <img
                    src={s.url}
                    alt={s.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
            {sprites.length === 0 && (
              <div className="text-center text-gray-400 py-4 text-sm">
                暂无立绘
              </div>
            )}
          </div>
        )}

        {activeTab === "music" && (
          <div>
            <div className="text-xs text-gray-500 mb-2">示例音乐</div>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {music.map((m) => (
                <div
                  key={m.id}
                  onClick={() => handleSelectAsset(m.url)}
                  className={`p-2 rounded cursor-pointer flex items-center gap-2 transition-all ${
                    selectedAsset === m.url
                      ? 'bg-amber-100 border border-amber-300'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-lg">🎵</span>
                  <span className="text-sm flex-1 truncate">{m.name}</span>
                  <span className="text-xs text-gray-400">{m.category}</span>
                </div>
              ))}
            </div>
            {music.length === 0 && (
              <div className="text-center text-gray-400 py-4 text-sm">
                暂无音乐
              </div>
            )}
          </div>
        )}

        {activeTab === "upload" && (
          <div className="space-y-3">
            {/* URL 输入 */}
            <div>
              <div className="text-xs text-gray-500 mb-1">或输入 URL</div>
              <div className="flex gap-2">
                <Input
                  value={selectedAsset || ""}
                  onChange={(e) => handleUrlInput(e.target.value)}
                  placeholder="https://..."
                  className="flex-1"
                />
              </div>
            </div>

            {/* 文件上传 */}
            <div>
              <div className="text-xs text-gray-500 mb-1">
                {type === "background" ? "上传背景图片" : type === "sprite" ? "上传立绘图片" : "上传背景音乐"}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept={type === "music" ? "audio/*" : "image/*"}
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full"
              >
                {uploading ? (
                  <span>上传中... {uploadProgress}%</span>
                ) : (
                  <span>📁 选择文件</span>
                )}
              </Button>
              <p className="text-xs text-gray-400 mt-1">
                {type === "background"
                  ? "支持 JPG, PNG, GIF, WebP"
                  : "支持 MP3, WAV, OGG, M4A"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// 简单的素材库面板（用于左侧面板）
interface AssetLibraryPanelProps {
  onSelectBackground?: (url: string) => void
  onSelectMusic?: (url: string) => void
  onSelectSprite?: (url: string) => void
}

export function AssetLibraryPanel({ onSelectBackground, onSelectMusic, onSelectSprite }: AssetLibraryPanelProps) {
  const [activeTab, setActiveTab] = useState<"background" | "music" | "sprite">("background")
  const [uploadStatus, setUploadStatus] = useState<string>("")
  const { getBackgrounds, getMusic, getSprites, addLocalAsset } = useAssetStore()

  const backgrounds = getBackgrounds()
  const music = getMusic()
  const sprites = getSprites()

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, assetType: "background" | "music" | "sprite") => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const isImage = file.type.startsWith('image/')
      const isAudio = file.type.startsWith('audio/')

      if ((assetType === "background" || assetType === "sprite") && !isImage) {
        alert("请上传图片文件")
        return
      }
      if (assetType === "music" && !isAudio) {
        alert("请上传音频文件")
        return
      }

      const reader = new FileReader()

      reader.onload = async (e) => {
        const base64 = e.target?.result as string

        const asset: Asset = {
          id: `local-${Date.now()}`,
          name: file.name.replace(/\.[^/.]+$/, ""),
          type: assetType,
          url: base64,
          isLocal: true,
          category: "本地"
        }

        addLocalAsset(asset)
        const typeName = assetType === "background" ? "图片" : assetType === "sprite" ? "立绘" : "音乐"
        setUploadStatus(`${typeName}上传成功！`)
        setTimeout(() => setUploadStatus(""), 2000)
      }

      reader.readAsDataURL(file)
    } catch (error) {
      console.error("Upload error:", error)
      alert("上传失败")
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* 标签切换 */}
      <div className="flex border-b">
        <button
          onClick={() => setActiveTab("background")}
          className={`flex-1 py-2 text-sm font-medium ${
            activeTab === "background"
              ? 'text-amber-600 border-b-2 border-amber-600'
              : 'text-gray-500'
          }`}
        >
          背景图
        </button>
        <button
          onClick={() => setActiveTab("sprite")}
          className={`flex-1 py-2 text-sm font-medium ${
            activeTab === "sprite"
              ? 'text-amber-600 border-b-2 border-amber-600'
              : 'text-gray-500'
          }`}
        >
          立绘
        </button>
        <button
          onClick={() => setActiveTab("music")}
          className={`flex-1 py-2 text-sm font-medium ${
            activeTab === "music"
              ? 'text-amber-600 border-b-2 border-amber-600'
              : 'text-gray-500'
          }`}
        >
          音乐
        </button>
      </div>

      {/* 上传状态提示 */}
      {uploadStatus && (
        <div className="px-2 py-1 text-xs text-green-600 bg-green-50 text-center">
          {uploadStatus}
        </div>
      )}

      {/* 内容 */}
      <div className="flex-1 overflow-y-auto p-2">
        {activeTab === "background" && (
          <div>
            {/* 本地上传 */}
            <div className="mb-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, "background")}
                className="hidden"
                id="bg-upload"
              />
              <label
                htmlFor="bg-upload"
                className="block w-full p-2 text-sm text-center border border-dashed border-amber-500 text-amber-600 rounded cursor-pointer hover:bg-amber-50"
              >
                + 上传图片
              </label>
            </div>

            {/* 背景列表 */}
            <div className="grid grid-cols-2 gap-2">
              {backgrounds.map((bg) => (
                <div
                  key={bg.id}
                  onClick={() => onSelectBackground?.(bg.url)}
                  className="aspect-video rounded overflow-hidden cursor-pointer hover:ring-2 hover:ring-amber-500 transition-all"
                  title={bg.name}
                >
                  <img
                    src={bg.url}
                    alt={bg.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "sprite" && (
          <div>
            {/* 本地上传 */}
            <div className="mb-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, "sprite")}
                className="hidden"
                id="sprite-upload"
              />
              <label
                htmlFor="sprite-upload"
                className="block w-full p-2 text-sm text-center border border-dashed border-amber-500 text-amber-600 rounded cursor-pointer hover:bg-amber-50"
              >
                + 上传立绘
              </label>
            </div>

            {/* 立绘列表 */}
            <div className="grid grid-cols-3 gap-2">
              {sprites.map((s) => (
                <div
                  key={s.id}
                  onClick={() => onSelectSprite?.(s.url)}
                  className="aspect-square rounded overflow-hidden cursor-pointer hover:ring-2 hover:ring-amber-500 transition-all"
                  title={s.name}
                >
                  <img
                    src={s.url}
                    alt={s.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "music" && (
          <div>
            {/* 本地上传 */}
            <div className="mb-3">
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => handleFileUpload(e, "music")}
                className="hidden"
                id="music-upload"
              />
              <label
                htmlFor="music-upload"
                className="block w-full p-2 text-sm text-center border border-dashed border-amber-500 text-amber-600 rounded cursor-pointer hover:bg-amber-50"
              >
                + 上传音乐
              </label>
            </div>

            {/* 音乐列表 */}
            <div className="space-y-1">
              {music.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onSelectMusic?.(m.url)}
                  className="p-2 rounded cursor-pointer flex items-center gap-2 hover:bg-amber-50"
                >
                  <span>🎵</span>
                  <span className="text-sm flex-1 truncate">{m.name}</span>
                  {m.isLocal && (
                    <span className="text-xs bg-amber-100 text-amber-600 px-1 rounded">本地</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
