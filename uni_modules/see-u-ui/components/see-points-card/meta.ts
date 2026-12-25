import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeePointsCard',
  tag: 'see-points-card',
  title: '积分卡片',
  titleEn: 'PointsCard',
  category: '业务组件',
  description:
    '积分卡片：展示可用积分、会员等级、即将过期积分与到期提示，支持升级进度、正常/已冻结/已过期状态，以及积分明细与兑换按钮，常用于会员中心、积分商城与积分账户页。',
  docUrl: '/components/points-card/',
  related: ['SeeMemberCard', 'SeeTaskCard', 'SeeWallet', 'SeeStatistic'],
  examples: [
    {
      title: '基础用法',
      code: '<see-points-card :points="12800" level-text="黄金会员" :expiring-points="300" expire-text="2026-12-31 到期" :next-level-points="20000" @onRedeem="onRedeem" @onDetail="onDetail" />'
    },
    {
      title: '已冻结',
      code: '<see-points-card :points="5600" status="frozen" @onDetail="onDetail" />'
    }
  ]
}

export default meta
