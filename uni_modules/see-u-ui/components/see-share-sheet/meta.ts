import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeShareSheet',
  tag: 'see-share-sheet',
  title: '分享面板',
  titleEn: 'ShareSheet',
  category: '反馈组件',
  description: '底部弹出的分享面板，以宫格展示分享渠道。支持一维/多行选项、取消按钮；选项可开启 isNativeShare 走 H5 Web Share / App uni.share。',
  docUrl: '/components/share-sheet/',
  examples: [
    {
      title: '基本使用',
      code: ['<see-share-sheet v-model:show="show" title="立即分享给好友" :options="options" @on-select="onSelect" />'].join('\n')
    },
    {
      title: '原生分享',
      code: ['<see-share-sheet v-model:show="show" :share="sharePayload" :options="nativeOptions" @on-share-success="onOk" />'].join('\n')
    }
  ]
}

export default meta
