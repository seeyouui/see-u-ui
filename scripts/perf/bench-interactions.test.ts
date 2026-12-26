/**
 * pnpm perf:interactions
 * Time mounted components through Vue's DOM update, excluding fixture setup and assertions.
 */
import { expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTable from '../../uni_modules/see-u-ui/components/see-table/see-table.vue'
import SeeAutoComplete from '../../uni_modules/see-u-ui/components/see-auto-complete/see-auto-complete.vue'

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
