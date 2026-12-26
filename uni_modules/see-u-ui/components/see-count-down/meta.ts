import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeeCountDown AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeeCountDown',
  tag: 'see-count-down',
  title: '倒计时',
  titleEn: 'CountDown',
  category: '数据组件',
  description: '倒计时组件，用于验证码、活动、支付剩余时间与订单超时场景，支持自定义格式、毫秒级、服务端时间校准与作用域插槽',
  docUrl: '/components/count-down/',
  examples: [
    {
      title: '基本使用',
      code: '<see-count-down :time="60000" @on-finish="onFinish" />'
    },
    {
      title: '自定义格式与天数',
      code: '<see-count-down :time="90061000" :showDays="true" format="DD 天 HH:mm:ss" @on-change="onChange" />'
    },
    {
      title: '通过作用域插槽读取剩余毫秒数和格式化文本',
      code: '<see-count-down :time="60000">\n  <template #default="{ total, formatted }">\n    <text>{{ total > 0 ? formatted : \'已结束\' }}</text>\n  </template>\n</see-count-down>'
    }
  ]
}

export default meta
