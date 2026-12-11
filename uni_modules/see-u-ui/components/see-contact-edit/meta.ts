import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeContactEdit',
  tag: 'see-contact-edit',
  title: '联系人编辑',
  titleEn: 'ContactEdit',
  category: '业务组件',
  description: '联系人编辑表单,编辑姓名/电话与默认联系人,支持保存删除与校验,对齐 ContactList / ContactCard',
  docUrl: '/components/contact-edit/',
  examples: [
    {
      title: '基本使用',
      code: '<see-contact-edit v-model="contact" is-show-delete @on-save="onSave" @on-delete="onDelete" />'
    }
  ]
}

export default meta
