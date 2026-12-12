import { describe, it, expect } from 'vitest'
import { mount, config, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSelect from '../../uni_modules/see-u-ui/components/see-select/see-select.vue'

config.global.stubs = { transition: false, 'transition-group': false }

function median(xs: number[]) {
  const a = [...xs].sort((x, y) => x - y)
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2
}

function opts(n: number) {
  return Array.from({ length: n }, (_, i) => ({ value: 'o' + i, label: 'o-' + i }))
}

async function openMs(n: number, rounds: number) {
  const options = opts(n)
  for (let i = 0; i < 3; i++) {
    const w = mount(SeeSelect, { props: { options, modelValue: 'o0' } })
    await nextTick()
    await w.find('.see-select__trigger').trigger('click')
    await nextTick()
    await flushPromises()
    w.unmount()
  }
  const samples: number[] = []
  let nodes = 0
  for (let i = 0; i < rounds; i++) {
    const t0 = performance.now()
    const w = mount(SeeSelect, { props: { options, modelValue: 'o0' } })
    await nextTick()
    await w.find('.see-select__trigger').trigger('click')
    await nextTick()
    await flushPromises()
    samples.push(performance.now() - t0)
    nodes = w.findAll('.see-select__option').length
    w.unmount()
  }
  return { median: median(samples), nodes, n: rounds }
}

describe('select option window', () => {
  it('virtualizes flat lists over threshold', async () => {
    const large = await openMs(200, 10)
    const small = await openMs(30, 10)
    console.log('open200', large)
    console.log('open30', small)
    expect(small.nodes).toBe(30)
    expect(large.nodes).toBeLessThan(80)
    expect(large.nodes).toBeGreaterThan(10)
    expect(large.median).toBeLessThan(25)
  }, 120000)
})
