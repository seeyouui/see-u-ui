import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-floating-bubble', {
  title: '浮动气泡',
  category: '反馈组件',
  description: '可拖拽浮动气泡：支持轴向限制、松手吸边、受控 offset，适合客服入口、活动入口等页面级悬浮交互。与 Fab 相比更偏自由拖拽与受控位置。',
  examples: [
    ['基本使用', '<see-floating-bubble icon="💬" @on-click="onOpen" />'],
    ['仅纵向拖拽并吸顶/底', '<see-floating-bubble axis="y" magnetic="y" icon="☎" />'],
    ['受控偏移', '<see-floating-bubble v-model:offset="offset" @on-offset-change="onChange" />'],
    ['左右吸边后保存 { x, y }', '<see-floating-bubble v-model:offset="offset" magnetic="x" @on-offset-change="save" />']
  ]
})
