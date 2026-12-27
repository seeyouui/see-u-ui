import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-member-card', {
  title: '会员卡',
  category: '业务组件',
  description:
    '会员卡：展示会员等级、昵称或卡号、积分、成长值升级进度与有效期，支持操作按钮与 gold/dark/primary 三种主题，常用于会员中心与个人中心。',
  examples: [
    [
      '基础用法',
      '<see-member-card level="黄金会员" name="See 用户" :points="2680" :growth="680" :next-growth="1000" expire-text="有效期至 2027-12-31" @onAction="onBenefits" />'
    ],
    ['深色主题', '<see-member-card theme="dark" level="黑金会员" name="VIP 0001" :points="12000" :is-action="false" />']
  ],
  related: ['SeeBankCard', 'SeeOrderCard', 'SeeStatistic', 'SeeLineProgress']
})
