import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import * as areaUtils from '../../uni_modules/see-u-ui/components/see-area/area-utils'
import SeeArea from '../../uni_modules/see-u-ui/components/see-area/see-area.vue'

describe('area sync p25', () => {
  afterEach(() => vi.restoreAllMocks())

  it('skips normalizeSelection on label-only mutations; still syncs code changes', async () => {
    const spy = vi.spyOn(areaUtils, 'normalizeSelection')
    const options = reactive([
      {
        text: '省A',
        value: 'a',
        children: [{ text: '市A1', value: 'a1', children: [{ text: '区A11', value: 'a11' }] }]
      },
      {
        text: '省B',
        value: 'b',
        children: [{ text: '市B1', value: 'b1', children: [{ text: '区B11', value: 'b11' }] }]
      }
    ]) as any

    const wrapper = mount(SeeArea, {
      props: { show: true, options, modelValue: ['a', 'a1', 'a11'], columnsNum: 3 },
      global: { stubs: { 'see-popup': { template: '<div><slot /></div>', props: ['show'] } } }
    })
    await nextTick()
    spy.mockClear()

    for (let i = 0; i < 40; i++) {
      options[0].text = '省A-' + i
      await nextTick()
    }
    const afterLabels = spy.mock.calls.length
    console.log('area after label mut', { afterLabels })
    expect(afterLabels).toBe(0)
    expect(wrapper.text()).toContain('省A-39')

    await wrapper.setProps({ modelValue: ['b', 'b1', 'b11'] })
    await nextTick()
    console.log('area after code change', { calls: spy.mock.calls.length })
    expect(spy.mock.calls.length).toBeGreaterThan(0)
    wrapper.unmount()
  })
})
