import { describe, it, expect } from 'vitest'
import { mount, config, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeePicker from '../../uni_modules/see-u-ui/components/see-picker/see-picker.vue'

config.global.stubs = { transition: false, 'transition-group': false }

function median(xs: number[]) {
  const a = [...xs].sort((x, y) => x - y)
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2
}

function makeCol(n: number) {
  return Array.from({ length: n }, (_, i) => ({ value: 'o' + i, text: 'o-' + i }))
}

async function openMount(columns: any[], rounds: number) {
  for (let i = 0; i < 3; i++) {
    const w = mount(SeePicker, { props: { columns, modelValue: ['o0', 'o0', 'o0'] } })
    await nextTick()
    await w.find('.see-picker__trigger').trigger('click')
    await nextTick()
    await flushPromises()
    w.unmount()
  }
  const samples: number[] = []
  for (let i = 0; i < rounds; i++) {
    const t0 = performance.now()
    const w = mount(SeePicker, { props: { columns, modelValue: ['o0', 'o0', 'o0'] } })
    await nextTick()
    await w.find('.see-picker__trigger').trigger('click')
    await nextTick()
    await flushPromises()
    samples.push(performance.now() - t0)
    // sanity: popup rendered some options
    expect(w.findAll('.see-picker__option').length).toBeGreaterThan(0)
    w.unmount()
  }
  return { median: median(samples), min: Math.min(...samples), max: Math.max(...samples), n: rounds }
}

describe('picker column window perf', () => {
  it('large columns render fewer nodes and stay interactive', async () => {
    const col100 = [makeCol(100), makeCol(100), makeCol(100)]
    const col20 = [makeCol(20), makeCol(20), makeCol(20)]

    const w100 = mount(SeePicker, { props: { columns: col100, modelValue: ['o0', 'o0', 'o0'] } })
    await nextTick()
    await w100.find('.see-picker__trigger').trigger('click')
    await nextTick()
    const nodes100 = w100.findAll('.see-picker__option').length
    w100.unmount()

    const w20 = mount(SeePicker, { props: { columns: col20, modelValue: ['o0', 'o0', 'o0'] } })
    await nextTick()
    await w20.find('.see-picker__trigger').trigger('click')
    await nextTick()
    const nodes20 = w20.findAll('.see-picker__option').length
    w20.unmount()

    // 3 cols * 20 = 60 full; 3 cols windowed << 300
    expect(nodes20).toBe(60)
    expect(nodes100).toBeLessThan(200)
    expect(nodes100).toBeGreaterThan(30)

    const large = await openMount(col100, 10)
    const small = await openMount(col20, 10)
    console.log('nodes100', nodes100, 'nodes20', nodes20)
    console.log('open3x100', large)
    console.log('open3x20', small)
    expect(large.median).toBeLessThan(20)
  }, 120000)
})
