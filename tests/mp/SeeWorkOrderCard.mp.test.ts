import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeWorkOrderCard from '../../uni_modules/see-u-ui/components/see-work-order-card/see-work-order-card.vue'

describe('SeeWorkOrderCard (MP-WEIXIN)', () => {
  it('renders open accept and start buttons', async () => {
    const wrapper = mount(SeeWorkOrderCard, {
      props: {
        title: 'MP 打印机故障',
        orderNo: 'WO1',
        priority: 'high',
        category: 'IT 设备',
        reporter: '张三',
        assignee: '李四',
        status: 'open'
      }
    })
    expect((wrapper.vm as any).status).toBe('open')
    expect(wrapper.find('.see-work-order-card__status').text()).toBe('待受理')
    expect(wrapper.find('.see-work-order-card__priority').text()).toBe('优先级：高')
    expect(wrapper.find('.see-work-order-card__assignee .see-work-order-card__meta-text').text()).toBe('李四')
    const buttons = wrapper.findAll('.see-work-order-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['接单', '开始处理'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onAccept')).toEqual([[]])
    expect(wrapper.emitted('onStart')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows resolve and complete when processing, detail and reopen when finished, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeWorkOrderCard, { props: { title: 'MP 投影仪故障', orderNo: 'WO2', status: 'processing' } })
    expect(wrapper.find('.see-work-order-card__status').text()).toBe('处理中')
    let buttons = wrapper.findAll('.see-work-order-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['解决', '完成'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onResolve')).toEqual([[]])
    expect(wrapper.emitted('onComplete')).toEqual([[]])
    await wrapper.setProps({ status: 'resolved' })
    expect(wrapper.find('.see-work-order-card__status').text()).toBe('已解决')
    buttons = wrapper.findAll('.see-work-order-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '重新打开'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['resolved']])
    expect(wrapper.emitted('onReopen')).toEqual([['resolved']])
    await wrapper.find('.see-work-order-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['WO2']])
    await wrapper.setProps({ status: 'canceled' })
    expect(wrapper.find('.see-work-order-card__status').text()).toBe('已取消')
    await wrapper.setProps({ status: 'open', isDisabled: true })
    await wrapper.findAll('.see-work-order-card__button')[0].trigger('tap')
    expect(wrapper.emitted('onAccept')).toBeUndefined()
    expect(wrapper.find('.see-work-order-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
