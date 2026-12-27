import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-contact-list', {
  title: '联系人列表',
  category: '业务组件',
  description: '联系人列表。支持选中、默认标签、编辑与底部新建，适用于订单联系人选择与通讯录管理。',
  examples: [['基本使用', '<see-contact-list v-model="chosenId" :list="list" @on-add="onAdd" @on-edit="onEdit" @on-select="onSelect" />']]
})
