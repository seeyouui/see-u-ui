import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-backtop', {
  name: 'SeeBackTop',
  title: '返回顶部',
  category: '导航组件',
  description: '返回顶部按钮，页面滚动超过阈值时浮现，点击平滑滚动回顶部，支持自定义位置、层级与图标插槽',
  examples: [
    ['基本使用', '<template>\n  <see-backtop />\n</template>'],
    ['自定义阈值与位置', '<template>\n  <see-backtop :visibility-height="300" :right="30" :bottom="100" @on-click="handleClick" />\n</template>']
  ]
})
