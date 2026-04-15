// 基于VoidNovelEngine .flow文件格式的类型定义

// 引脚类型
export type PinType = 'flow' | 'string' | 'int' | 'float' | 'bool' | 'color' | 'vector2' | 'font' | 'audio' | 'video' | 'shader' | 'texture'

// 引脚定义
export interface Pin {
  id: number
  type_id: PinType
  name?: string
  is_output: boolean
  val?: any  // 默认值
}

// 节点定义
export interface Node {
  id: number
  type_id: string
  position: { x: number; y: number }
  input_pin_list: Pin[]
  output_pin_list: Pin[]
}

// 连接定义
export interface Link {
  id: number
  input_pin_id: number
  output_pin_id: number
}

// 流程文档
export interface FlowDocument {
  is_open: boolean
  node_pool: Node[]
  link_pool: Link[]
  max_uid: number
}

// 节点类型定义（用于UI显示）
export interface NodeTypeDef {
  type_id: string
  icon_id: string
  name: string
  comment: string
  color: [number, number, number, number]
  input_pins: { type_id: PinType; name: string; val?: any }[]
  output_pins: { type_id: PinType; name: string }[]
}

// 预设节点类型（基于VoidNovelEngine的node_def.lua）
export const NODE_TYPES: NodeTypeDef[] = [
  // 流程控制
  { type_id: 'entry', icon_id: 'arrow-right-up-box-fill', name: '入口节点', comment: '流程脚本入口', color: [0.2, 0.8, 0.2, 1], input_pins: [], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'branch', icon_id: 'git-branch-fill', name: '分支判断', comment: '条件分支', color: [0.8, 0.6, 0.2, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'bool', name: '条件' }], output_pins: [{ type_id: 'flow', name: '真' }, { type_id: 'flow', name: '假' }] },
  { type_id: 'loop', icon_id: 'loop-right-fill', name: '循环执行', comment: '循环执行', color: [0.6, 0.3, 0.8, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'int', name: '次数' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'switch_scene', icon_id: 'scene', name: '跳转场景', comment: '切换到指定流程', color: [0.3, 0.5, 0.9, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '场景ID' }], output_pins: [] },
  { type_id: 'switch_to_game_scene', icon_id: 'game-2-fill', name: '切换到自定义场景', comment: '切换到脚本扩展场景', color: [0.3, 0.5, 0.9, 1], input_pins: [{ type_id: 'flow', name: '输入' }], output_pins: [] },

  // 演出控制
  { type_id: 'delay', icon_id: 'time-fill', name: '延迟执行', comment: '等待指定时间', color: [0.5, 0.5, 0.5, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'float', name: '时长(秒)' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'wait_interaction', icon_id: 'click-line', name: '等待互动', comment: '等待用户点击或按键', color: [0.5, 0.5, 0.5, 1], input_pins: [{ type_id: 'flow', name: '输入' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'switch_background', icon_id: 'image-fill', name: '切换背景', comment: '切换背景图片', color: [0.2, 0.6, 0.8, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'texture', name: '纹理' }, { type_id: 'float', name: '淡入时间' }, { type_id: 'bool', name: '等待互动' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'add_foreground', icon_id: 'body-scan-fill', name: '添加前景', comment: '添加前景图片', color: [0.2, 0.6, 0.8, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'texture', name: '纹理' }, { type_id: 'float', name: '淡入时间' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'remove_foreground', icon_id: 'delete-fill', name: '删除前景', comment: '删除前景图片', color: [0.8, 0.3, 0.3, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '前景ID' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'move_foreground', icon_id: 'drag-move-fill', name: '移动前景', comment: '移动前景位置', color: [0.2, 0.6, 0.8, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '前景ID' }, { type_id: 'vector2', name: '目标位置' }, { type_id: 'float', name: '时长' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'show_letterboxing', icon_id: 'film-line', name: '显示宽银幕', comment: '显示遮幅', color: [0.4, 0.4, 0.4, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'float', name: '高度' }, { type_id: 'float', name: '缓入时间' }, { type_id: 'bool', name: '等待互动' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'hide_letterboxing', icon_id: 'film-line', name: '隐藏宽银幕', comment: '隐藏遮幅', color: [0.4, 0.4, 0.4, 1], input_pins: [{ type_id: 'flow', name: '输入' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'show_subtitle', icon_id: 'text-spacing', name: '显示字幕', comment: '打字机效果文本', color: [0.9, 0.9, 0.3, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '文本' }, { type_id: 'float', name: '字符间隔' }, { type_id: 'float', name: '底部距离' }, { type_id: 'font', name: '字体' }, { type_id: 'int', name: '字号' }, { type_id: 'color', name: '颜色' }, { type_id: 'bool', name: '等待互动' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'hide_subtitle', icon_id: 'hide', name: '隐藏字幕', comment: '隐藏字幕', color: [0.6, 0.6, 0.3, 1], input_pins: [{ type_id: 'flow', name: '输入' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'show_dialog_box', icon_id: 'text-block', name: '显示对话框', comment: '显示对话框', color: [0.9, 0.7, 0.3, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '角色名' }, { type_id: 'string', name: '对话框内容' }, { type_id: 'texture', name: '立绘' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'hide_dialog_box', icon_id: 'hide', name: '隐藏对话框', comment: '隐藏对话框', color: [0.7, 0.5, 0.3, 1], input_pins: [{ type_id: 'flow', name: '输入' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'transition_fade_in', icon_id: 'slideshow-2-line', name: '淡入转场', comment: '淡入转场效果', color: [0.3, 0.3, 0.5, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'float', name: '时长' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'transition_fade_out', icon_id: 'slideshow-2-line', name: '淡出转场', comment: '淡出转场效果', color: [0.3, 0.3, 0.5, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'float', name: '时长' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'show_choice_button', icon_id: 'list-check-2', name: '显示分支按钮', comment: '玩家选择分支', color: [0.9, 0.4, 0.4, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '分支文本1' }, { type_id: 'string', name: '分支文本2' }, { type_id: 'string', name: '分支文本3' }, { type_id: 'string', name: '分支文本4' }, { type_id: 'string', name: '分支文本5' }, { type_id: 'font', name: '字体' }, { type_id: 'int', name: '字号' }, { type_id: 'color', name: '默认颜色' }, { type_id: 'color', name: '高亮颜色' }, { type_id: 'color', name: '背景颜色' }, { type_id: 'color', name: '边框颜色' }, { type_id: 'int', name: '按钮间隔' }, { type_id: 'vector2', name: '按钮内边距' }, { type_id: 'float', name: '屏幕底部距离' }, { type_id: 'float', name: '按钮最小宽度' }], output_pins: [{ type_id: 'flow', name: '分支1' }, { type_id: 'flow', name: '分支2' }, { type_id: 'flow', name: '分支3' }, { type_id: 'flow', name: '分支4' }, { type_id: 'flow', name: '分支5' }] },
  { type_id: 'play_video', icon_id: 'movie-2-fill', name: '播放视频', comment: '全屏播放视频', color: [0.5, 0.3, 0.7, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'video', name: '视频' }], output_pins: [{ type_id: 'flow', name: '输出' }] },

  // 音频播控
  { type_id: 'play_audio', icon_id: 'volume-up-line', name: '播放音频', comment: '播放背景音乐或音效', color: [0.3, 0.7, 0.5, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'audio', name: '音频' }, { type_id: 'float', name: '音量' }, { type_id: 'bool', name: '循环' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'stop_audio', icon_id: 'volume-mute-line', name: '停止音频', comment: '停止指定音频', color: [0.5, 0.5, 0.5, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '音频ID' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'stop_all_audio', icon_id: 'stop-line', name: '停止全部音频', comment: '停止所有音频', color: [0.5, 0.3, 0.3, 1], input_pins: [{ type_id: 'flow', name: '输入' }], output_pins: [{ type_id: 'flow', name: '输出' }] },

  // 值节点
  { type_id: 'string', icon_id: 'text', name: '字符串', comment: '字符串值', color: [0.6, 0.8, 0.6, 1], input_pins: [], output_pins: [{ type_id: 'string', name: '输出' }] },
  { type_id: 'int', icon_id: 'number-8', name: '整数', comment: '整数值', color: [0.6, 0.8, 0.6, 1], input_pins: [], output_pins: [{ type_id: 'int', name: '输出' }] },
  { type_id: 'float', icon_id: 'decimal', name: '浮点数', comment: '浮点数值', color: [0.6, 0.8, 0.6, 1], input_pins: [], output_pins: [{ type_id: 'float', name: '输出' }] },
  { type_id: 'bool', icon_id: 'checkbox-line', name: '布尔值', comment: '布尔值', color: [0.6, 0.8, 0.6, 1], input_pins: [], output_pins: [{ type_id: 'bool', name: '输出' }] },
  { type_id: 'color', icon_id: 'color-filter-line', name: '颜色', comment: '颜色值', color: [0.9, 0.5, 0.5, 1], input_pins: [], output_pins: [{ type_id: 'color', name: '输出' }] },
  { type_id: 'vector2', icon_id: 'drag-move-fill', name: '二维向量', comment: '二维向量', color: [0.5, 0.7, 0.9, 1], input_pins: [], output_pins: [{ type_id: 'vector2', name: '输出' }] },
  { type_id: 'font', icon_id: 'font-size', name: '字体引用', comment: '字体资源', color: [0.8, 0.8, 0.6, 1], input_pins: [], output_pins: [{ type_id: 'font', name: '输出' }] },
  { type_id: 'audio', icon_id: 'headphone-fill', name: '音频引用', comment: '音频资源', color: [0.5, 0.7, 0.6, 1], input_pins: [], output_pins: [{ type_id: 'audio', name: '输出' }] },
  { type_id: 'video', icon_id: 'movie-2-fill', name: '视频引用', comment: '视频资源', color: [0.6, 0.5, 0.7, 1], input_pins: [], output_pins: [{ type_id: 'video', name: '输出' }] },
  { type_id: 'texture', icon_id: 'image-fill', name: '纹理引用', comment: '图片资源', color: [0.5, 0.6, 0.8, 1], input_pins: [], output_pins: [{ type_id: 'texture', name: '输出' }] },

  // 运算与逻辑
  { type_id: 'equal', icon_id: 'equal-fill', name: '等于', comment: '比较是否相等', color: [0.7, 0.5, 0.5, 1], input_pins: [{ type_id: 'float', name: 'A' }, { type_id: 'float', name: 'B' }], output_pins: [{ type_id: 'bool', name: '结果' }] },
  { type_id: 'less', icon_id: 'arrow-left-s-line', name: '小于', comment: 'A < B', color: [0.7, 0.5, 0.5, 1], input_pins: [{ type_id: 'float', name: 'A' }, { type_id: 'float', name: 'B' }], output_pins: [{ type_id: 'bool', name: '结果' }] },
  { type_id: 'greater', icon_id: 'arrow-right-s-line', name: '大于', comment: 'A > B', color: [0.7, 0.5, 0.5, 1], input_pins: [{ type_id: 'float', name: 'A' }, { type_id: 'float', name: 'B' }], output_pins: [{ type_id: 'bool', name: '结果' }] },

  // 环境变量
  { type_id: 'save_global', icon_id: 'inbox-archive-fill', name: '存储到全局', comment: '存储到全局环境', color: [0.4, 0.6, 0.7, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '变量名' }, { type_id: 'string', name: '值' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
  { type_id: 'load_global', icon_id: 'inbox-unarchive-fill', name: '加载全局', comment: '从全局环境加载', color: [0.4, 0.6, 0.7, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '变量名' }], output_pins: [{ type_id: 'flow', name: '输出' }, { type_id: 'string', name: '值' }] },

  // 其他
  { type_id: 'comment', icon_id: 'message-2-fill', name: '注释', comment: '注释节点', color: [0.8, 0.8, 0.8, 0.5], input_pins: [], output_pins: [] },
  { type_id: 'print', icon_id: 'terminal-box-fill', name: '打印', comment: '打印到控制台', color: [0.5, 0.5, 0.5, 1], input_pins: [{ type_id: 'flow', name: '输入' }, { type_id: 'string', name: '内容' }], output_pins: [{ type_id: 'flow', name: '输出' }] },
]

// 获取节点类型定义
export function getNodeTypeDef(typeId: string): NodeTypeDef | undefined {
  return NODE_TYPES.find(n => n.type_id === typeId)
}
