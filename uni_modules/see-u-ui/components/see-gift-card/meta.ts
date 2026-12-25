import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeGiftCard',
  tag: 'see-gift-card',
  title: '礼品卡',
  titleEn: 'GiftCard',
  category: '业务组件',
  description:
    '礼品卡：展示礼品卡名称、卡号（可隐藏中间部分）、余额、面值、有效期与状态（可用/已用完/已过期），支持使用按钮与 red/blue/dark 三种主题，常用于礼品卡包与储值卡列表。',
  docUrl: '/components/gift-card/',
  related: ['SeeMemberCard', 'SeeCoupon', 'SeeBankCard', 'SeePrice'],
  examples: [
    {
      title: '基础用法',
      code: '<see-gift-card title="See 礼品卡" card-no="6228000012345678" :balance="200" :face-value="500" expire-text="有效期至 2027-12-31" @onUse="onUse" />'
    },
    {
      title: '已过期',
      code: '<see-gift-card theme="dark" card-no="6228000087654321" :balance="0" status="expired" />'
    }
  ]
}

export default meta
