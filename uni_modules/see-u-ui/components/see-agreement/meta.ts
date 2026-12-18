import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAgreement',
  tag: 'see-agreement',
  title: '协议勾选',
  titleEn: 'Agreement',
  category: '表单组件',
  description: '协议勾选行：复选框 + 前缀文案 + 可点击的协议链接，支持 shake 提示未勾选，常用于登录、注册与下单确认。',
  docUrl: '/components/agreement/',
  related: ['SeeCheckbox', 'SeeLink', 'SeeSendCode', 'SeeForm'],
  examples: [
    {
      title: '基础用法',
      code: '<see-agreement v-model="agreed" :links="[{ text: \'《用户协议》\' }, { text: \'《隐私政策》\' }]" />'
    }
  ]
}

export default meta
