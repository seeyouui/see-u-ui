import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-descriptions', {
  title: '描述列表',
  category: '数据组件',
  description: '成组展示多个只读字段：支持多列、边框、水平/垂直排版与自定义插槽，适合详情页与订单信息。',
  examples: [
    ['基础用法', "<see-descriptions title=\"用户信息\" :items=\"[{ label: '姓名', value: '张三' }, { label: '手机', value: '138****0000' }]\" />"],
    ['边框双列', '<see-descriptions bordered :column="2" :items="items" />']
  ],
  related: ['SeeCell', 'SeeCellGroup', 'SeeStatistic', 'SeeList']
})
