import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-tabbar', {
  title: '底部导航栏',
  category: '导航组件',
  description: '底部导航栏,通过 tabs 数组配置标签,支持徽标/红点、中央凸起按钮、毛玻璃、路由模式与底部安全区适配',
  examples: [
    ['基本使用', '<template>\n  <see-tabbar v-model="activeTab" :tabs="tabs" @on-change="onChange" />\n</template>'],
    [
      '带中央按钮',
      '<template>\n  <see-tabbar\n    v-model="activeTab"\n    :tabs="tabs"\n    :is-frosted="true"\n    @on-change="onChange"\n    @on-center-click="onCenterClick"\n  />\n</template>'
    ]
  ]
})
