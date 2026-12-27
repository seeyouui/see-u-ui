import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-send-code', {
  title: '发送验证码',
  category: '表单组件',
  description: '发送验证码按钮：支持倒计时、beforeSend 异步校验、手动 start/reset，以及文字/按钮两种外观。',
  examples: [
    ['基础发送验证码', '<see-send-code @onSend="sendSms" />'],
    ['手动开始倒计时', '<see-send-code ref="btn" :is-auto-start="false" @onSend="sendThenStart" />']
  ],
  related: ['SeeCode', 'SeeNumberKeyboard', 'SeeButton', 'SeeCountDown']
})
