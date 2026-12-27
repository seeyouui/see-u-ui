import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-markdown', {
  title: '文本解析',
  category: '内容解析',
  description: 'Markdown 渲染组件，将 Markdown 文本解析为富文本，支持 GFM 表格/删除线/任务列表、代码高亮、图片预览与链接点击',
  examples: [
    ['基本使用', '<see-markdown :content="md" />'],
    [
      'GFM 与图片预览',
      '<see-markdown :content="md" :gfm="true" :breaks="true" :previewImage="true" @on-link-tap="onLinkTap" @on-img-tap="onImgTap" />'
    ]
  ]
})
