import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-subsection', {
  title: '分段器',
  category: '导航组件',
  description: '分段选择器,在若干互斥选项间单选切换,支持 default/button/pill 三种样式、多种尺寸与自定义选中色',
  examples: [
    ['基本使用', '<template>\n  <see-subsection v-model="active" :options="options" @on-change="onChange" />\n</template>'],
    ['pill 样式', '<template>\n  <see-subsection v-model="active" :options="options" type="pill" size="large" @on-change="onChange" />\n</template>']
  ]
})
