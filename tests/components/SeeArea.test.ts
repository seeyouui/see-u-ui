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
