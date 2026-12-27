import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-drawer', {
  title: '抽屉',
  category: '反馈组件',
  description: '侧边抽屉面板：从左侧或右侧滑出，支持标题栏/关闭按钮、页脚插槽、自定义宽度与 beforeClose，适合导航菜单、筛选与详情侧栏。',
  examples: [
    ['基础用法', '<see-drawer v-model:show="show" title="菜单">\n  <view style="padding: 24rpx;">抽屉内容</view>\n</see-drawer>'],
    [
      '右侧打开',
      '<see-drawer v-model:show="show" placement="right" size="60%" title="详情">\n  <view style="padding: 24rpx;">右侧抽屉</view>\n</see-drawer>'
    ]
  ],
  related: ['SeePopup', 'SeeOverlay', 'SeeActionSheet', 'SeeFloatingPanel', 'SeeSidebar']
})
