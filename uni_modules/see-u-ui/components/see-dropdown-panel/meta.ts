import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-dropdown-panel', {
  docs: 'dropdown',
  title: '下拉菜单',
  category: '导航组件',
  description: '下拉菜单面板，作为 see-dropdown 的 #panels 子组件，通过 name 与菜单项关联,对应项激活时展示插槽内容',
  examples: [
    [
      '基本使用',
      '<template>\n  <see-dropdown>\n    <template #menu>\n      <see-dropdown-item name="sort" title="排序" />\n    </template>\n    <template #panels>\n      <see-dropdown-panel name="sort">\n        <view>排序面板内容</view>\n      </see-dropdown-panel>\n    </template>\n  </see-dropdown>\n</template>'
    ]
  ]
})
