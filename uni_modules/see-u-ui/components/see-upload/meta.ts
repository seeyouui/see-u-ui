import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-upload', {
  title: '上传',
  category: '表单组件',
  description: '文件上传,v-model 绑定文件列表,支持图片/视频/文件类型、多选、数量与大小限制、预览、删除、压缩及自定义上传函数',
  examples: [
    ['基本使用', '<see-upload v-model="fileList" accept="image" :max-count="9" @on-change="handleChange" />'],
    ['自定义上传', '<see-upload v-model="fileList" :max-size="5" :upload="customUpload" @on-oversize="handleOversize" />']
  ]
})
