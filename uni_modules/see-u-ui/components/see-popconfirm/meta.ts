import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeePopconfirm AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeePopconfirm',
  tag: 'see-popconfirm',
  title: '气泡确认框',
  titleEn: 'Popconfirm',
  category: '反馈组件',
  description: '点击触发器后弹出附带确认/取消的气泡，适合删除、提交等高危轻量确认；基于 Popover，支持位置、警示图标与 beforeClose。',
  docUrl: '/components/popconfirm/',
  related: ['SeePopover', 'SeeModal', 'SeeActionSheet', 'SeeTooltip'],
  examples: [
    {
      title: '基础用法',
      code: '<see-popconfirm v-model:show="show" content="确定删除该项吗？" @on-confirm="onDelete">\n  <see-button title="删除" type="error" />\n</see-popconfirm>'
    },
    {
      title: '危险确认',
      code: '<see-popconfirm v-model:show="show" title="危险操作" content="删除后不可恢复" confirm-type="danger" confirm-text="删除" @on-confirm="onDelete">\n  <see-button title="删除" type="error" size="small" />\n</see-popconfirm>'
    }
  ]
}

export default meta
