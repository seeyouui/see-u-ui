import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeSendCode',
  tag: 'see-send-code',
  title: '发送验证码',
  titleEn: 'SendCode',
  category: '表单组件',
  description: '发送验证码按钮：支持倒计时、beforeSend 异步校验、手动 start/reset，以及文字/按钮两种外观。',
  docUrl: '/components/send-code/',
  related: ['SeeCode', 'SeeNumberKeyboard', 'SeeButton', 'SeeCountDown'],
  examples: [
    {
      title: '基础发送验证码',
      code: '<see-send-code @onSend="sendSms" />'
    },
    {
      title: '手动开始倒计时',
      code: '<see-send-code ref="btn" :is-auto-start="false" @onSend="sendThenStart" />'
    }
  ]
}

export default meta
