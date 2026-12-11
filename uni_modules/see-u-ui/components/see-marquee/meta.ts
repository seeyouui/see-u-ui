import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeMarquee',
  tag: 'see-marquee',
  title: '跑马灯',
  titleEn: 'Marquee',
  category: '数据组件',
  description: '通用无限跑马灯：支持左右/上下方向、速度/间距/延迟、触摸暂停与受控暂停，默认插槽可放文字、标签或图片，适合公告、品牌墙与活动条。',
  docUrl: '/components/marquee/',
  examples: [
    {
      title: '基本使用',
      code: '<see-marquee text="欢迎使用 SeeYouUI 组件库，跨端 · 主题化 · 开箱即用" />'
    },
    {
      title: '反向 / 垂直',
      code: '<see-marquee text="向上滚动的跑马灯" direction="up" :height="40" />'
    },
    {
      title: '自定义内容',
      code: '<see-marquee :gap="32"><see-tag>新品</see-tag><text> SeeYouUI </text></see-marquee>'
    }
  ]
}

export default meta
