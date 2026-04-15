"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"

// 测试项目数据
const testProjectData = {
  id: "project-test-10min",
  title: "樱花树下的约定",
  characters: [
    {
      id: "char-1",
      name: "林悦",
      color: "#E91E63",
      description: "活泼开朗的大学生，故事女主角",
      personality: "阳光积极，热爱摄影，总是带着相机记录美好瞬间",
      sprites: {
        "default": "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4",
        "开心": "",
        "害羞": "",
        "难过": "",
        "惊讶": ""
      },
      defaultExpression: "default"
    },
    {
      id: "char-2",
      name: "陈宇",
      color: "#2196F3",
      description: "沉默寡言的学长，故事男主角",
      personality: "外表冷酷，内心温柔，擅长画画",
      sprites: {
        "default": "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack&backgroundColor=d1d4f9",
        "微笑": "",
        "认真": "",
        "温柔": ""
      },
      defaultExpression: "default"
    },
    {
      id: "char-3",
      name: "小美",
      color: "#4CAF50",
      description: "林悦的闺蜜",
      personality: "活泼可爱，爱八卦，是男女主角的神助攻",
      sprites: {
        "default": "https://api.dicebear.com/7.x/avataaars/svg?seed=Annie&backgroundColor=ffdfbf"
      },
      defaultExpression: "default"
    }
  ],
  scenes: [
    {
      id: "scene-1",
      name: "第一章 - 相遇",
      background: "",
      characters: {
        left: { characterId: "char-1", position: "left" }
      },
      dialogues: [
        { id: "d1", characterName: "旁白", content: "春天到了，校园里的樱花盛开，整棵树都被粉色的花朵覆盖。", type: "narration" },
        { id: "d2", characterName: "林悦", content: "哇！今年的樱花好美啊！我一定要拍下来！", type: "normal", expression: "开心" },
        { id: "d3", characterName: "林悦", content: "（拿起相机）这个角度不行...得换个位置。", type: "normal" },
        { id: "d4", characterName: "旁白", content: "林悦一边调整相机，一边后退着寻找最佳角度。", type: "narration" },
        { id: "d5", characterName: "林悦", content: "哎呀！", type: "normal", expression: "惊讶" },
        { id: "d6", characterName: "陈宇", content: "...", type: "normal" },
        { id: "d7", characterName: "林悦", content: "对不起！我没看到你站在后面！", type: "normal", expression: "害羞" },
        { id: "d8", characterName: "陈宇", content: "没关系。你在拍樱花？", type: "normal", expression: "微笑" },
        { id: "d9", characterName: "林悦", content: "嗯！我想把这美景记录下来。你也是来赏樱的吗？", type: "normal" },
        { id: "d10", characterName: "陈宇", content: "嗯。我...在写生。", type: "normal", expression: "认真" }
      ],
      transition: { type: "fade", duration: 1 }
    },
    {
      id: "scene-2",
      name: "第二章 - 樱花下的约定",
      background: "",
      characters: {
        left: { characterId: "char-1", position: "left" },
        right: { characterId: "char-2", position: "right" }
      },
      dialogues: [
        { id: "d11", characterName: "旁白", content: "就这样，两人在樱花树下相遇了。之后的日子里，他们经常在这里碰面。", type: "narration" },
        { id: "d12", characterName: "林悦", content: "陈宇！你看这朵樱花，是不是很像你画里的那朵？", type: "normal", expression: "开心" },
        { id: "d13", characterName: "陈宇", content: "嗯。很美。", type: "normal", expression: "微笑" },
        { id: "d14", characterName: "林悦", content: "（犹豫了一下）那个...下周六是我的生日，你...能来吗？", type: "normal", expression: "害羞" },
        { id: "d15", characterName: "陈宇", content: "周六吗...我知道了。", type: "normal" },
        { id: "d16", characterName: "林悦", content: "太好了！那我们约好了哦！", type: "normal", expression: "开心" },
        { id: "d17", characterName: "旁白", content: "樱花花瓣随风飘落，落在两人的肩头。", type: "narration" },
        { id: "d18", characterName: "陈宇", content: "悦...", type: "normal", expression: "温柔" },
        { id: "d19", characterName: "林悦", content: "嗯？怎么了？", type: "normal" },
        { id: "d20", characterName: "陈宇", content: "没什么。只是想叫你的名字。", type: "normal", expression: "微笑" }
      ],
      transition: { type: "fade", duration: 1 }
    },
    {
      id: "scene-3",
      name: "第三章 - 生日惊喜",
      background: "",
      characters: {
        center: { characterId: "char-2", position: "center" }
      },
      dialogues: [
        { id: "d21", characterName: "旁白", content: "周六很快就到了。林悦站在约定的樱花树下，等待着陈宇的出现。", type: "narration" },
        { id: "d22", characterName: "林悦", content: "（紧张地）他...会来吗？", type: "thinking" },
        { id: "d23", characterName: "小美", content: "悦！我来啦！", type: "normal" },
        { id: "d24", characterName: "林悦", content: "小美！你怎么来了？", type: "normal", expression: "惊讶" },
        { id: "d25", characterName: "小美", content: "怎么，不欢迎我吗？不过...我给你带了个惊喜！", type: "normal" },
        { id: "d26", characterName: "旁白", content: "小美话音刚落，身后传来了脚步声。", type: "narration" },
        { id: "d27", characterName: "陈宇", content: "生日快乐，悦。", type: "normal", expression: "温柔" },
        { id: "d28", characterName: "林悦", content: "陈宇...！", type: "normal", expression: "惊讶" },
        { id: "d29", characterName: "陈宇", content: "这个...是我画的。送给你。", type: "normal", expression: "微笑" },
        { id: "d30", characterName: "旁白", content: "那是一幅樱花树下的画像，画中的女孩正是林悦。", type: "narration" },
        { id: "d31", characterName: "林悦", content: "（接过画，眼眶湿润）这...这是我？", type: "normal", expression: "难过" },
        { id: "d32", characterName: "陈宇", content: "嗯。就像我第一次见到你时的样子。", type: "normal", expression: "温柔" },
        { id: "d33", characterName: "林悦", content: "谢谢你...这是我收到的最好的生日礼物！", type: "normal", expression: "开心" }
      ],
      transition: { type: "fade", duration: 1 }
    },
    {
      id: "scene-4",
      name: "第四章 - 甜蜜的约定",
      background: "",
      characters: {
        left: { characterId: "char-1", position: "left" },
        right: { characterId: "char-2", position: "right" }
      },
      dialogues: [
        { id: "d34", characterName: "旁白", content: "夕阳西下，樱花树被染成了金色。两人坐在树下，享受着这美好的时光。", type: "narration" },
        { id: "d35", characterName: "林悦", content: "陈宇，谢谢你今天来。", type: "normal", expression: "害羞" },
        { id: "d36", characterName: "陈宇", content: "不用谢。", type: "normal" },
        { id: "d37", characterName: "林悦", content: "那个...以后每年的樱花季，我们都来这里见面，好不好？", type: "normal" },
        { id: "d38", characterName: "陈宇", content: "好。每年都来。", type: "normal", expression: "微笑" },
        { id: "d39", characterName: "旁白", content: "两人相视而笑，樱花花瓣纷纷飘落，仿佛在为他们的约定作见证。", type: "narration" },
        { id: "d40", characterName: "林悦", content: "拉钩！", type: "normal", expression: "开心" },
        { id: "d41", characterName: "陈宇", content: "拉钩。", type: "normal", expression: "温柔" },
        { id: "d42", characterName: "旁白", content: "这是一个关于樱花、约定和青春的故事的开始。未来还有更多的美好等待着我们。", type: "narration" },
        { id: "d43", characterName: "林悦", content: "（内心）谢谢你，陈宇。谢谢你出现在我的生命里。", type: "thinking" },
        { id: "d44", characterName: "陈宇", content: "（内心）悦，能遇见你，是我最大的幸运。", type: "thinking" },
        { id: "d45", characterName: "旁白", content: "～ 第一季完 ～", type: "narration" }
      ],
      transition: { type: "fade", duration: 1 }
    }
  ],
  currentSceneId: "scene-1",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}

export default function InitTestProject() {
  const [status, setStatus] = useState<'checking' | 'created' | 'exists'>('checking')

  useEffect(() => {
    // 检查是否已存在测试项目
    const existingData = localStorage.getItem('project-data-project-test-10min')
    if (existingData) {
      setStatus('exists')
      return
    }

    // 创建测试项目
    localStorage.setItem('project-data-project-test-10min', JSON.stringify(testProjectData))

    // 添加到项目列表
    const projectList = JSON.parse(localStorage.getItem('ai-visual-novel-projects') || '[]')
    const testProject = {
      id: "project-test-10min",
      title: "樱花树下的约定",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      coverColor: 'from-amber-700 via-yellow-600 to-amber-900'
    }

    // 检查是否已存在
    const exists = projectList.find((p: any) => p.id === 'project-test-10min')
    if (!exists) {
      localStorage.setItem('ai-visual-novel-projects', JSON.stringify([...projectList, testProject]))
    }

    setStatus('created')
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
      <div className="text-center">
        {status === 'checking' && (
          <>
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-slate-400">正在创建测试项目...</p>
          </>
        )}
        {status === 'created' && (
          <>
            <div className="text-4xl mb-4">✅</div>
            <h2 className="text-xl text-white mb-4">测试项目已创建！</h2>
            <p className="text-slate-400 mb-6">"樱花树下的约定" - 4章共45句对话</p>
            <Link href="/">
              <Button className="text-lg px-8 py-3">前往首页</Button>
            </Link>
          </>
        )}
        {status === 'exists' && (
          <>
            <div className="text-4xl mb-4">📚</div>
            <h2 className="text-xl text-white mb-4">测试项目已存在</h2>
            <p className="text-slate-400 mb-6">可以直接在首页查看</p>
            <Link href="/">
              <Button className="text-lg px-8 py-3">前往首页</Button>
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
