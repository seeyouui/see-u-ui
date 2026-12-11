import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeeAddressEdit AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeeAddressEdit',
  tag: 'see-address-edit',
  title: '地址编辑',
  titleEn: 'AddressEdit',
  category: '业务组件',
  description: '地址编辑表单,编辑收货人/电话/地区/详细地址/邮编与默认地址,支持保存删除与地区行点击回调,对齐 AddressList 数据结构',
  docUrl: '/components/address-edit/',
  examples: [
    {
      title: '基本使用',
      code: '<see-address-edit v-model="address" is-show-delete @on-save="onSave" @on-delete="onDelete" @on-click-area="openArea" />'
    }
  ]
}

export default meta
