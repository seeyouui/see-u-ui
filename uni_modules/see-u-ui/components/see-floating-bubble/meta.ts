import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeeFloatingBubble AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeeFloatingBubble',
  tag: 'see-floating-bubble',
  title: '浮动气泡',
  titleEn: 'FloatingBubble',
  category: '反馈组件',
  description: '可拖拽浮动气泡：支持轴向限制、松手吸边、受控 offset，适合客服入口、活动入口等页面级悬浮交互。与 Fab 相比更偏自由拖拽与受控位置。',
  docUrl: '/components/floating-bubble/',
  examples: [
    {
      title: '基本使用',
      code: '<see-floating-bubble icon="💬" @on-click="onOpen" />'
    },
    {
      title: '仅纵向拖拽并吸顶/底',
      code: '<see-floating-bubble axis="y" magnetic="y" icon="☎" />'
    },
    {
      title: '受控偏移',
      code: '<see-floating-bubble v-model:offset="offset" @on-offset-change="onChange" />'
    }
  ]
}

export default meta
