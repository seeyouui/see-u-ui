import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-curtain', {
  title: '幕帘',
  category: '反馈组件',
  description: '活动/公告幕帘弹窗：居中展示图片或自定义内容，可配置关闭按钮位置、点击跳转与遮罩关闭，适合开屏活动与运营公告。',
  examples: [
    ['基本使用', '<see-curtain v-model:show="show" src="https://www.seeuui.cn/logo.png" />'],
    ['关闭按钮在右上角', '<see-curtain v-model:show="show" src="https://www.seeuui.cn/logo.png" close-position="top-right" />'],
    ['点击图片跳转', '<see-curtain v-model:show="show" src="https://www.seeuui.cn/logo.png" to="https://www.seeuui.cn" @on-click="onClick" />']
  ]
})
