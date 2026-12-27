import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-task-card', {
  title: '任务卡片',
  category: '业务组件',
  description:
    '任务卡片：展示任务标题、说明、奖励文案与完成进度，支持待完成/进行中/可领取/已领取状态与操作按钮，常用于积分任务、新手任务与成长任务列表。',
  examples: [
    ['基础用法', '<see-task-card title="浏览 3 个商品" desc="每日 0 点刷新" reward-text="+20 积分" :current="1" :target="3" @onAction="onAction" />'],
    ['可领取', '<see-task-card title="完成首单" reward-text="+50 积分" :current="1" :target="1" status="claimable" @onAction="onAction" />']
  ],
  related: ['SeeCheckIn', 'SeeMemberCard', 'SeeInviteCard', 'SeeLineProgress']
})
