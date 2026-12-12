import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAffix',
  tag: 'see-affix',
  title: '固钉',
  titleEn: 'Affix',
  category: '导航组件',
  description: '将元素固钉在视口顶部或底部：支持 offsetTop / offsetBottom、容器边界与 scroll-view 联动，适合导航条与底栏。',
  docUrl: '/components/affix/',
  related: ['SeeSticky', 'SeeBacktop', 'SeeNavbar', 'SeeFixedNav'],
  examples: [
    {
      title: '吸顶',
      code: '<see-affix :offset-top="0">\n  <view>固钉内容</view>\n</see-affix>'
    },
    {
      title: '吸底',
      code: '<see-affix :offset-bottom="0">\n  <view>底部固钉</view>\n</see-affix>'
    }
  ]
}

export default meta
