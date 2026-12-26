import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAvatar',
  tag: 'see-avatar',
  title: '头像',
  titleEn: 'Avatar',
  category: '基础组件',
  description: '用户头像：支持图片、文字首字母与图标占位，可配置尺寸与圆形/方形形状，适合列表与个人中心。',
  docUrl: '/components/avatar/',
  examples: [
    {
      title: '基本使用',
      code: '<see-avatar src="https://www.seeuui.cn/logo.png" />'
    },
    {
      title: '文字头像',
      code: '<see-avatar text="See" size="large" />'
    },
    {
      title: '图标占位',
      code: '<see-avatar icon="★" />'
    },
    {
      title: '方形',
      code: '<see-avatar src="https://www.seeuui.cn/logo.png" shape="square" />'
    }
  ]
}

export default meta
