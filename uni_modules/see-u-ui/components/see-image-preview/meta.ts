import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeImagePreview',
  tag: 'see-image-preview',
  title: '图片预览',
  titleEn: 'ImagePreview',
  category: '反馈组件',
  description: '全屏图片预览，支持左右滑动、页码指示、关闭按钮与点击关闭，H5 / 小程序 / App 通用。',
  docUrl: '/components/image-preview/',
  examples: [
    {
      title: '基本使用',
      code: ['<see-image-preview v-model:show="show" :images="images" :start-position="0" @on-change="onChange" />'].join('\n')
    },
    {
      title: '点击图片不关闭',
      code: ['<see-image-preview v-model:show="show" :images="images" :is-close-on-click-image="false" />'].join('\n')
    }
  ]
}

export default meta
