import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeLogistics',
  tag: 'see-logistics',
  title: '物流信息',
  titleEn: 'Logistics',
  category: '业务组件',
  description: '订单物流状态卡片：展示物流状态、最新轨迹与时间、承运商与运单号，支持复制运单号与点击查看详情。',
  docUrl: '/components/logistics/',
  related: ['SeeTimeline', 'SeeSteps', 'SeeOrderCard', 'SeeCopy'],
  examples: [
    {
      title: '运输中',
      code: '<see-logistics status="transit" latest-text="包裹已到达上海转运中心" latest-time="12-18 10:20" company="顺丰速运" tracking-no="SF1234567890" />'
    },
    {
      title: '已签收',
      code: '<see-logistics status="signed" latest-text="已签收，感谢使用" @onClick="onDetail" />'
    }
  ]
}

export default meta
