import { Character } from "@/types/scene"

interface CharacterSpriteProps {
  character: Character | undefined
  width?: string
  height?: string
}

export function CharacterSprite({ character, width = "w-48", height = "h-80" }: CharacterSpriteProps) {
  if (!character) {
    return null
  }

  const spriteUrl = character.sprites?.default || character.sprites?.normal

  return (
    <div className={`${width} ${height} flex items-end justify-center`}>
      {spriteUrl ? (
        <img
          src={spriteUrl}
          alt={character.name}
          className="max-h-full object-contain"
          style={{ filter: 'drop-shadow(0 0 10px rgba(0,0,0,0.5))' }}
        />
      ) : (
        // 没有立绘时显示默认颜色块头像
        <div
          className="w-32 h-full rounded-lg flex items-center justify-center text-white font-bold text-4xl shadow-lg"
          style={{
            backgroundColor: character.color || '#666',
            boxShadow: `0 0 20px ${character.color || '#666'}80`
          }}
        >
          {character.name.charAt(0)}
        </div>
      )}
    </div>
  )
}
