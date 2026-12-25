import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeInviteCard',
  tag: 'see-invite-card',
  title: '邀请卡片',
  titleEn: 'InviteCard',
  category: '业务组件',
  description:
    '邀请好友卡片：展示标题、说明、邀请码（可复制）、奖励说明、已邀请人数、累计奖励与目标进度，支持进行中/已完成/已结束状态与立即邀请按钮，常用于拉新活动、分销推广与会员邀请。',
  docUrl: '/components/invite-card/',
  related: ['SeeShareSheet', 'SeeMemberCard', 'SeeRedPacket', 'SeeCheckIn'],
  examples: [
    {
      title: '基础用法',
      code: '<see-invite-card invite-code="SEE2026" reward-text="每邀请 1 位好友得 20 积分" :invited="3" :reward="60" :target="5" @onCopy="onCopy" @onInvite="onInvite" />'
    },
    {
      title: '已完成',
      code: '<see-invite-card invite-code="SEE2026" :invited="5" :target="5" status="completed" />'
    }
  ]
}

export default meta
