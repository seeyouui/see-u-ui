import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-copy', {
  title: '复制',
  category: '反馈组件',
  description: '点击即复制文本到剪贴板的包裹容器，通过 text 指定内容，复制成功可自动弹 Toast 提示，支持成功/失败事件回调',
  examples: [
    ['基本使用', '<see-copy text="要复制的文字内容" @on-success="onSuccess">\n  <see-button>点击复制</see-button>\n</see-copy>'],
    ['自定义提示文字', '<see-copy text="13800138000" toast-message="手机号已复制">\n  <text>13800138000</text>\n</see-copy>'],
    [
      '同一页面使用复制组件和命令式方法',
      '<script setup lang="ts">\nimport { seeCopy as clipboard } from \'@/uni_modules/see-u-ui\'\nconst copyCode = () => clipboard.copy(\'A123\')\n</script>\n\n<template>\n  <see-copy text="A123"><text>A123</text></see-copy>\n  <see-button title="复制编号" @click="copyCode" />\n</template>'
    ]
  ]
})
