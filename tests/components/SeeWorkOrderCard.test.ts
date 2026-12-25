import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeWorkOrderCard from '../../uni_modules/see-u-ui/components/see-work-order-card/see-work-order-card.vue'

const base = {
  title: '打印机无法连接网络',
  orderNo: 'WO202612250001',
  priority: 'high' as const,
  category: 'IT 设备',
  reporter: '张三',
  assignee: '李四',
  createdTime: '2026-12-25 09:00',
  dueTime: '2026-12-26 18:00',
  description: '三楼打印机无法连接公司网络',
  status: 'open' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeWorkOrderCard', () => {
  it('renders title, order no, priority, category, reporter, assignee, times and description', () => {
    const wrapper = mount(SeeWorkOrderCard, { props: base })
    expect(wrapper.find('.see-work-order-card__title').text()).toBe('打印机无法连接网络')
    expect(wrapper.find('.see-work-order-card__no').text()).toBe('Order No. WO202612250001')
    expect(wrapper.find('.see-work-order-card__priority').text()).toBe('Priority：High')
    expect(wrapper.find('.see-work-order-card__priority').classes()).toContain('see-work-order-card__priority--high')
    expect(wrapper.find('.see-work-order-card__category').text()).toBe('Category：IT 设备')
    expect(wrapper.find('.see-work-order-card__reporter .see-work-order-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-work-order-card__assignee .see-work-order-card__meta-text').text()).toBe('李四')
    expect(wrapper.find('.see-work-order-card__created .see-work-order-card__meta-text').text()).toBe('2026-12-25 09:00')
    expect(wrapper.find('.see-work-order-card__due .see-work-order-card__meta-text').text()).toBe('2026-12-26 18:00')
    expect(wrapper.find('.see-work-order-card__description').text()).toBe('Description：三楼打印机无法连接公司网络')
    expect(wrapper.classes()).toContain('see-work-order-card--open')
    expect(wrapper.find('.see-work-order-card__status').text()).toBe('Open')
    expect(wrapper.findAll('.see-work-order-card__button-text').map((n) => n.text())).toEqual(['Accept', 'Start'])
    expect((wrapper.vm as any).status).toBe('open')
    expect((wrapper.vm as any).priority).toBe('high')
  })

  it('hides optional fields when empty and falls back invalid status and priority', () => {
    const wrapper = mount(SeeWorkOrderCard, { props: { title: '工单' } })
    expect(wrapper.find('.see-work-order-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-work-order-card__category').exists()).toBe(false)
    expect(wrapper.find('.see-work-order-card__reporter').exists()).toBe(false)
    expect(wrapper.find('.see-work-order-card__assignee').exists()).toBe(false)
    expect(wrapper.find('.see-work-order-card__created').exists()).toBe(false)
    expect(wrapper.find('.see-work-order-card__due').exists()).toBe(false)
    expect(wrapper.find('.see-work-order-card__description').exists()).toBe(false)
    expect(wrapper.find('.see-work-order-card__priority').text()).toBe('Priority：Medium')
    const invalid = mount(SeeWorkOrderCard, {
      props: { title: '工单', status: 'unknown' as any, priority: 'weird' as any }
    })
    expect(invalid.classes()).toContain('see-work-order-card--open')
    expect((invalid.vm as any).status).toBe('open')
    expect((invalid.vm as any).priority).toBe('medium')
    const priorities = ['low', 'medium', 'high', 'urgent'] as const
    const labels = ['Low', 'Medium', 'High', 'Urgent']
    for (const [i, priority] of priorities.entries()) {
      const w = mount(SeeWorkOrderCard, { props: { title: '工单', priority } })
      expect(w.find('.see-work-order-card__priority').text()).toBe('Priority：' + labels[i])
      expect(w.find('.see-work-order-card__priority').classes()).toContain('see-work-order-card__priority--' + priority)
    }
  })

  it('copies order no and emits onCopy on success only', async () => {
    const wrapper = mount(SeeWorkOrderCard, { props: base })
    await wrapper.find('.see-work-order-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('WO202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['WO202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeWorkOrderCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-work-order-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeWorkOrderCard, { props: { ...base, copyText: '复制编号' } })
    expect(custom.find('.see-work-order-card__copy-text').text()).toBe('复制编号')
  })

  it('open shows accept and start buttons; card tap emits onClick', async () => {
    const wrapper = mount(SeeWorkOrderCard, { props: base })
    const buttons = wrapper.findAll('.see-work-order-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onAccept')).toEqual([[]])
    expect(wrapper.emitted('onStart')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.accept()
    vm.start()
    vm.resolve()
    vm.complete()
    vm.reopen()
    expect(wrapper.emitted('onAccept')).toHaveLength(2)
    expect(wrapper.emitted('onStart')).toHaveLength(2)
    expect(wrapper.emitted('onResolve')).toBeUndefined()
    expect(wrapper.emitted('onComplete')).toBeUndefined()
    expect(wrapper.emitted('onReopen')).toBeUndefined()
    const custom = mount(SeeWorkOrderCard, { props: { ...base, acceptText: '领取', startText: '开始' } })
    expect(custom.findAll('.see-work-order-card__button-text').map((n) => n.text())).toEqual(['领取', '开始'])
  })

  it('processing shows resolve and complete buttons', async () => {
    const wrapper = mount(SeeWorkOrderCard, { props: { ...base, status: 'processing' } })
    expect(wrapper.classes()).toContain('see-work-order-card--processing')
    expect(wrapper.find('.see-work-order-card__status').text()).toBe('Processing')
    const buttons = wrapper.findAll('.see-work-order-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Resolve', 'Complete'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onResolve')).toEqual([[]])
    expect(wrapper.emitted('onComplete')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.resolve()
    vm.complete()
    vm.accept()
    vm.start()
    vm.reopen()
    expect(wrapper.emitted('onResolve')).toHaveLength(2)
    expect(wrapper.emitted('onComplete')).toHaveLength(2)
    expect(wrapper.emitted('onAccept')).toBeUndefined()
    expect(wrapper.emitted('onStart')).toBeUndefined()
    expect(wrapper.emitted('onReopen')).toBeUndefined()
    const custom = mount(SeeWorkOrderCard, {
      props: { ...base, status: 'processing', resolveText: '已解决', completeText: '关闭工单' }
    })
    expect(custom.findAll('.see-work-order-card__button-text').map((n) => n.text())).toEqual(['已解决', '关闭工单'])
  })

  it('resolved, closed and canceled show detail and reopen buttons with status', async () => {
    const statuses = ['resolved', 'closed', 'canceled'] as const
    const labels = ['Resolved', 'Closed', 'Canceled']
    for (const [i, status] of statuses.entries()) {
      const w = mount(SeeWorkOrderCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-work-order-card--' + status)
      expect(w.find('.see-work-order-card__status').text()).toBe(labels[i])
      const buttons = w.findAll('.see-work-order-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['View details', 'Reopen'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onReopen')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.reopen()
      vm.accept()
      vm.resolve()
      expect(w.emitted('onReopen')).toHaveLength(2)
      expect(w.emitted('onAccept')).toBeUndefined()
      expect(w.emitted('onResolve')).toBeUndefined()
    }
    const custom = mount(SeeWorkOrderCard, {
      props: { ...base, status: 'closed', detailText: '详情', reopenText: '重开' }
    })
    expect(custom.findAll('.see-work-order-card__button-text').map((n) => n.text())).toEqual(['详情', '重开'])
    const hidden = mount(SeeWorkOrderCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-work-order-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeWorkOrderCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-work-order-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const buttons = wrapper.findAll('.see-work-order-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    ;(wrapper.vm as any).accept()
    ;(wrapper.vm as any).start()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onAccept')).toBeUndefined()
    expect(wrapper.emitted('onStart')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-work-order-card__copy').exists()).toBe(false)
    const dp = mount(SeeWorkOrderCard, { props: { ...base, status: 'processing', isDisabled: true } })
    const pb = dp.findAll('.see-work-order-card__button')
    await pb[0].trigger('tap')
    await pb[1].trigger('tap')
    ;(dp.vm as any).resolve()
    ;(dp.vm as any).complete()
    expect(dp.emitted('onResolve')).toBeUndefined()
    expect(dp.emitted('onComplete')).toBeUndefined()
    const df = mount(SeeWorkOrderCard, { props: { ...base, status: 'closed', isDisabled: true } })
    const fb = df.findAll('.see-work-order-card__button')
    await fb[0].trigger('tap')
    await fb[1].trigger('tap')
    ;(df.vm as any).reopen()
    expect(df.emitted('onDetail')).toBeUndefined()
    expect(df.emitted('onReopen')).toBeUndefined()
    const aria = mount(SeeWorkOrderCard, { props: { ...base, ariaLabel: '我的工单' } })
    expect(aria.attributes('aria-label')).toBe('我的工单')
    const auto = mount(SeeWorkOrderCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Work order 打印机无法连接网络 WO202612250001 High Open')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-work-order-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-work-order-card__copy').attributes('role')).toBe('button')
  })
})
