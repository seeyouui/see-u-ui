import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-button', {
  title: '按钮',
  category: '基础组件',
  description: '基于 uni-app button 二次封装，支持 5 种预置类型、4 种尺寸、镂空、水波纹与自定义颜色。',
  examples: [
    ['基本使用', '<see-button title="默认按钮" />'],
    ['类型与点击事件', '<see-button title="主要按钮" type="primary" @click="onClick" />'],
    ['镂空 / 禁用', '<see-button title="镂空" type="primary" isHollow />\n<see-button title="禁用" type="primary" isDisabled />']
  ],
  related: ['see-icon']
})
