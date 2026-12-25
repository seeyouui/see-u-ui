import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeRedPacket',
  tag: 'see-red-packet',
  title: '红包',
  titleEn: 'RedPacket',
  category: '业务组件',
  description:
    '红包卡片：展示发送者、祝福语与领取金额，支持未拆/已领取/已过期/已抢完状态、开红包按钮及 red/gold 两种主题，常用于营销活动、节日红包与群红包。',
  docUrl: '/components/red-packet/',
  related: ['SeeCoupon', 'SeeGiftCard', 'SeeScratchCard', 'SeeWallet'],
  examples: [
    {
      title: '基础用法',
      code: '<see-red-packet sender="SeeYouUI" blessing="恭喜发财，大吉大利" expire-text="2026-12-31 前有效" @onOpen="onOpen" />'
    },
    {
      title: '已领取',
      code: '<see-red-packet status="opened" :amount="8.88" theme="gold" />'
    }
  ]
}

export default meta
