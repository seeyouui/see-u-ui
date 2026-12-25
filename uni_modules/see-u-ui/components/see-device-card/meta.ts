import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeDeviceCard',
  tag: 'see-device-card',
  title: '设备卡片',
  titleEn: 'DeviceCard',
  category: '业务组件',
  description:
    '设备卡片：展示设备名称、设备 ID / SN（可复制）、房间/位置、型号与固件版本、电量与信号强度（进度条）、最近活跃时间，支持在线/离线/故障/升级中/待机状态；在线与待机显示开关与控制按钮，离线与故障显示重新连接与诊断按钮，升级中显示查看详情按钮，常用于智能家居、IoT 设备管理与设备运维列表。',
  docUrl: '/components/device-card/',
  related: ['SeeAssetCard', 'SeeVehicleCard', 'SeeWorkOrderCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-device-card name="客厅空调" device-id="AC-20261225001" location="客厅" model="KFR-35GW" firmware="v2.3.1" :battery="86" :signal="72" last-active="2026-12-25 20:30" status="online" @onToggle="onToggle" @onControl="onControl" />'
    },
    {
      title: '离线设备',
      code: '<see-device-card name="卧室门锁" device-id="LK-20261225002" location="卧室" :battery="12" signal="弱" last-active="2026-12-24 08:10" status="offline" @onReconnect="onReconnect" @onDiagnose="onDiagnose" />'
    }
  ]
}

export default meta
