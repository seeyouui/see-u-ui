import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeDescriptions',
  tag: 'see-descriptions',
  title: '描述列表',
  titleEn: 'Descriptions',
  category: '数据组件',
  description: '成组展示多个只读字段：支持多列、边框、水平/垂直排版与自定义插槽，适合详情页与订单信息。',
  docUrl: '/components/descriptions/',
  related: ['SeeCell', 'SeeCellGroup', 'SeeStatistic', 'SeeList'],
  examples: [
    {
      title: '基础用法',
      code: "<see-descriptions title=\"用户信息\" :items=\"[{ label: '姓名', value: '张三' }, { label: '手机', value: '138****0000' }]\" />"
    },
    {
      title: '边框双列',
      code: '<see-descriptions bordered :column="2" :items="items" />'
    }
  ]
}

export default meta
