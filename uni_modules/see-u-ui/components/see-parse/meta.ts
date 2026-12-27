import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-parse', {
  title: '富文本解析器',
  category: '内容解析',
  description: '富文本解析组件，将 HTML 字符串安全渲染为原生节点，支持标签样式注入、标签/属性白名单、图片点击预览与链接拦截',
  examples: [
    ['基本使用', '<see-parse content="<h3>标题</h3><p>这是一段<b>富文本内容</b></p>" />'],
    [
      '样式注入与图片预览',
      '<see-parse :content="html" :tagStyle="{ p: \'color: #666\', img: \'max-width: 100%\' }" :previewImage="true" @on-img-tap="onImgTap" @on-link-tap="onLinkTap" />'
    ],
    ['小程序通过 tag-style 给原生富文本里的段落设置间距', '<see-parse content="<p>第一段</p><p>第二段</p>" :tag-style="{ p: \'margin: 8px 0\' }" />']
  ]
})
