import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-cell-group', {
  title: '单元格分组',
  category: '布局组件',
  description: '单元格分组容器：标题、圆角卡片（inset）、外边框；自动去掉末行 Cell 底边框，适合设置页与表单列表。',
  examples: [
    [
      '基本使用',
      '<see-cell-group title="设置"><see-cell title="昵称" value="Mike" is-link /><see-cell title="手机号" value="138****0000" /></see-cell-group>'
    ],
    ['圆角卡片', '<see-cell-group title="账号" is-inset><see-cell title="安全中心" is-link /></see-cell-group>']
  ],
  related: ['SeeCell', 'SeeCard', 'SeeDivider']
})
