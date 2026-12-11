import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeSignature',
  tag: 'see-signature',
  title: '签名板',
  titleEn: 'Signature',
  category: '表单组件',
  description: '手写签名板。支持笔触颜色/宽度、清空与导出图片，适用于合同签署、确认回执等场景。',
  docUrl: '/components/signature/',
  examples: [
    {
      title: '基本使用',
      code: [
        '<see-signature ref="signRef" placeholder="请在此签名" @on-change="onChange" />',
        '<see-button title="清空" @click="signRef?.clear()" />'
      ].join('\n')
    }
  ]
}

export default meta
