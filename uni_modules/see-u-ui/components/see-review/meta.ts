import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeReview',
  tag: 'see-review',
  title: '商品评价',
  titleEn: 'Review',
  category: '业务组件',
  description: '商品评价卡片：头像、昵称（支持匿名）、星级、时间、已购规格、评价内容、图片列表、商家回复与点赞。',
  docUrl: '/components/review/',
  related: ['SeeRate', 'SeeOrderCard', 'SeeProductCard', 'SeeAvatar'],
  examples: [
    {
      title: '基础用法',
      code: '<see-review nickname="小明" :rate="4" time="2026-12-18" spec="白色 / 标准版" content="音质不错，佩戴舒适。" :like-count="12" />'
    },
    {
      title: '带图片与商家回复',
      code: '<see-review nickname="小红" :rate="5" content="物流很快" :images="images" reply="感谢您的支持！" is-liked />'
    }
  ]
}

export default meta
