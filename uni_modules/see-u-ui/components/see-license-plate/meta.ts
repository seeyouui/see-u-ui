import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-license-plate', {
  title: '车牌号输入',
  category: '表单组件',
  description: '车牌号分格展示与输入：省份 + 字母 + 分隔点 + 序号，支持新能源 8 位、当前格高亮与格子点击，配合键盘使用。',
  examples: [
    ['基础用法', '<see-license-plate v-model="plate" is-active :active-index="2" />'],
    ['新能源车牌', '<see-license-plate v-model="plate" is-new-energy is-new-energy-toggle />']
  ],
  related: ['SeeKeyboard', 'SeeNumberKeyboard', 'SeePasswordInput', 'SeeInput']
})
