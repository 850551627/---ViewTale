import { Scene, Dialogue, Character } from "@/types/scene"
import { CharacterSprite } from "./CharacterSprite"
import { cn } from "@/lib/utils"

interface PreviewPanelProps {
  scene: Scene | undefined
  dialogue: Dialogue | undefined
  characters: Character[]
  onAddDialogue: () => void
  onUpdateScene: (updates: Partial<Scene>) => void
}

export function PreviewPanel({
  scene,
  dialogue,
  characters,
  onAddDialogue,
  onUpdateScene,
}: PreviewPanelProps) {
  if (!scene) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-900 text-gray-500">
        <div className="text-center">
          <div className="text-6xl mb-4">🎬</div>
          <div>暂无场景，点击下方添加场景</div>
        </div>
      </div>
    )
  }

  const getCharacterById = (characterId: string) => {
    return characters.find(c => c.id === characterId)
  }

  const leftCharacter = scene.characters.left ? getCharacterById(scene.characters.left.characterId) : undefined
  const centerCharacter = scene.characters.center ? getCharacterById(scene.characters.center.characterId) : undefined
  const rightCharacter = scene.characters.right ? getCharacterById(scene.characters.right.characterId) : undefined

  const dialogueCharacter = dialogue?.characterId ? getCharacterById(dialogue.characterId) : undefined

  return (
    <div className="flex-1 flex flex-col bg-gray-900">
      {/* 预览区域 */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        {/* 背景 */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: scene.background ? `url(${scene.background})` : undefined }}
        >
          {!scene.background && (
            <div className="w-full h-full bg-gradient-to-br from-pink-900 to-purple-900" />
          )}
        </div>

        {/* 立绘区域 */}
        <div className="absolute inset-0 flex items-end justify-center pb-8 gap-4">
          <CharacterSprite character={leftCharacter} />
          <CharacterSprite character={centerCharacter} width="w-56" height="h-96" />
          <CharacterSprite character={rightCharacter} />
        </div>

        {/* 对话框 */}
        {dialogue && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-black/80 rounded-lg p-4 max-w-2xl mx-auto">
              <div className="flex items-start gap-3">
                {/* 角色立绘缩略图 */}
                {dialogueCharacter && (
                  <div className="w-12 h-12 rounded-full flex-shrink-0 overflow-hidden bg-gray-700">
                    {(() => {
                      const spriteUrl = dialogueCharacter.sprites?.default || dialogueCharacter.sprites?.normal
                      if (spriteUrl) {
                        return <img src={spriteUrl} alt={dialogueCharacter.name} className="w-full h-full object-cover" />
                      }
                      return (
                        <div
                          className="w-full h-full flex items-center justify-center text-white font-bold"
                          style={{ backgroundColor: dialogueCharacter.color }}
                        >
                          {dialogueCharacter.name.charAt(0)}
                        </div>
                      )
                    })()}
                  </div>
                )}
                <div className="flex-1">
                  {/* 角色名 */}
                  <div className="font-medium text-pink-300 mb-1">
                    {dialogue.type === 'narration' ? '旁白' : dialogue.characterName}
                  </div>
                  {/* 对话内容 */}
                  <div className={cn(
                    "text-white",
                    dialogue.type === 'thinking' && "italic text-gray-300",
                    dialogue.type === 'narration' && "text-gray-200"
                  )}>
                    {dialogue.content || "点击编辑对话内容..."}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 底部工具栏 */}
      <div className="h-12 bg-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-sm">场景:</span>
          <input
            type="text"
            value={scene.name}
            onChange={(e) => onUpdateScene({ name: e.target.value })}
            className="bg-transparent text-white text-sm border-b border-gray-600 focus:border-pink-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onAddDialogue}
            className="px-2 py-1 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
          >
            + 添加对话
          </button>
        </div>
      </div>
    </div>
  )
}
