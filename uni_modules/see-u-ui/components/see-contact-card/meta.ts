import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeContactCard',
  tag: 'see-contact-card',
  title: '联系人卡片',
  titleEn: 'ContactCard',
  category: '业务组件',
  description: '订单页联系人卡片。支持添加态与编辑态，展示姓名与电话，适用于确认订单与收货人信息入口。',
  docUrl: '/components/contact-card/',
  examples: [
    {
      title: '添加联系人',
      code: ['<see-contact-card type="add" @on-click="onAdd" />'].join('\n')
    },
    {
      title: '展示联系人',
      code: ['<see-contact-card type="edit" name="张三" tel="13000000000" @on-click="onEdit" />'].join('\n')
    }
  ]
}

export default meta
