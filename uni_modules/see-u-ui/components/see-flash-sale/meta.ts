import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeFlashSale',
  tag: 'see-flash-sale',
  title: '秒杀',
  titleEn: 'FlashSale',
  category: '业务组件',
  description:
    '秒杀商品卡片：展示商品图片、标题、秒杀价、原价、已抢进度、时间提示与抢购按钮，支持即将开始/进行中/已抢光/已结束状态，常用于秒杀会场与限时抢购列表。',
  docUrl: '/components/flash-sale/',
  related: ['SeeProductCard', 'SeePrice', 'SeeCountDown', 'SeeGoodsAction'],
  examples: [
    {
      title: '基础用法',
      code: '<see-flash-sale title="无线蓝牙耳机" :price="99" :origin-price="299" :sold="68" :total="100" time-text="距结束 01:23:45" @onBuy="onBuy" />'
    },
    {
      title: '已抢光',
      code: '<see-flash-sale title="保温杯" status="soldout" :price="19.9" :origin-price="59" :sold="100" :total="100" />'
    }
  ]
}

export default meta
