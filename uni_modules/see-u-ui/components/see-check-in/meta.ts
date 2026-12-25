import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeCheckIn',
  tag: 'see-check-in',
  title: '签到',
  titleEn: 'CheckIn',
  category: '业务组件',
  description: '每日签到卡片：展示连续签到天数、每日签到状态与奖励，支持签到按钮、今日已签到状态、日期点击与底部提示，常用于会员中心与积分任务。',
  docUrl: '/components/check-in/',
  related: ['SeeMemberCard', 'SeeCalendar', 'SeeSteps', 'SeeGiftCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-check-in :streak="2" :days="days" tip="连续签到 7 天可领取额外奖励" @onCheckIn="onCheckIn" />'
    },
    {
      title: '今日已签到',
      code: '<see-check-in :streak="3" :days="days" is-checked-today />'
    }
  ]
}

export default meta
