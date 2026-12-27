import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-avatar-group', {
  title: '头像组',
  category: '基础组件',
  description: '叠放展示多个头像，超出 max 显示 +N 溢出徽标，适合协作成员与评论列表。',
  examples: [
    ['基本使用', "<see-avatar-group :avatars=\"[{ text: 'A' }, { text: 'B' }, { src: 'https://www.seeuui.cn/logo.png' }]\" />"],
    ['显示两个头像和 +2 徽标', "<see-avatar-group :max=\"3\" :avatars=\"[{ text: 'A' }, { text: 'B' }, { text: 'C' }, { text: 'D' }]\" />"]
  ]
})
