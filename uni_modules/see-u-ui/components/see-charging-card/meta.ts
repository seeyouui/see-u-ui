import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeChargingCard',
  tag: 'see-charging-card',
  title: '充电卡片',
  titleEn: 'ChargingCard',
  category: '业务组件',
  description:
    '充电卡片：展示充电站名称、充电枪编号（可复制）、接口类型（直流/交流）、功率（kW）、电池 SOC 百分比与进度条、已充电量（kWh）、已充时长与费用，支持空闲/充电中/已完成/故障/已预约状态；空闲显示预约与开始充电按钮，充电中显示停止充电按钮，已完成显示查看详情与支付按钮，故障显示查看详情与报修按钮，已预约显示取消预约与开始充电按钮，常用于新能源汽车充电、充电站运营与充电订单列表。',
  docUrl: '/components/charging-card/',
  related: ['SeeDeviceCard', 'SeeVehicleCard', 'SeeBillCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-charging-card station-name="科技园超级充电站" charger-code="GUN-A03" connector-type="直流快充" :power="120" :soc="62" :energy="18.6" duration="00:25:40" :amount="27.9" status="charging" @onStop="onStop" />'
    },
    {
      title: '已完成充电',
      code: '<see-charging-card station-name="市民中心充电站" charger-code="GUN-B12" connector-type="交流慢充" :power="7" :soc="100" :energy="32.4" duration="04:12:08" amount="35.64" status="completed" @onPay="onPay" @onDetail="onDetail" />'
    }
  ]
}

export default meta
