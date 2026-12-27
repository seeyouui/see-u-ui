import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-popconfirm', {
  title: '气泡确认框',
  category: '反馈组件',
  description: '点击触发器后弹出附带确认/取消的气泡，适合删除、提交等高危轻量确认；基于 Popover，支持位置、警示图标与 beforeClose。',
  examples: [
    [
      '基础用法',
      '<see-popconfirm v-model:show="show" content="确定删除该项吗？" @on-confirm="onDelete">\n  <see-button title="删除" type="error" />\n</see-popconfirm>'
    ],
    [
      '危险确认',
      '<see-popconfirm v-model:show="show" title="危险操作" content="删除后不可恢复" confirm-type="danger" confirm-text="删除" @on-confirm="onDelete">\n  <see-button title="删除" type="error" size="small" />\n</see-popconfirm>'
    ]
  ],
  related: ['SeePopover', 'SeeModal', 'SeeActionSheet', 'SeeTooltip']
})
