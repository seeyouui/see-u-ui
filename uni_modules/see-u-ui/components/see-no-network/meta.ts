import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-no-network', {
  title: '无网络提示',
  category: '布局组件',
  description: '无网络提示组件，可自动监听设备网络状态并在断网时显示提示，支持手动重试、全屏及自定义文案。',
  examples: [
    ['自动监听', '<see-no-network @on-retry="handleRetry" @on-network-change="handleChange" />'],
    ['手动控制', '<see-no-network v-model:show="show" :auto-check="false" text="网络连接已断开" retry-text="重新加载" />']
  ]
})
