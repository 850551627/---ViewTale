// MiniMax AI API 服务 - 三个不同API避免上下文污染

const API_BASE_URL = 'https://api.minimaxi.com/v1'

// 主API - code-optimizer (编写代码)
export const API_KEY_CODE_OPTIMIZER = 'sk-api-bJWADG275_XUsxLAOjNM5tTFSgm-LuptcQh-ls3gZKPIb_jLERC9-G9OUJm-Map5DqJpsYy1p8rVhxhsAK_HTliwoTNc-ePinmGTgFQSWHFYkRzFBDBNLd4'

// 辅助API1 - commit-commands (提交)
export const API_KEY_COMMIT = 'sk-api-oOhtDAQxgi1RS4pffQGhmx5U2Zf5jsrjOmvGFvl2-lsfl4VZ9HAfw2skGI3-KE7MINyNhxXK59J_yOeIOCLmCTjVRcnkJ-xHEQRFnkwksuzkYO7PmKTSbgc'

// 辅助API2 - ralph-loop (总结建议)
export const API_KEY_RALPH = 'sk-api-iOtjbItREm8IX67HIeDTpcim90ytKYFiOasMyDZH4ybk-a9qbgcEz3yZUyTqNLZoWp4CEt5Pv3arhR89na7ID-bnkKP9YK-C8j9eMtLrKXPWRTPEH7zVJps'

// 默认导出主API (向后兼容)
const API_KEY = API_KEY_CODE_OPTIMIZER

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface GenerateScriptParams {
  prompt: string
  storyType?: string
  numChapters?: number
}

// 生成剧本大纲
export async function generateScriptOutline(params: GenerateScriptParams): Promise<string> {
  const { prompt, storyType = '浪漫', numChapters = 3 } = params

  const systemPrompt = `你是一个专业的视觉小说剧本作家，拥有多年的游戏脚本创作经验。你擅长创作引人入胜的故事情节，塑造鲜活的角色，并写出细腻动人的对话。

请根据用户的要求生成一个完整的视觉小说剧本。

## 输出要求

1. **title**: 剧本标题（简洁有力，引人注目）
2. **description**: 一句话简介（概括故事核心）
3. **characters**: 角色列表
   - name: 角色姓名
   - personality: 详细性格特点（至少30字）
   - color: 角色主题色（使用美观的hex颜色，如#E91E63, #2196F3, #4CAF50等）
   - role: 角色定位（主角/配角/反派/导师）

4. **chapters**: 章节列表（共${numChapters}章）

每个章节包含：
   - title: 章节标题
   - background: 场景背景描述（详细描述地点、时间、氛围）
   - dialogues: 对话列表（**每个章节至少8-12句对话**，要充分展开剧情）

## 对话格式要求

每句对话必须包含：
{
  "character": "角色名",
  "type": "normal/thinking/narration",  // normal=普通对话, thinking=思考, narration=旁白
  "expression": "表情（如：开心/难过/惊讶/微笑/脸红）",  // 仅normal类型需要
  "content": "对话内容（**每句至少30-80字**，要写出角色的情感和内心活动）"
}

## 故事结构要求

- **第1章**: 引入故事背景、角色登场、矛盾冲突的开端
- **第2章至第${numChapters - 1}章**: 深入发展剧情，角色关系变化，困难与挑战
- **最终章**: 情感高潮，矛盾解决，温馨结局

## 剧情要求

1. 每句对话要**详细展开**，写出角色的情感、语气、心理活动
2. 适当加入**旁白**来描述场景和氛围
3. 适当加入**思考**来展现角色内心
4. 角色互动要有**情感起伏**，避免平淡
5. 故事要有**完整的起承转合**

请生成一个内容丰富、情感充沛的视觉小说剧本。`

  const userPrompt = `请根据以下信息生成视觉小说剧本：

**主题**: ${prompt}
**类型**: ${storyType}
**章节数**: ${numChapters}

请确保每个章节有丰富的对话内容，展现出完整的故事情节和角色情感。`

  try {
    const response = await fetch(`${API_BASE_URL}/text/chatcompletion_v2`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: 'abab6.5s-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        max_tokens: 8000
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`API错误: ${response.status} - ${errorText}`)
    }

    const data = await response.json()

    if (data.choices && data.choices[0]) {
      return data.choices[0].message.content
    }

    throw new Error('API返回格式错误')
  } catch (error) {
    console.error('AI生成失败:', error)
    throw error
  }
}

// 解析AI返回的JSON
export function parseAIGeneratedScript(jsonString: string): any {
  try {
    // 去除Markdown代码块标记
    let cleaned = jsonString
      .replace(/```json\s*/g, '')
      .replace(/```\s*/g, '')
      .replace(/`/g, '')

    // 尝试提取JSON对象
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      cleaned = jsonMatch[0]

      // 尝试直接解析
      try {
        return JSON.parse(cleaned)
      } catch {
        // 如果失败，尝试修复常见问题
        // 去除多余的控制字符
        cleaned = cleaned.replace(/[\x00-\x1F\x7F]/g, '')

        // 尝试修复单引号为双引号的问题（基本修复）
        cleaned = cleaned.replace(/'/g, '"')

        return JSON.parse(cleaned)
      }
    }

    console.error('未找到有效的JSON:', jsonString.substring(0, 200))
    return null
  } catch (error) {
    console.error('解析AI结果失败:', error)
    return null
  }
}
