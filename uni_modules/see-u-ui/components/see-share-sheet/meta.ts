import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-share-sheet', {
  title: '分享面板',
  category: '反馈组件',
  description: '底部弹出的分享面板，以宫格展示分享渠道。支持一维/多行选项、取消按钮；选项可开启 isNativeShare 走 H5 Web Share / App uni.share。',
  examples: [
    ['基本使用', '<see-share-sheet v-model:show="show" title="立即分享给好友" :options="options" @on-select="onSelect" />'],
    ['原生分享', '<see-share-sheet v-model:show="show" :share="sharePayload" :options="nativeOptions" @on-share-success="onOk" />']
  ]
})
