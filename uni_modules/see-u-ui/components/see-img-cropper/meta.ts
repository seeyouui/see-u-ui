import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-img-cropper', {
  title: '图片裁剪',
  category: '表单组件',
  description: '图片裁剪弹层：固定裁剪框内拖动/捏合缩放图片，支持旋转与导出，适合头像、封面等上传前二次裁切场景。',
  examples: [
    ['基本使用', '<see-img-cropper v-model:show="show" :src="src" @on-confirm="onConfirm" />'],
    ['宽高比 16:9', '<see-img-cropper v-model:show="show" :src="src" :aspect-ratio="16/9" />'],
    ['导出 JPG', '<see-img-cropper v-model:show="show" :src="src" export-type="jpg" :quality="0.9" :output-width="720" />']
  ]
})
