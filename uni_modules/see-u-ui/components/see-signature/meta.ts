import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-signature', {
  title: '签名板',
  category: '表单组件',
  description: '手写签名板。支持笔触颜色/宽度、清空与导出图片，适用于合同签署、确认回执等场景。',
  examples: [
    [
      '基本使用',
      '<see-signature ref="signRef" placeholder="请在此签名" @on-change="onChange" />\n<see-button title="清空" @click="signRef?.clear()" />'
    ]
  ]
})
