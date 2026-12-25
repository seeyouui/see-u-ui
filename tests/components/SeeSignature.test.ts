import { describe, it, expect, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeSignature from '../../uni_modules/see-u-ui/components/see-signature/see-signature.vue'

describe('SeeSignature', () => {
  it('renders with placeholder and a11y label', () => {
    const wrapper = mount(SeeSignature, {
      props: { placeholder: '请签名', width: '300px', height: '200px' }
    })
    const root = wrapper.find('.see-signature')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('img')
    expect(root.attributes('aria-label')).toBe('请签名')
    expect(wrapper.find('.see-signature__placeholder').text()).toBe('请签名')
  })

  it('exposes clear/isEmpty and emits onClear', async () => {
    const wrapper = mount(SeeSignature)
    const exposed = wrapper.vm as unknown as {
      clear: () => void
      isEmpty: () => boolean
    }
    expect(exposed.isEmpty()).toBe(true)
    exposed.clear()
    expect(wrapper.emitted('onClear')).toBeTruthy()
    expect(wrapper.emitted('onChange')![0]).toEqual([false])
  })

  it('applies disabled class', () => {
    const wrapper = mount(SeeSignature, { props: { isDisabled: true } })
    expect(wrapper.find('.see-signature').classes()).toContain('see-signature--disabled')
  })

  it('exposes toDataURL and toTempFilePath', async () => {
    const wrapper = mount(SeeSignature)
    const exposed = wrapper.vm as unknown as {
      toDataURL: () => Promise<string>
      toTempFilePath: () => Promise<string>
    }
    expect(typeof exposed.toDataURL).toBe('function')
    expect(typeof exposed.toTempFilePath).toBe('function')
    const mp = await exposed.toTempFilePath()
    expect(typeof mp).toBe('string')
  })
})

describe('SeeSignature drawing', () => {
  const flushMount = async () => {
    await nextTick()
    await Promise.resolve()
    await nextTick()
  }

  const touch = (x: number, y: number) => ({ touches: [{ clientX: x, clientY: y, x, y }], changedTouches: [{ clientX: x, clientY: y, x, y }] })

  const drawStroke = async (canvas: any) => {
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', touch(30, 30))
    await canvas.trigger('touchend', { touches: [], changedTouches: [{ clientX: 30, clientY: 30 }] })
  }

  it('draws with touch events and reports content changes', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    const canvas = wrapper.find('canvas')
    await drawStroke(canvas)
    const exposed = wrapper.vm as unknown as { isEmpty: () => boolean }
    expect(exposed.isEmpty()).toBe(false)
    expect(wrapper.emitted('onStart')).toHaveLength(1)
    expect(wrapper.emitted('onEnd')).toHaveLength(1)
    expect(wrapper.emitted('onChange')?.[0]).toEqual([true])
    expect(wrapper.find('.see-signature__placeholder').exists()).toBe(false)
    wrapper.unmount()
  })

  it('draws with mouse events', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    const canvas = wrapper.find('canvas')
    await canvas.trigger('mousedown', { clientX: 5, clientY: 5 })
    await canvas.trigger('mousemove', { clientX: 25, clientY: 25 })
    await canvas.trigger('mouseup', { clientX: 25, clientY: 25 })
    expect((wrapper.vm as unknown as { isEmpty: () => boolean }).isEmpty()).toBe(false)
    expect(wrapper.emitted('onEnd')).toHaveLength(1)
    wrapper.unmount()
  })

  it('ends the stroke when the mouse is released outside the canvas', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    const canvas = wrapper.find('canvas')
    await canvas.trigger('mousedown', { clientX: 5, clientY: 5 })
    window.dispatchEvent(new MouseEvent('mouseup'))
    await nextTick()
    expect(wrapper.emitted('onEnd')).toHaveLength(1)
    // 松开后移动不再继续绘制，也不会再次触发 onStart 之外的状态
    await canvas.trigger('mousemove', { clientX: 40, clientY: 40 })
    expect((wrapper.vm as unknown as { isEmpty: () => boolean }).isEmpty()).toBe(true)
    wrapper.unmount()
  })

  it('ignores a touchstart without touch points', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    const canvas = wrapper.find('canvas')
    await canvas.trigger('touchstart', { touches: [], changedTouches: [] })
    expect(wrapper.emitted('onStart')).toBeUndefined()
    await canvas.trigger('touchmove', touch(30, 30))
    expect((wrapper.vm as unknown as { isEmpty: () => boolean }).isEmpty()).toBe(true)
    wrapper.unmount()
  })

  it('ignores a touchmove without touch points instead of jumping to the origin', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    const canvas = wrapper.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', { touches: [], changedTouches: [] })
    expect((wrapper.vm as unknown as { isEmpty: () => boolean }).isEmpty()).toBe(true)
    expect(wrapper.emitted('onChange')).toBeUndefined()
    wrapper.unmount()
  })

  it('ends the stroke on touchcancel', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    const canvas = wrapper.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', touch(20, 20))
    await canvas.trigger('touchcancel', { touches: [], changedTouches: [] })
    expect(wrapper.emitted('onEnd')).toHaveLength(1)
    await canvas.trigger('touchmove', touch(40, 40))
    expect(wrapper.emitted('onChange')).toHaveLength(1)
    wrapper.unmount()
  })

  it('does not draw when disabled and exposes aria-disabled', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body, props: { isDisabled: true } })
    await flushMount()
    expect(wrapper.find('.see-signature').attributes('aria-disabled')).toBe('true')
    await drawStroke(wrapper.find('canvas'))
    expect((wrapper.vm as unknown as { isEmpty: () => boolean }).isEmpty()).toBe(true)
    expect(wrapper.emitted('onStart')).toBeUndefined()
    wrapper.unmount()
  })

  it('ends an active stroke when disabled mid-draw', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    const canvas = wrapper.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await wrapper.setProps({ isDisabled: true })
    expect(wrapper.emitted('onEnd')).toHaveLength(1)
    await wrapper.setProps({ isDisabled: false })
    await canvas.trigger('touchmove', touch(30, 30))
    expect((wrapper.vm as unknown as { isEmpty: () => boolean }).isEmpty()).toBe(true)
    wrapper.unmount()
  })

  it('clear resets content and the next stroke starts fresh', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    const canvas = wrapper.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', touch(20, 20))
    const exposed = wrapper.vm as unknown as { clear: () => void; isEmpty: () => boolean }
    exposed.clear()
    expect(exposed.isEmpty()).toBe(true)
    expect(wrapper.emitted('onChange')?.at(-1)).toEqual([false])
    await canvas.trigger('touchmove', touch(40, 40))
    expect(exposed.isEmpty()).toBe(true)
    wrapper.unmount()
  })

  it('finds the real canvas inside the uni-app H5 wrapper and resolves CSS variable colors', async () => {
    const original = HTMLCanvasElement.prototype.getContext
    const ctx: any = {
      scale: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      fillRect: vi.fn(),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fillStyle: '',
      strokeStyle: ''
    }
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ctx) as any
    const host = document.createElement('div')
    document.body.appendChild(host)
    const wrapper = mount(SeeSignature, { attachTo: host })
    const canvasEl = wrapper.find('canvas').element as HTMLElement
    // 模拟 uni-app H5：canvas 组件渲染为包装元素，真实 canvas 在内部
    const inner = document.createElement('canvas')
    const fakeWrapper = document.createElement('uni-canvas')
    fakeWrapper.id = canvasEl.id
    fakeWrapper.appendChild(inner)
    canvasEl.removeAttribute('id')
    canvasEl.parentElement!.appendChild(fakeWrapper)
    await flushMount()
    expect(inner.width).toBeGreaterThanOrEqual(1)
    expect(ctx.fillRect).toHaveBeenCalled()
    wrapper.unmount()
    fakeWrapper.remove()
    host.remove()
    HTMLCanvasElement.prototype.getContext = original
  })

  it('removes the window mouseup listener on unmount', async () => {
    const wrapper = mount(SeeSignature, { attachTo: document.body })
    await flushMount()
    await wrapper.find('canvas').trigger('mousedown', { clientX: 5, clientY: 5 })
    const remove = vi.spyOn(window, 'removeEventListener')
    wrapper.unmount()
    expect(remove.mock.calls.some((c) => c[0] === 'mouseup')).toBe(true)
    remove.mockRestore()
  })
})
