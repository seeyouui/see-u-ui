import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeDrawer',
  tag: 'see-drawer',
  title: '抽屉',
  titleEn: 'Drawer',
  category: '反馈组件',
  description: '侧边抽屉面板：从左侧或右侧滑出，支持标题栏/关闭按钮、页脚插槽、自定义宽度与 beforeClose，适合导航菜单、筛选与详情侧栏。',
  docUrl: '/components/drawer/',
  related: ['SeePopup', 'SeeOverlay', 'SeeActionSheet', 'SeeFloatingPanel', 'SeeSidebar'],
  examples: [
    {
      title: '基础用法',
      code: '<see-drawer v-model:show="show" title="菜单">\n  <view style="padding: 24rpx;">抽屉内容</view>\n</see-drawer>'
    },
    {
      title: '右侧打开',
      code: '<see-drawer v-model:show="show" placement="right" size="60%" title="详情">\n  <view style="padding: 24rpx;">右侧抽屉</view>\n</see-drawer>'
    }
  ]
}

export default meta
