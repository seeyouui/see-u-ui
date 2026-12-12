import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeFooter',
  tag: 'see-footer',
  title: '页脚',
  titleEn: 'Footer',
  category: '导航组件',
  description: '页面底部页脚：支持链接列表、版权文案、补充说明、固定底部与安全区，适合官网、个人中心与设置页。',
  docUrl: '/components/footer/',
  related: ['SeeLink', 'SeeDivider', 'SeeSafeArea', 'SeeNavbar'],
  examples: [
    {
      title: '基础用法',
      code: '<see-footer copyright="© 2026 SeeYouUI" :links="[{ text: \'文档\', url: \'https://www.seeuui.cn\' }]" />'
    }
  ]
}

export default meta
