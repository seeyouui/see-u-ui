import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-code', {
  title: '验证码输入框',
  category: '表单组件',
  description: '验证码/短密码输入框,固定格数分格显示,支持 box/line/bottom 样式、遮罩圆点、数字或文本键盘及输入完成回调',
  examples: [
    ['基本使用', '<see-code v-model="code" :length="4" @on-complete="handleComplete" />'],
    ['密码遮罩', '<see-code v-model="code" :length="6" is-mask type="line" />']
  ]
})
