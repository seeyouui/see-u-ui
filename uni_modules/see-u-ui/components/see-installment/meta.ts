import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeInstallment',
  tag: 'see-installment',
  title: '分期付款',
  titleEn: 'Installment',
  category: '业务组件',
  description:
    '分期付款选择：展示分期金额与多个分期方案，自动计算每期应还金额与手续费，支持免息标记、选中状态（v-model）与确认按钮，常用于收银台、商品详情与账单分期。',
  docUrl: '/components/installment/',
  related: ['SeePayMethod', 'SeePrice', 'SeeSubmitBar', 'SeePayButton'],
  examples: [
    {
      title: '基础用法',
      code: '<see-installment v-model="periods" :amount="1200" :plans="[{ periods: 3 }, { periods: 6, feeRate: 0.045 }, { periods: 12, feeRate: 0.075 }]" @onConfirm="onConfirm" />'
    },
    {
      title: '统一手续费率',
      code: '<see-installment :amount="999" :fee-rate="0.02" :decimals="2" />'
    }
  ]
}

export default meta
