import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-vehicle-card', {
  title: '车辆卡片',
  category: '业务组件',
  description:
    '车辆卡片：展示车辆品牌/型号、车牌号（可复制）、驾驶员/车主、行驶里程、油量/电量、年检与保险到期日，支持可预约/使用中/已预约/维修中/离线状态；可预约时显示预约用车按钮，使用中显示上报异常与还车按钮，已预约显示取消预约按钮，维修中/离线显示查看详情按钮，常用于企业车队管理、公务用车预约与车辆调度。',
  examples: [
    [
      '基础用法',
      '<see-vehicle-card name="丰田 凯美瑞 2.5G" plate-no="沪A·D12345" driver="张三" :mileage="32580" :energy-level="68" inspection-expiry="2027-03-18" insurance-expiry="2027-01-05" status="available" @onReserve="onReserve" />'
    ],
    [
      '使用中（上报 / 还车）',
      '<see-vehicle-card name="比亚迪 汉 EV" plate-no="沪A·E67890" driver="李四" :mileage="18200" :energy-level="42" energy-type="battery" status="inUse" @onReport="onReport" @onReturn="onReturn" />'
    ]
  ],
  related: ['SeeAssetCard', 'SeeTripCard', 'SeeWorkOrderCard']
})
