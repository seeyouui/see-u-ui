import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAlbum',
  tag: 'see-album',
  title: '相册',
  titleEn: 'Album',
  category: '基础组件',
  description: '图片宫格相册，支持单图/多图布局、最大展示数与 +N 角标，点击可联动 ImagePreview 全屏预览。',
  docUrl: '/components/album/',
  examples: [
    {
      title: '基本使用',
      code: '<see-album :urls="urls" />'
    },
    {
      title: '两列 + 最多 4 张',
      code: '<see-album :urls="urls" :column="2" :max-count="4" />'
    }
  ]
}

export default meta
