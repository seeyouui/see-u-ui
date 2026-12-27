import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-text', {
  title: '文本',
  category: '基础组件',
  description: '多功能文本组件，通过 mode 处理普通文本/链接/电话/日期/时间距今/金额，并支持数字滚动与打字机效果',
  examples: [
    ['基本使用', '<see-text text="我的愿望是世界上没有加班" type="primary"></see-text>'],
    [
      '金额与数字滚动',
      '<see-text :text="1299.99" mode="price" :isCountUp="true"></see-text>\n<see-text text="13800138000" mode="phone" type="primary"></see-text>'
    ],
    ['列表金额按两位小数截断并分组，显示 1,234.56', '<see-text :text="1234.567" mode="price" />']
  ]
})
