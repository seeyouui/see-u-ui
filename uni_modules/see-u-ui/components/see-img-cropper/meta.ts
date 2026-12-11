import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeImgCropper',
  tag: 'see-img-cropper',
  title: '图片裁剪',
  titleEn: 'ImgCropper',
  category: '表单组件',
  description: '图片裁剪弹层：固定裁剪框内拖动/捏合缩放图片，支持旋转与导出，适合头像、封面等上传前二次裁切场景。',
  docUrl: '/components/img-cropper/',
  examples: [
    {
      title: '基本使用',
      code: '<see-img-cropper v-model:show="show" :src="src" @on-confirm="onConfirm" />'
    },
    {
      title: '宽高比 16:9',
      code: '<see-img-cropper v-model:show="show" :src="src" :aspect-ratio="16/9" />'
    },
    {
      title: '导出 JPG',
      code: '<see-img-cropper v-model:show="show" :src="src" export-type="jpg" :quality="0.9" :output-width="720" />'
    }
  ]
}

export default meta
