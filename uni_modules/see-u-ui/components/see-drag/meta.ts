import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-drag', {
  title: '拖拽',
  category: '布局组件',
  description: '通用拖拽容器：限制轴向、边界内移动、松手吸边与受控 offset，适合包裹任意内容做可拖动悬浮块。',
  examples: [
    ['基本使用', '<see-drag><view class="box">拖我</view></see-drag>'],
    ['仅横向 + 吸边', '<see-drag direction="x" :is-attract="true"><view class="box">X</view></see-drag>'],
    ['边界限制', '<see-drag :boundary="{ top: 80, left: 16, right: 16, bottom: 80 }"><view class="box">Bound</view></see-drag>'],
    [
      '跟随拖动并在吸边后保存 { x, y }',
      '<see-drag v-model:offset="offset" :is-attract="true" @on-drag-end="save"><view class="box">拖我</view></see-drag>'
    ]
  ]
})
