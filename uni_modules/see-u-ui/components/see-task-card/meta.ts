import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeTaskCard',
  tag: 'see-task-card',
  title: '任务卡片',
  titleEn: 'TaskCard',
  category: '业务组件',
  description:
    '任务卡片：展示任务标题、说明、奖励文案与完成进度，支持待完成/进行中/可领取/已领取状态与操作按钮，常用于积分任务、新手任务与成长任务列表。',
  docUrl: '/components/task-card/',
  related: ['SeeCheckIn', 'SeeMemberCard', 'SeeInviteCard', 'SeeLineProgress'],
  examples: [
    {
      title: '基础用法',
      code: '<see-task-card title="浏览 3 个商品" desc="每日 0 点刷新" reward-text="+20 积分" :current="1" :target="3" @onAction="onAction" />'
    },
    {
      title: '可领取',
      code: '<see-task-card title="完成首单" reward-text="+50 积分" :current="1" :target="1" status="claimable" @onAction="onAction" />'
    }
  ]
}

export default meta
