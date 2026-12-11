import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeQrcode',
  tag: 'see-qrcode',
  title: '二维码',
  titleEn: 'Qrcode',
  category: '基础组件',
  description: '依赖无关的二维码：字节模式 + L/M/Q/H 纠错，SVG 渲染跨端，支持尺寸/颜色/边距/中心图标，适合分享链接、付款码与邀请码。',
  docUrl: '/components/qrcode/',
  examples: [
    {
      title: '基本使用',
      code: '<see-qrcode value="https://www.seeuui.cn" />'
    },
    {
      title: '颜色与纠错',
      code: '<see-qrcode value="SeeYouUI" color="#3c9cff" error-level="H" :size="180" />'
    }
  ]
}

export default meta
