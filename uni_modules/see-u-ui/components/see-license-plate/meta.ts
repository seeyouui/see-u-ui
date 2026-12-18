import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeLicensePlate',
  tag: 'see-license-plate',
  title: '车牌号输入',
  titleEn: 'LicensePlate',
  category: '表单组件',
  description: '车牌号分格展示与输入：省份 + 字母 + 分隔点 + 序号，支持新能源 8 位、当前格高亮与格子点击，配合键盘使用。',
  docUrl: '/components/license-plate/',
  related: ['SeeKeyboard', 'SeeNumberKeyboard', 'SeePasswordInput', 'SeeInput'],
  examples: [
    {
      title: '基础用法',
      code: '<see-license-plate v-model="plate" is-active :active-index="2" />'
    },
    {
      title: '新能源车牌',
      code: '<see-license-plate v-model="plate" is-new-energy is-new-energy-toggle />'
    }
  ]
}

export default meta
