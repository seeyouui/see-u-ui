/**
 * pnpm perf:interactions
 * Time mounted components through Vue's DOM update, excluding fixture setup and assertions.
 */
import { expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, reactive } from 'vue'
import SeeArea from '../../uni_modules/see-u-ui/components/see-area/see-area.vue'
import type { AreaList } from '../../uni_modules/see-u-ui/components/see-area/type'
import SeeTable from '../../uni_modules/see-u-ui/components/see-table/see-table.vue'
import SeeAutoComplete from '../../uni_modules/see-u-ui/components/see-auto-complete/see-auto-complete.vue'
import SeeRadio from '../../uni_modules/see-u-ui/components/see-radio/see-radio.vue'
import SeeRadioGroup from '../../uni_modules/see-u-ui/components/see-radio-group/see-radio-group.vue'
import SeeTreeSelect from '../../uni_modules/see-u-ui/components/see-tree-select/see-tree-select.vue'

async function measure(name: string, run: (iteration: number) => Promise<void>, check: (iteration: number) => void | Promise<void>) {
  const samples: number[] = []
  for (let i = 0; i < 9; i++) {
    const start = performance.now()
    await run(i)
    const elapsed = performance.now() - start
    await check(i)
    if (i >= 2) samples.push(elapsed)
  }
  const median = samples.sort((a, b) => a - b)[3]
  console.log(`${name}: ${median.toFixed(3)} ms (median of 7 after 2 warmups)`)
}

it.each([1000, 5000])(
  'selects all %i virtual table rows via the header',
  async (count) => {
    const data = Array.from({ length: count }, (_, id) => ({ id, name: `User ${id}` }))
    const columns = [{ key: 'name', title: 'Name' }]
    const wrapper = mount(SeeTable, { props: { data, columns, rowKey: 'id', selectable: true, virtual: true, height: 400, rowHeight: 40 } })
    const checkbox = wrapper.get('.see-table__header .see-table__checkbox')
    expect(wrapper.findAll('.see-table__row').length).toBeLessThan(count)
    await measure(
      `SeeTable/select-all/${count}`,
      () => checkbox.trigger('tap'),
      async () => {
        const [keys, rows] = wrapper.emitted<[number[], typeof data]>('onSelectionChange')!.at(-1)!
        expect(keys).toHaveLength(count)
        expect(rows).toHaveLength(count)
        expect(rows.at(-1)?.id).toBe(count - 1)
        expect(checkbox.classes()).toContain('see-table__checkbox--checked')
        await checkbox.trigger('tap')
        expect(wrapper.emitted('onSelectionChange')!.at(-1)).toEqual([[], []])
      }
    )
    wrapper.unmount()
  },
  120_000
)

it.each([
  ['matches', 'sku-1', 'sku-12'],
  ['no match', 'sku-x', 'sku-xy']
])('filters 10,000 local options with a 10-item limit (%s)', async (name, first, second) => {
  const options = Array.from({ length: 10_000 }, (_, id) => ({ value: `sku-${id}`, label: `Product ${id}` }))
  const queries = [first, second]
  const expected = queries.map((query) =>
    options
      .filter((item) => item.value.includes(query))
      .slice(0, 10)
      .map((item) => item.label)
  )
  const wrapper = mount(SeeAutoComplete, { props: { options, maxSuggestions: 10 } })
  await wrapper.get('.see-auto-complete__input').trigger('focus')
  await measure(
    `SeeAutoComplete/${name}/10000`,
    (i) => wrapper.setProps({ modelValue: queries[i % 2] }),
    (i) => {
      expect(wrapper.findAll('.see-auto-complete__option').map((item) => item.text())).toEqual(expected[i % 2])
    }
  )
  wrapper.unmount()
})

it.each([10, 300])('switches between the last two of %i radios', async (count) => {
  const wrapper = mount(SeeRadioGroup, {
    props: { modelValue: count - 2, 'onUpdate:modelValue': (modelValue) => wrapper.setProps({ modelValue }) },
    slots: { default: () => Array.from({ length: count }, (_, label) => h(SeeRadio, { label, key: label })) }
  })
  const choices = wrapper.findAll('[role="radio"]').slice(-2).reverse()
  await measure(
    `SeeRadioGroup/last-two/${count}`,
    (i) => choices[i % 2].trigger('click'),
    (i) => {
      expect(choices[i % 2].attributes('aria-checked')).toBe('true')
      expect(choices[i % 2].attributes('tabindex')).toBe('0')
      expect(choices[1 - (i % 2)].attributes('tabindex')).toBe('-1')
    }
  )
  wrapper.unmount()
})

it.each([
  [20, 10],
  [200, 500]
])('toggles a category option with %i visible and %i initially selected across categories', async (count, selected) => {
  const items = Array.from({ length: Math.ceil((selected * 2) / count) }, (_, group) => ({
    title: 'Group ' + group,
    children: Array.from({ length: count }, (_, i) => ({ id: group * count + i + 1, title: 'Item ' + i }))
  }))
  const initial = Array.from({ length: selected }, (_, i) => String(i * 2 + 1))
  const wrapper = mount(SeeTreeSelect, {
    props: { items, isMultiple: true, modelValue: initial, 'onUpdate:modelValue': (modelValue) => wrapper.setProps({ modelValue }) }
  })
  const option = wrapper.findAll('[role="option"]').at(-1)!
  await measure(
    `SeeTreeSelect/toggle/${count}/${selected}`,
    () => option.trigger('tap'),
    (i) => {
      expect(option.attributes('aria-selected')).toBe(String(i % 2 === 0))
      expect(wrapper.props('modelValue')).toEqual(i % 2 === 0 ? [...initial, count] : initial)
    }
  )
  wrapper.unmount()
})

it.each([
  [2, 4, 8],
  [34, 340, 2890],
  [34, 544, 6528]
])(
  'mounts a reactive areaList with %i provinces, %i cities and %i districts',
  async (provinces, cities, districts) => {
    const data: AreaList = { province_list: {}, city_list: {}, county_list: {} }
    const suffix = (index: number) => String(index + 1).padStart(2, '0')
    for (let i = 0; i < districts; i++) {
      const province = String(11 + (i % provinces))
      const city = province + suffix(Math.floor((i % cities) / provinces))
      const district = city + suffix(Math.floor(i / cities))
      data.province_list[province + '0000'] = province + '0000'
      data.city_list[city + '00'] = city + '00'
      data.county_list[district] = district
    }
    const modelValue = Object.values(data).map((table) => Object.keys(table).at(-1)!)
    const props = { areaList: reactive(data), show: true, modelValue }
    let wrapper: ReturnType<typeof mount>
    await measure(
      `SeeArea/mount/${provinces}/${cities}/${districts}`,
      async () => {
        wrapper = mount(SeeArea, { attachTo: document.body, props })
        await nextTick()
      },
      () => {
        const focused = document.querySelectorAll('.see-area__item[tabindex="0"]')
        expect(Array.from(focused, (item) => item.textContent)).toEqual(modelValue)
        wrapper.unmount()
      }
    )
  },
  120_000
)
