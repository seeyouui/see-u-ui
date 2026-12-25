import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeGroupBuy',
  tag: 'see-group-buy',
  title: '拼团',
  titleEn: 'GroupBuy',
  category: '业务组件',
  description:
    '拼团商品卡片：展示商品图片、标题、拼团价、原价、成团人数、成员头像、还差人数、时间提示与参团按钮，支持进行中/已成团/已失败/已结束状态，常用于拼团活动与社交电商列表。',
  docUrl: '/components/group-buy/',
  related: ['SeeProductCard', 'SeeFlashSale', 'SeeAvatar', 'SeePrice'],
  examples: [
    {
      title: '基础用法',
      code: '<see-group-buy title="坚果礼盒" :price="59" :origin-price="99" :group-size="3" :joined="2" time-text="剩余 02:10:00" @onJoin="onJoin" />'
    },
    {
      title: '已成团',
      code: '<see-group-buy title="保温杯" status="success" :price="19.9" :group-size="2" :joined="2" />'
    }
  ]
}

export default meta
