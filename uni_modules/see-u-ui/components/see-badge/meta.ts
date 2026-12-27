import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-badge', {
  title: 'badge',
  category: '基础组件',
  description: '徽标数组件，用于显示未读消息数量、状态提示等，支持圆点/数字两种形式、主题色、最大值溢出、绝对定位与显隐动画',
  examples: [
    ['数字徽标', '<see-badge :value="5" type="error"></see-badge>'],
    [
      '圆点与绝对定位',
      '<view style="position: relative;">\n  <see-icon />\n  <see-badge :isDot="true" type="success" :absolute="true" :offset="[0, 0]"></see-badge>\n</view>'
    ]
  ]
})
