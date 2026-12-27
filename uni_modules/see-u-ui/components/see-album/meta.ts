import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-album', {
  title: '相册',
  category: '基础组件',
  description: '图片宫格相册，支持单图/多图布局、最大展示数与 +N 角标，点击可联动 ImagePreview 全屏预览。',
  examples: [
    ['基本使用', '<see-album :urls="urls" />'],
    ['两列 + 最多 4 张', '<see-album :urls="urls" :column="2" :max-count="4" />']
  ]
})
