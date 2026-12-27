import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-footer', {
  title: '页脚',
  category: '导航组件',
  description: '页面底部页脚：支持链接列表、版权文案、补充说明、固定底部与安全区，适合官网、个人中心与设置页。',
  examples: [['基础用法', '<see-footer copyright="© 2026 SeeYouUI" :links="[{ text: \'文档\', url: \'https://www.seeuui.cn\' }]" />']],
  related: ['SeeLink', 'SeeDivider', 'SeeSafeArea', 'SeeNavbar']
})
