import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeMemberCard',
  tag: 'see-member-card',
  title: '会员卡',
  titleEn: 'MemberCard',
  category: '业务组件',
  description:
    '会员卡：展示会员等级、昵称或卡号、积分、成长值升级进度与有效期，支持操作按钮与 gold/dark/primary 三种主题，常用于会员中心与个人中心。',
  docUrl: '/components/member-card/',
  related: ['SeeBankCard', 'SeeOrderCard', 'SeeStatistic', 'SeeLineProgress'],
  examples: [
    {
      title: '基础用法',
      code: '<see-member-card level="黄金会员" name="See 用户" :points="2680" :growth="680" :next-growth="1000" expire-text="有效期至 2027-12-31" @onAction="onBenefits" />'
    },
    {
      title: '深色主题',
      code: '<see-member-card theme="dark" level="黑金会员" name="VIP 0001" :points="12000" :is-action="false" />'
    }
  ]
}

export default meta
