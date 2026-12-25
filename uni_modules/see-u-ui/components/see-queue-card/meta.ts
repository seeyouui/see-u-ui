import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeQueueCard',
  tag: 'see-queue-card',
  title: '排队卡片',
  titleEn: 'QueueCard',
  category: '业务组件',
  description:
    '排队取号卡片：展示门店、我的号码、桌型、前方等待数、预计等待分钟、当前叫号与提示，支持排队中/已叫号/已过号/已完成状态，以及取消排队与刷新按钮，常用于餐厅取号、医院叫号与政务大厅排队。',
  docUrl: '/components/queue-card/',
  related: ['SeeStoreCard', 'SeePickupCode', 'SeeBookingCard', 'SeeTicketCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-queue-card store-name="海底捞 静安店" queue-no="A128" type-text="小桌 1-2 人" current-no="A120" :ahead="8" :wait-minutes="25" @onCancel="onCancel" @onRefresh="onRefresh" />'
    },
    {
      title: '已叫号',
      code: '<see-queue-card store-name="市民服务中心" queue-no="B036" status="called" tip-text="请前往 3 号窗口" />'
    }
  ]
}

export default meta
