import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-floating-panel', {
  title: '浮动面板',
  category: '反馈组件',
  description: '固定在页面底部的可拖拽浮动面板，支持多锚点吸附、内容区拖拽开关与安全区，适合地图详情、商品导购等附加信息场景。',
  examples: [
    ['基本使用', '<see-floating-panel>\n  <view>面板内容</view>\n</see-floating-panel>'],
    [
      '自定义锚点',
      '<see-floating-panel v-model:height="height" :anchors="[100, 320, 560]">\n  <view>高度 {{ height }}</view>\n</see-floating-panel>'
    ],
    ['仅头部可拖', '<see-floating-panel :is-content-draggable="false">\n  <view>内容不可拖</view>\n</see-floating-panel>']
  ]
})
