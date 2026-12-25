import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeStoreCard',
  tag: 'see-store-card',
  title: '门店卡片',
  titleEn: 'StoreCard',
  category: '业务组件',
  description:
    '门店卡片：展示门店图片、名称、营业状态、地址、距离、营业时间与标签，支持一键拨打电话与导航按钮，常用于门店列表、自提点选择与附近门店。',
  docUrl: '/components/store-card/',
  related: ['SeeAddressCard', 'SeePickupCode', 'SeeDelivery', 'SeeContactCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-store-card name="See 门店（人民广场店）" address="上海市黄浦区人民大道 1 号" distance="1.2km" hours="10:00-22:00" phone="021-12345678" @onNavigate="onNavigate" />'
    },
    {
      title: '休息中',
      code: '<see-store-card name="See 门店（静安店）" status="rest" address="上海市静安区南京西路 1 号" :tags="[\'可自提\']" />'
    }
  ]
}

export default meta
