import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-contact-edit', {
  title: '联系人编辑',
  category: '业务组件',
  description: '联系人编辑表单,编辑姓名/电话与默认联系人,支持保存删除与校验,对齐 ContactList / ContactCard',
  examples: [['基本使用', '<see-contact-edit v-model="contact" is-show-delete @on-save="onSave" @on-delete="onDelete" />']]
})
