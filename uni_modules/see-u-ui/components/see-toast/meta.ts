import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-toast', {
  title: '消息提示',
  category: '反馈组件',
  description:
    '轻量的全局消息轻提示，支持 success/error/warning/info/loading 类型与 top/center/bottom 位置；主要通过命令式 API toast.success() / toast.loading() 等调用',
  examples: [
    [
      '命令式调用',
      "<script setup lang=\"ts\">\nimport { toast } from '@/uni_modules/see-u-ui'\nconst showMessage = () => toast.show({ message: '保存成功', type: 'success', position: 'top' })\n</script>\n\n<template>\n  <see-toast />\n  <see-button title=\"保存\" @click=\"showMessage\" />\n</template>"
    ],
    ['组件式调用', '<see-toast v-model:show="show" message="这是一条提示消息" type="success" position="center" />']
  ]
})
