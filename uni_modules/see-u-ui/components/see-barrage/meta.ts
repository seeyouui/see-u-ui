import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeBarrage',
  tag: 'see-barrage',
  title: '弹幕',
  titleEn: 'Barrage',
  category: '数据组件',
  description: '轻量弹幕组件，支持多通道、自定义颜色/速度，可通过 list 或 add() 动态投放。',
  docUrl: '/components/barrage/',
  examples: [
    {
      title: '基本使用',
      code: "<see-barrage :list=\"[{ text: '你好 SeeYouUI' }, { text: '弹幕来了', color: '#3c9cff' }]\" />"
    },
    {
      title: '动态添加',
      code: "barrageRef.value?.add({ text: '新弹幕', speed: 1.2 })"
    }
  ]
}

export default meta
