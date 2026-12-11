import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeDrag',
  tag: 'see-drag',
  title: '拖拽',
  titleEn: 'Drag',
  category: '布局组件',
  description: '通用拖拽容器：限制轴向、边界内移动、松手吸边与受控 offset，适合包裹任意内容做可拖动悬浮块。',
  docUrl: '/components/drag/',
  examples: [
    {
      title: '基本使用',
      code: '<see-drag><view class="box">拖我</view></see-drag>'
    },
    {
      title: '仅横向 + 吸边',
      code: '<see-drag direction="x" :is-attract="true"><view class="box">X</view></see-drag>'
    },
    {
      title: '边界限制',
      code: '<see-drag :boundary="{ top: 80, left: 16, right: 16, bottom: 80 }"><view class="box">Bound</view></see-drag>'
    }
  ]
}

export default meta
