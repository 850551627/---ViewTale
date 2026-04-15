import { AssetPicker } from "./AssetPicker"

interface AssetPickerModalProps {
  type: "background" | "music" | "sprite"
  value: string
  onChange: (url: string) => void
  onClose: () => void
}

export function AssetPickerModal({ type, value, onChange, onClose }: AssetPickerModalProps) {
  const typeName = type === "background" ? "背景图片" : type === "music" ? "背景音乐" : "立绘"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-xl w-[600px] max-h-[80vh] overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-medium">选择{typeName}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">
            ×
          </button>
        </div>
        <div className="p-4 overflow-y-auto max-h-[calc(80vh-60px)]">
          <AssetPicker type={type} value={value} onChange={onChange} />
        </div>
      </div>
    </div>
  )
}
