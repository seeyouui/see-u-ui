import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeePopconfirm from '../../uni_modules/see-u-ui/components/see-popconfirm/see-popconfirm.vue'

describe('SeePopconfirm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    document.body.innerHTML = ''
  })

  it('renders trigger slot', () => {
    const wrapper = mount(SeePopconfirm, {
      props: { content: '确定删除？' },
      slots: { default: () => '删除' }
    })
    expect(wrapper.text()).toContain('删除')
  })

  it('toggles show on trigger click', async () => {
    const wrapper = mount(SeePopconfirm, {
      props: { show: false, content: '确定？' },
      slots: { default: () => '触发' }
    })
    await wrapper.find('.see-popconfirm__trigger').trigger('click')
    expect(wrapper.emitted('update:show')?.[0]).toEqual([true])
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(SeePopconfirm, {
      props: { show: false, isDisabled: true, content: '确定？' },
      slots: { default: () => '触发' }
    })
    await wrapper.find('.see-popconfirm__trigger').trigger('click')
    expect(wrapper.emitted('update:show')).toBeFalsy()
  })

  it('emits onConfirm and closes when confirm clicked', async () => {
    const wrapper = mount(SeePopconfirm, {
      props: { show: true, content: '确定删除？' },
      slots: { default: () => '删除' },
      attachTo: document.body
    })
    await nextTick()
    const btn = wrapper.find('.see-popconfirm__btn--confirm')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    expect(wrapper.emitted('onConfirm')).toBeTruthy()
    expect(wrapper.emitted('update:show')?.some((args) => args[0] === false)).toBe(true)
  })

  it('emits onCancel when cancel clicked', async () => {
    const wrapper = mount(SeePopconfirm, {
      props: { show: true, content: '确定？' },
      slots: { default: () => '触发' }
    })
    await nextTick()
    await wrapper.find('.see-popconfirm__btn--cancel').trigger('click')
    expect(wrapper.emitted('onCancel')).toBeTruthy()
    expect(wrapper.emitted('update:show')?.some((args) => args[0] === false)).toBe(true)
  })

  it('respects beforeClose returning false', async () => {
    const beforeClose = vi.fn().mockResolvedValue(false)
    const wrapper = mount(SeePopconfirm, {
      props: { show: true, content: '确定？', beforeClose },
      slots: { default: () => '触发' }
    })
    await nextTick()
    await wrapper.find('.see-popconfirm__btn--confirm').trigger('click')
    await nextTick()
    expect(beforeClose).toHaveBeenCalledWith('confirm')
    expect(wrapper.emitted('onConfirm')).toBeFalsy()
  })

  it('hides cancel button when isShowCancelBtn=false', async () => {
    const wrapper = mount(SeePopconfirm, {
      props: { show: true, content: '确定？', isShowCancelBtn: false },
      slots: { default: () => '触发' }
    })
    await nextTick()
    expect(wrapper.find('.see-popconfirm__btn--cancel').exists()).toBe(false)
  })

  it('applies danger confirm type class', async () => {
    const wrapper = mount(SeePopconfirm, {
      props: { show: true, content: '确定？', confirmType: 'danger' },
      slots: { default: () => '触发' }
    })
    await nextTick()
    expect(wrapper.find('.see-popconfirm__btn--danger').exists()).toBe(true)
  })
})
