import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-index-list', {
  title: '索引列表',
  category: '导航组件',
  description: '按 indexKey 指定的已有字段分组，支持吸顶标题、侧边导航、名称搜索和虚拟滚动。拼音首字母需在数据中提供',
  examples: [
    ['基本使用', '<template>\n  <see-index-list :data="data" @on-select="onSelect" />\n</template>'],
    [
      '按预先计算的首字母分组并搜索名称',
      '<template>\n  <see-index-list\n    :data="data"\n    :is-show-search="true"\n    index-key="firstLetter"\n    :is-sticky-header="true"\n    @on-select="onSelect"\n    @on-index-change="onIndexChange"\n  />\n</template>'
    ],
    [
      '虚拟长列表。每条记录提供 name 和分组字段 index，点击返回原始记录',
      '<see-index-list :data="contacts" is-virtual :height="400" is-sticky-header @on-select="onSelect" />'
    ]
  ]
})
