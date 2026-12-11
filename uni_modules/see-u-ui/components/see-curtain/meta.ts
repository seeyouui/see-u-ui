import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeeCurtain AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeeCurtain',
  tag: 'see-curtain',
  title: '幕帘',
  titleEn: 'Curtain',
  category: '反馈组件',
  description: '活动/公告幕帘弹窗：居中展示图片或自定义内容，可配置关闭按钮位置、点击跳转与遮罩关闭，适合开屏活动与运营公告。',
  docUrl: '/components/curtain/',
  examples: [
    {
      title: '基本使用',
      code: '<see-curtain v-model:show="show" src="https://www.seeuui.cn/logo.png" />'
    },
    {
      title: '关闭按钮在右上角',
      code: '<see-curtain v-model:show="show" src="https://www.seeuui.cn/logo.png" close-position="top-right" />'
    },
    {
      title: '点击图片跳转',
      code: '<see-curtain v-model:show="show" src="https://www.seeuui.cn/logo.png" to="https://www.seeuui.cn" @on-click="onClick" />'
    }
  ]
}

export default meta
