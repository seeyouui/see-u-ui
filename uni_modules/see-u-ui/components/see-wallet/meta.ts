import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeWallet',
  tag: 'see-wallet',
  title: '钱包',
  titleEn: 'Wallet',
  category: '业务组件',
  description: '钱包卡片：展示余额、冻结金额与积分，支持隐藏/显示金额、充值与提现按钮及 primary/dark 两种主题，常用于个人中心与资产页。',
  docUrl: '/components/wallet/',
  related: ['SeeMemberCard', 'SeeGiftCard', 'SeePrice', 'SeeBankCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-wallet :balance="12345.6" :frozen="200" :points="8600" @onRecharge="onRecharge" @onWithdraw="onWithdraw" />'
    },
    {
      title: '默认隐藏金额',
      code: '<see-wallet theme="dark" :balance="520" is-hidden />'
    }
  ]
}

export default meta
