import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeStatistic',
  tag: 'see-statistic',
  title: '统计数值',
  titleEn: 'Statistic',
  category: '数据组件',
  description: '展示指标数值：标题、前缀/后缀、千分位与精度、可选滚动动画与涨跌趋势，适合仪表盘、数据卡片与运营概览。',
  docUrl: '/components/statistic/',
  related: ['SeeCountTo', 'SeePrice', 'SeeRollingText'],
  examples: [
    {
      title: '基本使用',
      code: '<see-statistic title="活跃用户" :value="112893" />'
    },
    {
      title: '前缀后缀与精度',
      code: '<see-statistic title="成交额" :value="268500.56" prefix="¥" :precision="2" suffix="元" />'
    },
    {
      title: '动画 + 趋势',
      code: '<see-statistic title="访客" :value="8846" is-animate trend="up" trend-text="12.5%" description="较昨日" />'
    }
  ]
}

export default meta
