import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeArea from '../../uni_modules/see-u-ui/components/see-area/see-area.vue'
import { areaListToOptions, normalizeSelection, buildColumns } from '../../uni_modules/see-u-ui/components/see-area/area-utils'
import type { AreaList, AreaOption } from '../../uni_modules/see-u-ui/components/see-area/type'

const tree: AreaOption[] = [
  {
    text: '浙江省',
    value: '33',
    children: [
      {
        text: '杭州市',
        value: '3301',
        children: [
          { text: '西湖区', value: '330106' },
          { text: '余杭区', value: '330110' }
        ]
      },
      {
        text: '宁波市',
        value: '3302',
        children: [{ text: '海曙区', value: '330203' }]
      }
    ]
  },
  {
    text: '北京市',
    value: '11',
    children: [
      {
        text: '北京市',
        value: '1101',
        children: [{ text: '朝阳区', value: '110105' }]
      }
    ]
  }
]

const areaList: AreaList = {
  province_list: { '330000': '浙江省', '110000': '北京市' },
  city_list: { '330100': '杭州市', '330200': '宁波市', '110100': '北京市' },
  county_list: { '330106': '西湖区', '330110': '余杭区', '330203': '海曙区', '110105': '朝阳区' }
}

describe('area-utils', () => {
  it('enumerates city and county tables once, preserves entry order and keeps repeated prefixes independent', () => {
    let cities = 0
    let counties = 0
    const source: AreaList = {
      province_list: { '990000': '海外', '110000': '北京市', '11-copy': '同前缀' },
      city_list: {
        '990200': '乙',
        get '110100'() {
          cities++
          return '北京'
        },
        '990100': '甲'
      },
      county_list: {
        '110105': '朝阳',
        get '110101'() {
          counties++
          return '东城'
        }
      }
    }
    const [beijing, overseas, copy] = areaListToOptions(source)
    expect(beijing.children[0].children.map((item) => item.text)).toEqual(['东城', '朝阳'])
    expect(overseas.children.map((item) => item.text)).toEqual(['甲', '乙'])
    expect(overseas.children[0].children).toEqual([])
    expect(copy.children).toEqual(beijing.children)
    expect(copy.children[0].children[0]).not.toBe(beijing.children[0].children[0])
    expect([cities, counties]).toEqual([1, 1])
    const two = areaListToOptions(source, 2)
    expect(two[0].children[0].children).toBeUndefined()
    expect(counties).toBe(1)
  })

  it('matches short or empty prefixes and treats special own keys as ordinary codes', () => {
    const source = {
      province_list: { '1': 'short', '': 'all', ['__proto__']: 'special' },
      city_list: { '11': 'city', __city: 'special city' },
      county_list: { '110001': 'district', __ci01: 'special district' }
    }
    const [short, all, special] = areaListToOptions(source)
    expect(short.children[0].children).toEqual([{ text: 'district', value: '110001' }])
    expect(all.children.map((city) => city.value)).toEqual(['11', '__city'])
    expect(special.children[0].children[0].value).toBe('__ci01')
  })

  it('converts areaList to tree and normalizes selection', () => {
    const opts = areaListToOptions(areaList, 3)
    const zhejiang = opts.find((o) => o.text === '浙江省')
    expect(zhejiang).toBeTruthy()
    expect(zhejiang?.children?.[0].children?.some((c) => c.text === '西湖区')).toBe(true)
    const codes = normalizeSelection(opts, [], 3)
    expect(codes.length).toBe(3)
    const cols = buildColumns(opts, codes, 3)
    expect(cols.length).toBe(3)
    expect(cols[0].length).toBeGreaterThan(0)
  })
})

describe('SeeArea', () => {
  const mountArea = (props: Record<string, unknown> = {}) =>
    mount(SeeArea, {
      props: { show: true, options: tree, ...props } as never,
      global: {
        stubs: {
          SeePopup: {
            name: 'SeePopup',
            props: ['show'],
            template: '<div class="stub-popup" v-if="show"><slot /></div>'
          }
        }
      }
    })

  it('renders toolbar and columns when shown', () => {
    const wrapper = mountArea()
    expect(wrapper.find('.see-area__title').text()).toContain('请选择地区')
    expect(wrapper.findAll('.see-area__column').length).toBe(3)
    expect(wrapper.text()).toContain('浙江省')
  })

  it('emits onConfirm with codes and texts', async () => {
    const wrapper = mountArea({ modelValue: ['33', '3301', '330106'] })
    await wrapper.find('.see-area__confirm').trigger('tap')
    const result = wrapper.emitted('onConfirm')?.[0]?.[0] as {
      codes: (string | number)[]
      texts: string[]
      address: string
    }
    expect(result.codes).toEqual(['33', '3301', '330106'])
    expect(result.texts).toEqual(['浙江省', '杭州市', '西湖区'])
    expect(result.address).toContain('杭州')
    expect(wrapper.emitted('update:show')?.[0]).toEqual([false])
  })

  it('changes deeper columns when selecting province', async () => {
    const wrapper = mountArea()
    const beijing = wrapper.findAll('.see-area__item').find((n) => n.text().includes('北京市'))
    expect(beijing).toBeTruthy()
    await beijing!.trigger('tap')
    expect(wrapper.emitted('onChange')).toBeTruthy()
    expect(wrapper.text()).toContain('朝阳区')
  })

  it('supports columnsNum 2 and areaList', async () => {
    const wrapper = mountArea({ options: undefined, areaList, columnsNum: 2, modelValue: [] })
    expect(wrapper.findAll('.see-area__column').length).toBe(2)
    await wrapper.find('.see-area__cancel').trigger('tap')
    expect(wrapper.emitted('onCancel')).toBeTruthy()
  })
})

// ==================== 回归：键盘与无效数据 ====================
import { nextTick } from 'vue'

const pressAreaKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
  const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
  el.dispatchEvent(ev)
  await nextTick()
  await nextTick()
  return ev
}

describe('SeeArea regressions', () => {
  const mountFixed = (props: Record<string, unknown> = {}) =>
    mount(SeeArea, {
      props: { show: true, options: tree, ...props } as never,
      attachTo: document.body,
      global: {
        stubs: {
          SeePopup: {
            name: 'SeePopup',
            props: ['show'],
            template: '<div class="stub-popup" v-if="show"><slot /></div>'
          }
        }
      }
    })

  it('makes toolbar buttons focusable and gives each column a roving tabindex', () => {
    const wrapper = mountFixed()
    expect(wrapper.find('.see-area__cancel').attributes('tabindex')).toBe('0')
    expect(wrapper.find('.see-area__confirm').attributes('tabindex')).toBe('0')
    expect(wrapper.findAll('.see-area__column').map((c) => c.attributes('role'))).toEqual(['listbox', 'listbox', 'listbox'])
    expect(wrapper.findAll('.see-area__item').map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '0', '-1', '0', '-1'])
    expect(wrapper.findAll('.see-area__item').map((i) => i.attributes('aria-selected'))).toEqual(['true', 'false', 'true', 'false', 'true', 'false'])
    wrapper.unmount()
  })

  it('locates a selected district once per column, skipping disabled and duplicate codes', async () => {
    let firstReads = 0
    const districts = Array.from({ length: 24 }, (_, index) => ({
      text: String(index),
      disabled: index === 21,
      get value() {
        if (index === 0) firstReads++
        return Math.min(index, 21)
      }
    }))
    const options = [{ text: 'P', value: 1, children: [{ text: 'C', value: 2, children: districts }] }]
    const wrapper = mountFixed({ options, modelValue: [1, 2, '0'] })
    firstReads = 0
    await wrapper.get('[data-col="2"][data-index="23"]').trigger('tap')
    expect(wrapper.get('[data-col="2"][tabindex="0"]').attributes('data-index')).toBe('22')
    expect(firstReads).toBeLessThan(districts.length)
    wrapper.unmount()
  })

  it('selects an option with Enter or Space on H5 and ignores repeated keys', async () => {
    const wrapper = mountFixed()
    const items = wrapper.findAll('.see-area__item')
    const ev = await pressAreaKey(items[1].element, 'Enter')
    expect(ev.defaultPrevented).toBe(true)
    expect((wrapper.emitted('onChange')?.[0]?.[0] as { codes: string[] }).codes).toEqual(['11', '1101', '110105'])
    await pressAreaKey(wrapper.findAll('.see-area__item')[0].element, ' ', { repeat: true })
    expect(wrapper.emitted('onChange')).toHaveLength(1)
    wrapper.unmount()
  })

  it('moves focus within a column with ArrowDown and ArrowUp', async () => {
    const wrapper = mountFixed()
    const items = wrapper.findAll('.see-area__item')
    await pressAreaKey(items[0].element, 'ArrowDown')
    expect(document.activeElement?.textContent?.trim()).toBe('北京市')
    await pressAreaKey(document.activeElement as Element, 'ArrowUp')
    expect(document.activeElement?.textContent?.trim()).toBe('浙江省')
    expect(wrapper.emitted('onChange')).toBeUndefined()
    wrapper.unmount()
  })

  it('confirms or cancels from the toolbar with the keyboard and cancels on Escape', async () => {
    const wrapper = mountFixed({ modelValue: ['33', '3301', '330110'] })
    await pressAreaKey(wrapper.find('.see-area__confirm').element, ' ')
    expect((wrapper.emitted('onConfirm')?.[0]?.[0] as { codes: string[] }).codes).toEqual(['33', '3301', '330110'])
    await pressAreaKey(wrapper.find('.see-area__cancel').element, 'Enter')
    expect(wrapper.emitted('onCancel')).toHaveLength(1)
    await pressAreaKey(wrapper.find('.see-area').element, 'Escape')
    expect(wrapper.emitted('onCancel')).toHaveLength(2)
    wrapper.unmount()
  })

  it('renders safely when options is not an array, contains null entries or children is not an array', () => {
    for (const bad of [null, 'x']) {
      const wrapper = mountFixed({ options: bad })
      expect(wrapper.findAll('.see-area__column')).toHaveLength(3)
      expect(wrapper.findAll('.see-area__item').map((i) => i.text())).toEqual(['-', '-', '-'])
      wrapper.unmount()
    }
    const mixed = mountFixed({ options: [null, ...tree] })
    expect(mixed.findAll('.see-area__item').map((i) => i.text())).toEqual(['浙江省', '北京市', '杭州市', '宁波市', '西湖区', '余杭区'])
    mixed.unmount()
    const child = mountFixed({ options: [{ text: 'a', value: 1, children: 'x' }] })
    expect(child.findAll('.see-area__item').map((i) => i.text())).toEqual(['a', '-', '-'])
    child.unmount()
  })

  it('falls back to options when areaList is not an object and tolerates non-object list fields', () => {
    const wrapper = mountFixed({ areaList: 'x' })
    expect(wrapper.findAll('.see-area__item').map((i) => i.text())).toEqual(['浙江省', '北京市', '杭州市', '宁波市', '西湖区', '余杭区'])
    wrapper.unmount()
    const fields = mountFixed({ areaList: { province_list: null } })
    expect(fields.findAll('.see-area__item').map((i) => i.text())).toEqual(['-', '-', '-'])
    fields.unmount()
  })

  it('treats a non-array modelValue as no selection', async () => {
    const wrapper = mountFixed({ modelValue: '33' })
    expect(wrapper.findAll('.see-area__item').map((i) => i.text())).toEqual(['浙江省', '北京市', '杭州市', '宁波市', '西湖区', '余杭区'])
    await wrapper.find('.see-area__confirm').trigger('tap')
    expect((wrapper.emitted('onConfirm')?.[0]?.[0] as { codes: string[] }).codes).toEqual(['33', '3301', '330106'])
    wrapper.unmount()
  })

  it('normalizes an invalid, out-of-range or fractional columnsNum', () => {
    const cases: Array<[unknown, number]> = [
      [NaN, 3],
      [null, 3],
      [0, 2],
      [1, 2],
      [5, 3],
      [2.5, 2]
    ]
    for (const [columnsNum, expected] of cases) {
      const wrapper = mountFixed({ columnsNum })
      expect(wrapper.findAll('.see-area__column'), String(columnsNum)).toHaveLength(expected)
      wrapper.unmount()
    }
  })
})
