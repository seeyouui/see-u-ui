import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-popup', {
  title: '弹出层',
  category: '反馈组件',
  description:
    '基础弹出层容器，v-model:show 控制显隐，支持 top/bottom/left/right/center 五个弹出方向、遮罩、圆角、关闭按钮与安全区适配，是多数弹层组件的底层实现',
  examples: [
    ['底部弹出', '<see-popup v-model:show="show" position="bottom">\n  <view style="padding: 40rpx;">弹出层内容</view>\n</see-popup>'],
    [
      '居中带关闭按钮',
      '<see-popup v-model:show="show" position="center" :is-show-close-btn="true" @on-close="onClose">\n  <view style="padding: 40rpx;">居中内容</view>\n</see-popup>'
    ]
  ]
})
