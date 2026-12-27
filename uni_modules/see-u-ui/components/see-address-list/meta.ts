import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-address-list', {
  title: '地址列表',
  category: '业务组件',
  description: '收货地址列表。支持选中、默认标签、不可配送分组、编辑与底部新增按钮，适用于订单确认与地址管理页。',
  examples: [
    ['基本使用', '<see-address-list v-model="chosenId" :list="list" @on-add="onAdd" @on-edit="onEdit" @on-select="onSelect" />'],
    ['不可配送地址', '<see-address-list v-model="chosenId" :list="list" :disabled-list="disabledList" disabled-text="以下地址超出配送范围" />']
  ]
})
