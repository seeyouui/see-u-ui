import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-avatar', {
  title: '头像',
  category: '基础组件',
  description: '用户头像：支持图片、文字首字母与图标占位，可配置尺寸与圆形/方形形状，适合列表与个人中心。',
  examples: [
    ['基本使用', '<see-avatar src="https://www.seeuui.cn/logo.png" />'],
    ['文字头像', '<see-avatar text="See" size="large" />'],
    ['图标占位', '<see-avatar icon="★" />'],
    ['方形', '<see-avatar src="https://www.seeuui.cn/logo.png" shape="square" />']
  ]
})
