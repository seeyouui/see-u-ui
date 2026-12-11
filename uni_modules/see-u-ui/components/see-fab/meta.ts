import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeeFab AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeeFab',
  tag: 'see-fab',
  title: '悬浮按钮',
  titleEn: 'Fab',
  category: '导航组件',
  description: '页面级悬浮操作按钮（Floating Action Button）。支持贴边位置、主题色、尺寸/形状、图标与文字、自定义插槽，适合新建、反馈等快捷入口。',
  docUrl: '/components/fab/',
  examples: [
    {
      title: '基本使用',
      code: ['<see-fab icon="+" @on-click="onAdd" />'].join('\n')
    },
    {
      title: '带文字',
      code: ['<see-fab icon="✎" text="反馈" type="success" />'].join('\n')
    },
    {
      title: '左下角',
      code: ['<see-fab position="left-bottom" icon="☎" type="info" />'].join('\n')
    }
  ]
}

export default meta
