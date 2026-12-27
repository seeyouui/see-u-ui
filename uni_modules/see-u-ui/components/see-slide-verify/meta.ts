import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-slide-verify', {
  title: '滑动验证',
  category: '表单组件',
  description: '滑块人机验证组件：支持触摸与鼠标拖动、自定义通过阈值与配色、验证耗时回调与编程式重置。',
  examples: [
    ['基础滑动验证', '<see-slide-verify v-model="verified" @onSuccess="onPass" />'],
    ['自定义文案与配色', '<see-slide-verify v-model="verified" text="拖动滑块解锁" success-text="已解锁" active-bg="#7232dd" />']
  ],
  related: ['SeeSlider', 'SeeCode', 'SeeForm', 'SeeButton']
})
