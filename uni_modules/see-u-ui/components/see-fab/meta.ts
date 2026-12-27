import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-fab', {
  title: '悬浮按钮',
  category: '导航组件',
  description: '页面级悬浮按钮：贴边位置、可拖拽吸边、主题色、尺寸/形状、图标文字与自定义插槽。',
  examples: [
    ['基本使用', '<see-fab icon="+" @on-click="onAdd" />'],
    ['带文字', '<see-fab icon="✎" text="反馈" type="success" />'],
    ['左下角', '<see-fab position="left-bottom" icon="☎" type="info" />'],
    ['横向拖动并在吸边后保存四边距离', '<see-fab is-draggable drag-axis="x" :is-magnet="true" @on-drag-end="save" />']
  ]
})
