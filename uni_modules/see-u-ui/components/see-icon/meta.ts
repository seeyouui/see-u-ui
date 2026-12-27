import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-icon', {
  title: '图标',
  category: '基础组件',
  description: '图标组件，支持 Unicode 字符、图片路径、自定义图标字体等',
  examples: [
    ['基本使用', '<see-icon name="checkmark" />'],
    ['Unicode 字符', '<see-icon name="✓" />'],
    ['图片图标', '<see-icon name="/static/icon.png" :size="32" />'],
    ['自定义颜色和大小', '<see-icon name="home" :size="24" color="#7232dd" />'],
    ['自定义图标字体', '<see-icon name="home" custom-prefix="my-icon" custom-font="MyIconFont" />']
  ]
})
