import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-barcode', {
  title: '条形码',
  category: '基础组件',
  description: '依赖无关的 Code128（子集 B）条形码：SVG 跨端渲染，支持尺寸/颜色/静区与可读文字，适合物流单号、商品编码与票务核销。',
  examples: [
    ['基本使用', '<see-barcode value="SEE-U-UI-2026" />'],
    ['颜色与高度', '<see-barcode value="ABC-12345" color="#3c9cff" :height="100" :width="280" />']
  ],
  related: ['SeeQrcode', 'SeeImage']
})
