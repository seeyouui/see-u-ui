import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-navbar', {
  title: '自定义导航栏',
  category: '导航组件',
  description: '自定义导航栏，支持标题、左右按钮、返回箭头、搜索模式、毛玻璃、安全区适配与 fixed 固定占位',
  examples: [
    ['基本使用', '<template>\n  <see-navbar title="页面标题" :left-arrow="true" @on-back="onBack" />\n</template>'],
    [
      '搜索模式',
      '<template>\n  <see-navbar :is-search="true" search-placeholder="搜索商品" @on-search="onSearch" @on-right-click="onRight" />\n</template>'
    ]
  ]
})
