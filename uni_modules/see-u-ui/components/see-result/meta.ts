import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeResult',
  tag: 'see-result',
  title: '结果页',
  titleEn: 'Result',
  category: '反馈组件',
  description:
    '操作结果反馈页：success / error / info / warning / waiting 状态图标与文案，支持主/次操作按钮与自定义插槽，适合支付、提交、审核结果等场景。',
  docUrl: '/components/result/',
  examples: [
    {
      title: '成功',
      code: '<see-result status="success" title="支付成功" description="订单已提交" primary-text="查看订单" @on-primary="goOrder" />'
    },
    {
      title: '失败',
      code: '<see-result status="error" title="提交失败" description="请稍后重试" primary-text="重新提交" secondary-text="返回" />'
    }
  ]
}

export default meta
