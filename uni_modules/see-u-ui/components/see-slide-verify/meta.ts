import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeSlideVerify',
  tag: 'see-slide-verify',
  title: '滑动验证',
  titleEn: 'SlideVerify',
  category: '表单组件',
  description: '滑块人机验证组件：支持触摸与鼠标拖动、自定义通过阈值与配色、验证耗时回调与编程式重置。',
  docUrl: '/components/slide-verify/',
  related: ['SeeSlider', 'SeeCode', 'SeeForm', 'SeeButton'],
  examples: [
    {
      title: '基础滑动验证',
      code: '<see-slide-verify v-model="verified" @onSuccess="onPass" />'
    },
    {
      title: '自定义文案与配色',
      code: '<see-slide-verify v-model="verified" text="拖动滑块解锁" success-text="已解锁" active-bg="#7232dd" />'
    }
  ]
}

export default meta
