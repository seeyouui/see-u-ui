import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-keyboard', {
  title: '键盘',
  category: '表单组件',
  description: '自定义弹出键盘,支持 number/card/idcard/text 类型、安全随机排列、toolbar、确认删除按钮及遮罩安全区适配',
  examples: [
    ['基本使用', '<see-keyboard v-model="show" type="number" @on-input="handleInput" @on-delete="handleDelete" />'],
    ['带确认的身份证键盘', '<see-keyboard v-model="show" type="idcard" is-show-confirm confirm-text="完成" @on-confirm="handleConfirm" />']
  ]
})
