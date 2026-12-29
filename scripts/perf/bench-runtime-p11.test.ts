/**
 * Extended runtime measurements for P11 candidates.
 * Run: SEE_PERF=1 pnpm exec vitest run scripts/perf/bench-runtime-p11.test.ts --reporter=verbose
 */
import { describe, it, expect } from 'vitest'
import { mount, config, flushPromises } from '@vue/test-utils'
import { nextTick, createApp, h } from 'vue'
import fs from 'node:fs'
import path from 'node:path'
import SeeYouUI, { createI18n } from '../../uni_modules/see-u-ui'
import SeePicker from '../../uni_modules/see-u-ui/components/see-picker/see-picker.vue'
import SeeCascader from '../../uni_modules/see-u-ui/components/see-cascader/see-cascader.vue'
import SeeSelect from '../../uni_modules/see-u-ui/components/see-select/see-select.vue'
import SeeCalendar from '../../uni_modules/see-u-ui/components/see-calendar/see-calendar.vue'
import SeeIndexList from '../../uni_modules/see-u-ui/components/see-index-list/see-index-list.vue'
import SeeDatetimePicker from '../../uni_modules/see-u-ui/components/see-datetime-picker/see-datetime-picker.vue'
import { SeeButton } from '../../uni_modules/see-u-ui/components/see-button/index'

config.global.stubs = { transition: false, 'transition-group': false }

function median(xs: number[]) {
  const a = [...xs].sort((x, y) => x - y)
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2
}

async function time(fn: () => Promise<void> | void, rounds = 8, warmup = 2) {
  for (let i = 0; i < warmup; i++) await fn()
  const samples: number[] = []
  for (let i = 0; i < rounds; i++) {
    const t0 = performance.now()
    await fn()
    samples.push(performance.now() - t0)
  }
  return { median: Number(median(samples).toFixed(3)), samples }
}

// Registration does not mount the app, so unmounting would only log a Vue warning.
const createInstallApp = () => createApp({ render: () => h('div') })

function makeCol(n: number, prefix = 'o') {
  return Array.from({ length: n }, (_, i) => ({ value: prefix + i, text: prefix + '-' + i }))
}

function makeTree(levels: number, branching: number, prefix = 'n'): any[] {
  if (levels <= 0) return []
  return Array.from({ length: branching }, (_, i) => {
    const value = prefix + i
    const node: any = { value, text: value }
    const kids = makeTree(levels - 1, branching, value + '-')
    if (kids.length) node.children = kids
    return node
  })
}

describe('perf runtime p11 probes', () => {
  it('measures install / i18n / heavy mounts', async () => {
    const results: Record<string, unknown> = {}

    // createI18n cold
    results.createI18n = await time(() => {
      createI18n()
    }, 10)

    // full install register
    results.installFull = await time(() => {
      const app = createInstallApp()
      app.use(SeeYouUI)
    }, 6)

    // single component register
    results.installOneButton = await time(() => {
      const app = createInstallApp()
      app.component('SeeButton', SeeButton as any)
    }, 10)

    // Picker closed (default)
    const col100 = [makeCol(100), makeCol(100), makeCol(100)]
    results.pickerClosed3x100 = await time(async () => {
      const w = mount(SeePicker, { props: { columns: col100, modelValue: ['o0', 'o0', 'o0'] } })
      await nextTick()
      w.unmount()
    }, 6)

    // Picker open 3x100 — force visible via clicking trigger if possible
    results.pickerOpen3x100 = await time(async () => {
      const w = mount(SeePicker, { props: { columns: col100, modelValue: ['o0', 'o0', 'o0'] } })
      await nextTick()
      const trigger = w.find('.see-picker__trigger')
      if (trigger.exists()) await trigger.trigger('click')
      await nextTick()
      await flushPromises()
      w.unmount()
    }, 5)

    // Picker open 3x20 (smaller)
    const col20 = [makeCol(20), makeCol(20), makeCol(20)]
    results.pickerOpen3x20 = await time(async () => {
      const w = mount(SeePicker, { props: { columns: col20, modelValue: ['o0', 'o0', 'o0'] } })
      await nextTick()
      const trigger = w.find('.see-picker__trigger')
      if (trigger.exists()) await trigger.trigger('click')
      await nextTick()
      w.unmount()
    }, 5)

    // Cascader closed vs open with 3-level x 8 branching = 512 leaves-ish
    const tree = makeTree(3, 8)
    results.cascaderClosed = await time(async () => {
      const w = mount(SeeCascader, { props: { options: tree, modelValue: [] } })
      await nextTick()
      w.unmount()
    }, 6)

    results.cascaderOpen = await time(async () => {
      const w = mount(SeeCascader, { props: { options: tree, modelValue: [] } })
      await nextTick()
      const trigger = w.find('.see-cascader__trigger')
      if (trigger.exists()) await trigger.trigger('click')
      await nextTick()
      w.unmount()
    }, 5)

    // Select with 200 options closed/open
    const opts200 = makeCol(200).map((o) => ({ value: o.value, label: o.text }))
    results.selectClosed200 = await time(async () => {
      const w = mount(SeeSelect, { props: { options: opts200, modelValue: 'o0' } })
      await nextTick()
      w.unmount()
    }, 6)

    results.selectOpen200 = await time(async () => {
      const w = mount(SeeSelect, { props: { options: opts200, modelValue: 'o0' } })
      await nextTick()
      const trigger = w.find('.see-select__trigger')
      if (trigger.exists()) await trigger.trigger('click')
      await nextTick()
      w.unmount()
    }, 5)

    // Calendar monthsCount 12
    results.calendar12months = await time(async () => {
      const w = mount(SeeCalendar, { props: { modelValue: '2026-12-12', monthsCount: 12 } })
      await nextTick()
      w.unmount()
    }, 6)

    // IndexList 26x50
    const indexFlat = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      .split('')
      .flatMap((letter) => Array.from({ length: 50 }, (_, i) => ({ index: letter, name: letter + '-' + i })))
    results.indexList26x50 = await time(async () => {
      const w = mount(SeeIndexList, { props: { data: indexFlat } })
      await nextTick()
      w.unmount()
    }, 5)

    // DatetimePicker open-ish
    results.datetimePickerMount = await time(async () => {
      const w = mount(SeeDatetimePicker, { props: { modelValue: Date.now() } })
      await nextTick()
      w.unmount()
    }, 6)

    const outPath = path.resolve(__dirname, 'runtime-p11.json')
    fs.writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2) + '\n')
    console.log('=== runtime p11 ===')
    for (const [k, v] of Object.entries(results)) {
      console.log(k.padEnd(24), JSON.stringify(v))
    }
    console.log('wrote', outPath)
    expect(Object.keys(results).length).toBeGreaterThan(5)
  }, 180_000)
})
