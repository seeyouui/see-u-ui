import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-goods-action', {
  title: '商品导航',
  category: '业务组件',
  description:
    '用于商品详情页底部的操作栏。左侧放置图标按钮（客服/购物车等），右侧放置主操作按钮（加入购物车/立即购买），支持徽标、安全区与固定底部。',
  examples: [
    [
      '基本使用',
      '<see-goods-action>\n  <see-goods-action-icon icon="💬" text="客服" @on-click="onChat" />\n  <see-goods-action-icon icon="🛒" text="购物车" :badge="5" @on-click="onCart" />\n  <see-goods-action-button type="warning" text="加入购物车" @on-click="onAdd" />\n  <see-goods-action-button type="error" text="立即购买" @on-click="onBuy" />\n</see-goods-action>'
    ],
    [
      '图标红点',
      '<see-goods-action>\n  <see-goods-action-icon icon="⭐" text="收藏" is-dot @on-click="onFav" />\n  <see-goods-action-button text="立即购买" @on-click="onBuy" />\n</see-goods-action>'
    ],
    [
      'uni_modules 子组件的 easycom 配置，放在通用规则之前',
      '{\n  "^see-goods-action-icon$": "@/uni_modules/see-u-ui/components/see-goods-action/see-goods-action-icon.vue",\n  "^see-goods-action-button$": "@/uni_modules/see-u-ui/components/see-goods-action/see-goods-action-button.vue"\n}'
    ]
  ]
})
