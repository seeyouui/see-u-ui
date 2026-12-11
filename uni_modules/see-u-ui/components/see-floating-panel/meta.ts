import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeFloatingPanel',
  tag: 'see-floating-panel',
  title: '浮动面板',
  titleEn: 'FloatingPanel',
  category: '反馈组件',
  description: '固定在页面底部的可拖拽浮动面板，支持多锚点吸附、内容区拖拽开关与安全区，适合地图详情、商品导购等附加信息场景。',
  docUrl: '/components/floating-panel/',
  examples: [
    {
      title: '基本使用',
      code: '<see-floating-panel>\n  <view>面板内容</view>\n</see-floating-panel>'
    },
    {
      title: '自定义锚点',
      code: '<see-floating-panel v-model:height="height" :anchors="[100, 320, 560]">\n  <view>高度 {{ height }}</view>\n</see-floating-panel>'
    },
    {
      title: '仅头部可拖',
      code: '<see-floating-panel :is-content-draggable="false">\n  <view>内容不可拖</view>\n</see-floating-panel>'
    }
  ]
}

export default meta
