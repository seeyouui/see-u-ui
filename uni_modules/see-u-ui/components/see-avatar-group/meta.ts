import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAvatarGroup',
  tag: 'see-avatar-group',
  title: '头像组',
  titleEn: 'AvatarGroup',
  category: '基础组件',
  description: '叠放展示多个头像，超出 max 显示 +N 溢出徽标，适合协作成员与评论列表。',
  docUrl: '/components/avatar-group/',
  examples: [
    {
      title: '基本使用',
      code: "<see-avatar-group :avatars=\"[{ text: 'A' }, { text: 'B' }, { src: 'https://www.seeuui.cn/logo.png' }]\" />"
    },
    {
      title: '显示两个头像和 +2 徽标',
      code: `<see-avatar-group :max="3" :avatars="[{ text: 'A' }, { text: 'B' }, { text: 'C' }, { text: 'D' }]" />`
    }
  ]
}

export default meta
