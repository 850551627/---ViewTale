// Scene card data structure for AI Visual Novel Platform
// Based on Scheme A: AI generates scenes as cards

export type DialogueType = "normal" | "thinking" | "narration"

export interface Dialogue {
  id: string
  characterId?: string
  characterName: string
  content: string
  type: DialogueType  // 对话类型：normal(普通对话), thinking(思考), narration(旁白)
  expression?: string  // 角色表情
  // 扩展命令
  vocal?: string        // 语音文件
  bgm?: string         // 背景音乐
  stopBgm?: boolean    // 停止背景音乐
  transition?: string  // 过渡效果
}

export interface SceneCard {
  id: string
  name: string  // 场景名称，如 "第1幕-教室"
  background?: string  // 背景图片路径
  backgroundMusic?: string  // 背景音乐
  musicVolume?: number  // 音量 0-1

  // 立绘：key是位置(left/center/right)，value是角色ID和位置调整
  characters: {
    left?: { characterId: string; expression?: string; position: "left" | "center" | "right"; x?: number; y?: number; scale?: number }
    center?: { characterId: string; expression?: string; position: "left" | "center" | "right"; x?: number; y?: number; scale?: number }
    right?: { characterId: string; expression?: string; position: "left" | "center" | "right"; x?: number; y?: number; scale?: number }
  }

  dialogues: Dialogue[]  // 对话列表

  // 转场效果
  transition?: {
    type: "fade" | "slide" | "none"
    duration?: number
  }

  // 分支选项（如果有）
  choices?: {
    id: string
    text: string
    targetSceneId?: string  // 跳转到的场景ID
  }[]
}

export interface Character {
  id: string
  name: string
  color: string  // 角色主题色
  description?: string
  personality?: string

  // 立绘资源
  sprites: {
    [expression: string]: string  // expression -> image path
  }

  // 默认表情
  defaultExpression?: string
}

// Project document structure
export interface ProjectDocument {
  id: string
  title: string
  characters: Character[]
  scenes: SceneCard[]

  // 当前编辑状态
  currentSceneId?: string

  // 元数据
  createdAt: string
  updatedAt: string
}
