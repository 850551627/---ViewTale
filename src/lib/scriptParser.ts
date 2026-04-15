// WebGAL风格脚本解析器
// 支持导入WebGAL格式的txt脚本文件

export interface ParsedDialogue {
  character?: string
  content: string
  type: 'normal' | 'narration' | 'thinking'
  expression?: string
  // WebGAL扩展命令
  bg?: string           // 背景
  figure?: string       // 立绘
  figureExpression?: string // 立绘表情
  vocal?: string        // 语音
  bgm?: string          // 背景音乐
  stopBgm?: boolean      // 停止背景音乐
  transition?: string   // 过渡效果
}

export interface ParsedScene {
  name: string
  background?: string
  dialogues: ParsedDialogue[]
}

export interface ParsedProject {
  title: string
  scenes: ParsedScene[]
  characters: string[]
}

// 解析WebGAL风格脚本
export function parseScript(text: string): ParsedProject {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l)

  const project: ParsedProject = {
    title: '导入项目',
    scenes: [],
    characters: []
  }

  let currentScene: ParsedScene = {
    name: '第一章',
    dialogues: []
  }

  let currentCharacter = ''  // 当前说话角色

  for (const line of lines) {
    // 跳过空行
    if (!line) continue

    // 设置标题
    if (line.startsWith('Title:')) {
      project.title = line.replace('Title:', '').trim()
      continue
    }

    // 设置背景: bg:xxx
    if (line.startsWith('bg:')) {
      currentScene.background = line.replace('bg:', '').trim()
      // 添加一个设置背景的对话
      currentScene.dialogues.push({
        type: 'narration',
        content: '',
        bg: line.replace('bg:', '').trim()
      })
      continue
    }

    // 设置立绘: figure:角色名-表情 或 figure:角色名
    if (line.startsWith('figure:')) {
      const figureInfo = line.replace('figure:', '').trim()
      const [figureName, expression] = figureInfo.split('-')
      currentScene.dialogues.push({
        type: 'narration',
        content: '',
        figure: figureName.trim(),
        figureExpression: expression?.trim()
      })
      continue
    }

    // 隐藏立绘: hideFigure:角色名
    if (line.startsWith('hideFigure:')) {
      currentScene.dialogues.push({
        type: 'narration',
        content: '',
        figure: ''
      })
      continue
    }

    // 播放语音: vocal:文件名
    if (line.startsWith('vocal:')) {
      currentScene.dialogues.push({
        type: 'narration',
        content: '',
        vocal: line.replace('vocal:', '').trim()
      })
      continue
    }

    // 播放背景音乐: playBgm:文件名
    if (line.startsWith('playBgm:')) {
      currentScene.dialogues.push({
        type: 'narration',
        content: '',
        bgm: line.replace('playBgm:', '').trim()
      })
      continue
    }

    // 停止背景音乐: stopBgm
    if (line.startsWith('stopBgm')) {
      currentScene.dialogues.push({
        type: 'narration',
        content: '',
        stopBgm: true
      })
      continue
    }

    // 过渡效果: transition:效果名
    if (line.startsWith('transition:')) {
      currentScene.dialogues.push({
        type: 'narration',
        content: '',
        transition: line.replace('transition:', '').trim()
      })
      continue
    }

    // 设置角色名: @角色名
    if (line.startsWith('@')) {
      currentCharacter = line.replace('@', '').trim()
      if (!project.characters.includes(currentCharacter)) {
        project.characters.push(currentCharacter)
      }
      continue
    }

    // 内心独白: (内容)
    if (line.startsWith('（') && line.endsWith('）')) {
      currentScene.dialogues.push({
        character: currentCharacter || '旁白',
        content: line.slice(1, -1),
        type: 'thinking'
      })
      continue
    }

    // 对话内容: 角色名: "内容" 或 角色名: 内容
    const dialogueMatch = line.match(/^(.+?):\s*["']?(.+?)["']?\s*$/)
    if (dialogueMatch) {
      const [, charName, content] = dialogueMatch
      currentScene.dialogues.push({
        character: charName.trim(),
        content: content.trim(),
        type: 'normal'
      })
      if (!project.characters.includes(charName.trim())) {
        project.characters.push(charName.trim())
      }
      continue
    }

    // 旁白: 直接以中文开头没有冒号的
    if (/^[\u4e00-\u9fa5]/.test(line) && !line.includes(':')) {
      currentScene.dialogues.push({
        content: line,
        type: 'narration'
      })
      continue
    }

    // 章节分隔: #章节名 或 新scene:
    if (line.startsWith('#') || line.startsWith('scene:') || line.startsWith('新scene:')) {
      if (currentScene.dialogues.length > 0) {
        project.scenes.push({...currentScene})
      }
      const sceneName = line.replace(/^#\s*/, '').replace(/^(新)?scene:/, '').trim()
      currentScene = {
        name: sceneName || `第${project.scenes.length + 1}章`,
        dialogues: []
      }
      continue
    }
  }

  // 添加最后一个场景
  if (currentScene.dialogues.length > 0) {
    project.scenes.push(currentScene)
  }

  return project
}

// 从文本内容导入
export function importFromText(text: string): ParsedProject {
  return parseScript(text)
}

// 示例WebGAL风格脚本
export const EXAMPLE_SCRIPT = `Title: 樱花树下的约定

# 第一章 - 相遇
bg: 校园樱花道
playBgm: 温暖午后.mp3

@林悦
林悦: "今天的天气真好啊！"
林悦: "樱花也开了呢～"

vocal: lin悦-开心.mp3

@陈宇
陈宇: "嗯。"

林悦: "你在看什么？"
陈宇: "...没什么。"

figure: 林悦-微笑

# 第二章 - 樱花下的约定
bg: 樱花公园
transition: fade

@林悦
林悦: "这里好美啊！"

@陈宇
陈宇: "嗯。"

林悦: "每年樱花季我们都来这里吧！"
陈宇: "好。"

stopBgm
`
