import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-barrage', {
  title: '弹幕',
  category: '数据组件',
  description: '轻量弹幕组件，支持多通道、自定义颜色/速度，可通过 list 或 add() 动态投放。',
  examples: [
    ['基本使用', "<see-barrage :list=\"[{ text: '你好 SeeYouUI' }, { text: '弹幕来了', color: '#3c9cff' }]\" />"],
    ['动态添加', "barrageRef.value?.add({ text: '新弹幕', speed: 1.2 })"]
  ]
})
