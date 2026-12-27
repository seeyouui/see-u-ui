import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-tooltip', {
  title: '长按提示',
  category: '反馈组件',
  description:
    '轻量文字提示气泡，默认插槽为触发元素、content 属性为提示文字，支持 12 个方位、longpress/hover/click/manual 触发方式与 dark/light 两种效果',
  examples: [
    ['长按触发', '<see-tooltip content="这是一段提示文字" position="top">\n  <see-button title="长按触发" />\n</see-tooltip>'],
    [
      '点击显示，再次点击关闭',
      '<see-tooltip content="显示最近 30 天的数据" trigger="click" position="bottom-left">\n  <text>统计范围</text>\n</see-tooltip>'
    ],
    ['H5 悬停 + 浅色效果', '<see-tooltip content="帮助说明" trigger="hover" effect="light" position="right">\n  <text>?</text>\n</see-tooltip>']
  ]
})
