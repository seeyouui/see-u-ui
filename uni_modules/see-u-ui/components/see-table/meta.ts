import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-table', {
  title: '表格',
  category: '数据组件',
  description: '功能完整的表格组件，支持列配置、边框斑马纹、固定表头/列、排序、多选、行展开、树形数据、分页与虚拟滚动',
  examples: [
    ['基本使用', '<see-table :columns="columns" :data="data" row-key="id" :border="true" :stripe="true" />'],
    [
      '可选择与排序',
      '<see-table\n  :columns="columns"\n  :data="data"\n  row-key="id"\n  :selectable="true"\n  :sortable="true"\n  @on-selection-change="onSelectionChange"\n  @on-sort-change="onSortChange"\n  @on-row-click="onRowClick"\n/>'
    ],
    [
      '虚拟滚动与全选。使用稳定且唯一的行键，事件返回跨页选中键和当前页选中行',
      '<see-table :columns="columns" :data="rows" row-key="id" selectable virtual :height="400" :row-height="40" @on-selection-change="onSelectionChange" />'
    ],
    [
      '受控选择。父组件在 onSelectionChange 中回写键，传入空数组可清空选择。优先用普通 id 字段，使用 getter 时也要保证行键稳定',
      '<see-table :columns="columns" :data="rows" row-key="id" selectable virtual :height="400" :selected-keys="selectedKeys" @on-selection-change="keys => selectedKeys = keys" />'
    ]
  ]
})
