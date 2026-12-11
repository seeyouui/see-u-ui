import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeRollingText',
  tag: 'see-rolling-text',
  title: '翻滚文本',
  titleEn: 'RollingText',
  category: '数据组件',
  description: '数字/字符翻滚动画组件，适合金额跳动、统计展示与抽奖结果等场景，支持方向、停止顺序与手动 start()。',
  docUrl: '/components/rolling-text/',
  examples: [
    {
      title: '基本使用',
      code: '<see-rolling-text :text="1234" :start-text="0" />'
    },
    {
      title: '向下翻滚',
      code: '<see-rolling-text text="8888" start-text="0000" direction="down" stop-order="rtl" />'
    }
  ]
}

export default meta
