import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeContactList',
  tag: 'see-contact-list',
  title: '联系人列表',
  titleEn: 'ContactList',
  category: '业务组件',
  description: '联系人列表。支持选中、默认标签、编辑与底部新建，适用于订单联系人选择与通讯录管理。',
  docUrl: '/components/contact-list/',
  examples: [
    {
      title: '基本使用',
      code: ['<see-contact-list v-model="chosenId" :list="list" @on-add="onAdd" @on-edit="onEdit" @on-select="onSelect" />'].join('\n')
    }
  ]
}

export default meta
