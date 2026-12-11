import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAddressList',
  tag: 'see-address-list',
  title: '地址列表',
  titleEn: 'AddressList',
  category: '业务组件',
  description: '收货地址列表。支持选中、默认标签、不可配送分组、编辑与底部新增按钮，适用于订单确认与地址管理页。',
  docUrl: '/components/address-list/',
  examples: [
    {
      title: '基本使用',
      code: ['<see-address-list v-model="chosenId" :list="list" @on-add="onAdd" @on-edit="onEdit" @on-select="onSelect" />'].join('\n')
    },
    {
      title: '不可配送地址',
      code: ['<see-address-list v-model="chosenId" :list="list" :disabled-list="disabledList" disabled-text="以下地址超出配送范围" />'].join('\n')
    }
  ]
}

export default meta
