import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-wallet', {
  title: '钱包',
  category: '业务组件',
  description: '钱包卡片：展示余额、冻结金额与积分，支持隐藏/显示金额、充值与提现按钮及 primary/dark 两种主题，常用于个人中心与资产页。',
  examples: [
    ['基础用法', '<see-wallet :balance="12345.6" :frozen="200" :points="8600" @onRecharge="onRecharge" @onWithdraw="onWithdraw" />'],
    ['默认隐藏金额', '<see-wallet theme="dark" :balance="520" is-hidden />']
  ],
  related: ['SeeMemberCard', 'SeeGiftCard', 'SeePrice', 'SeeBankCard']
})
