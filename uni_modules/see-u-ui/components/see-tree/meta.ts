import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-tree', {
  title: '树形组件',
  category: '导航组件',
  description: '展示层级数据，支持单选、复选框、搜索过滤与虚拟滚动。勾选只切换目标节点，展开全部可通过组件实例调用 expandAll()',
  examples: [
    ['基本使用', '<template>\n  <see-tree :data="data" @on-node-click="onNodeClick" />\n</template>'],
    [
      '复选框与搜索',
      '<template>\n  <see-tree\n    v-model="checkedKeys"\n    :data="data"\n    :is-checkable="true"\n    select-mode="multiple"\n    :is-filterable="true"\n    @on-check-change="onCheckChange"\n  />\n</template>'
    ],
    [
      '大树搜索。匹配已加载节点并显示祖先路径，虚拟滚动只渲染可视区域',
      '<see-tree :data="data" key-field="id" label-field="label" is-filterable is-virtual :virtual-height="400" :node-height="40" />'
    ],
    [
      '虚拟树勾选。使用全树唯一的稳定键，checkedKeys 存放已勾选节点的键，getCheckedNodes() 按树中顺序返回节点',
      '<see-tree v-model="checkedKeys" :data="nodes" key-field="id" is-checkable is-virtual :virtual-height="400" :node-height="44" @on-check-change="onCheckChange" />'
    ]
  ]
})
