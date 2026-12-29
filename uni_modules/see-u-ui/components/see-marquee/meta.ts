import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-marquee', {
  title: '跑马灯',
  category: '数据组件',
  description: '通用无限跑马灯：支持左右/上下方向、速度/间距/延迟、触摸暂停与受控暂停，默认插槽可放文字、标签或图片，适合公告、品牌墙与活动条。',
  examples: [
    ['基本使用', '<see-marquee text="欢迎使用 SeeYouUI 组件库，跨端 · 主题化 · 开箱即用" />'],
    ['反向 / 垂直', '<see-marquee text="向上滚动的跑马灯" direction="up" :height="40" is-force-scroll />'],
    [
      '向下滚动短内容，paused 设为 true 时暂停，恢复后从当前位置继续',
      '<see-marquee text="向下滚动" direction="down" :height="48" is-force-scroll :is-paused="paused" />'
    ],
    [
      '动态插槽。H5 监听内容尺寸并重测，其他宿主在组件更新后重测。重测保留暂停状态',
      '<see-marquee :gap="32"><see-tag>新品</see-tag><text>{{ announcement }}</text></see-marquee>'
    ]
  ]
})
