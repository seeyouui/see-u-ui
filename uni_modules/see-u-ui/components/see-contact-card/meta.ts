import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-contact-card', {
  title: '联系人卡片',
  category: '业务组件',
  description: '订单页联系人卡片。支持添加态与编辑态，展示姓名与电话，适用于确认订单与收货人信息入口。',
  examples: [
    ['添加联系人', '<see-contact-card type="add" @on-click="onAdd" />'],
    ['展示联系人', '<see-contact-card type="edit" name="张三" tel="13000000000" @on-click="onEdit" />']
  ]
})
