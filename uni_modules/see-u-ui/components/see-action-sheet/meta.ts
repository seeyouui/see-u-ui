import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-action-sheet', {
  title: '操作菜单',
  category: '反馈组件',
  description: '从底部弹出的操作菜单，通过 actions 配置选项列表（支持图标、描述、禁用、加载态），v-model 控制显隐，可选带取消按钮',
  examples: [
    [
      '基本使用',
      '<see-action-sheet v-model:show="show" :actions="actions" @on-select="onSelect" />\n// actions: [{ name: \'选项一\' }, { name: \'选项二\', color: \'#ee0a24\' }]'
    ],
    ['带标题与描述', '<see-action-sheet v-model:show="show" title="标题" description="这是一段描述文字" :actions="actions" @on-cancel="onCancel" />'],
    ['展示禁用选项', '<see-action-sheet v-model:show="show" :actions="[{ name: \'查看详情\' }, { name: \'分享\', isDisabled: true }]" />']
  ]
})
