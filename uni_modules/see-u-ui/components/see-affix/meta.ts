import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-affix', {
  title: '固钉',
  category: '导航组件',
  description: '将元素固钉在视口顶部或底部：支持 offsetTop / offsetBottom、容器边界与 scroll-view 联动，适合导航条与底栏。',
  examples: [
    ['吸顶', '<see-affix :offset-top="0">\n  <view>固钉内容</view>\n</see-affix>'],
    ['吸底', '<see-affix :offset-bottom="0">\n  <view>底部固钉</view>\n</see-affix>']
  ],
  related: ['SeeSticky', 'SeeBackTop', 'SeeNavbar', 'SeeFixedNav']
})
