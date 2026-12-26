/**
 * Mount / update benchmarks for heavy SeeYouUI components.
 * Run: pnpm exec vitest run scripts/perf/bench-mount.test.ts
 * Output: scripts/perf/mount-baseline.json
 */
import { describe, it, expect } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { nextTick, defineComponent, h } from 'vue'
import fs from 'node:fs'
import path from 'node:path'
import SeeTable from '../../uni_modules/see-u-ui/components/see-table/see-table.vue'
import SeeVirtualList from '../../uni_modules/see-u-ui/components/see-virtual-list/see-virtual-list.vue'
import SeeWaterfall from '../../uni_modules/see-u-ui/components/see-waterfall/see-waterfall.vue'
import SeeList from '../../uni_modules/see-u-ui/components/see-list/see-list.vue'
import SeeCalendar from '../../uni_modules/see-u-ui/components/see-calendar/see-calendar.vue'
import SeeIndexList from '../../uni_modules/see-u-ui/components/see-index-list/see-index-list.vue'
import SeeForm from '../../uni_modules/see-u-ui/components/see-form/see-form.vue'
import SeeFormItem from '../../uni_modules/see-u-ui/components/see-form-item/see-form-item.vue'
import SeeInput from '../../uni_modules/see-u-ui/components/see-input/see-input.vue'

config.global.stubs = {
  transition: false,
  'transition-group': false
}

type Sample = { name: string; n: number; mountMs: number; updateMs: number; perMountMs: number; perUpdateMs: number }

function median(xs: number[]) {
  const a = [...xs].sort((x, y) => x - y)
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2
}

function mean(xs: number[]) {
  return xs.reduce((s, x) => s + x, 0) / xs.length
}

async function timeMount(
  name: string,
  factory: () => ReturnType<typeof mount>,
  update?: (w: ReturnType<typeof mount>) => Promise<void> | void,
  rounds = 8
): Promise<Sample> {
  const mounts: number[] = []
  const updates: number[] = []
  // warmup
  for (let i = 0; i < 2; i++) {
    const w = factory()
    await nextTick()
    if (update) await update(w)
    w.unmount()
  }
  for (let i = 0; i < rounds; i++) {
    const t0 = performance.now()
    const w = factory()
    await nextTick()
    const t1 = performance.now()
    mounts.push(t1 - t0)
    if (update) {
      const u0 = performance.now()
      await update(w)
      await nextTick()
      updates.push(performance.now() - u0)
    } else {
      updates.push(0)
    }
    w.unmount()
  }
  const mountMs = median(mounts)
  const updateMs = median(updates)
  return {
    name,
    n: rounds,
    mountMs: Number(mountMs.toFixed(3)),
    updateMs: Number(updateMs.toFixed(3)),
    perMountMs: Number(mountMs.toFixed(3)),
    perUpdateMs: Number(updateMs.toFixed(3)),
    meanMountMs: Number(mean(mounts).toFixed(3)),
    meanUpdateMs: Number(mean(updates).toFixed(3))
  } as Sample & { meanMountMs: number; meanUpdateMs: number }
}

function makeRows(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: 'User ' + i,
    age: 18 + (i % 40),
    city: 'City-' + (i % 20),
    score: (i * 17) % 100
  }))
}

const columns = [
  { key: 'id', title: 'ID', width: 80 },
  { key: 'name', title: 'Name', width: 160 },
  { key: 'age', title: 'Age', width: 80 },
  { key: 'city', title: 'City', width: 120 },
  { key: 'score', title: 'Score', width: 100 }
]

describe('perf mount baseline', () => {
  it('measures heavy components and writes JSON', async () => {
    const rectChain = () => {
      const api: any = {
        boundingClientRect(cb?: (r: unknown) => void) {
          if (typeof cb === 'function') cb({ width: 375, height: 24, top: 0, left: 0 })
          return api
        },
        scrollOffset(cb?: (r: unknown) => void) {
          if (typeof cb === 'function') cb({ scrollTop: 0, scrollLeft: 0 })
          return api
        },
        fields() {
          return api
        },
        exec(cb?: (r: unknown) => void) {
          if (typeof cb === 'function') cb([{ width: 375, height: 600, top: 0 }, []])
          return api
        }
      }
      return api
    }
    const queryObj = () => {
      const q: any = {
        select: () => rectChain(),
        selectAll: () => rectChain(),
        in: () => q,
        exec: (cb?: (r: unknown) => void) => {
          if (typeof cb === 'function') cb([{ width: 375, height: 600, top: 0 }, []])
        }
      }
      return q
    }
    // @ts-expect-error uni mock
    globalThis.uni = {
      createSelectorQuery: () => queryObj(),
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667, pixelRatio: 2 })
    }

    const samples: Array<Sample & { meanMountMs?: number; meanUpdateMs?: number }> = []

    samples.push(
      await timeMount(
        'SeeTable/200rows',
        () =>
          mount(SeeTable, {
            props: { data: makeRows(200), columns, rowKey: 'id', border: true, stripe: true }
          }),
        async (w) => {
          await w.setProps({ data: makeRows(200).map((r) => ({ ...r, score: r.score + 1 })) })
        }
      )
    )

    samples.push(
      await timeMount(
        'SeeTable/1000rows',
        () =>
          mount(SeeTable, {
            props: { data: makeRows(1000), columns, rowKey: 'id', border: true }
          }),
        async (w) => {
          await w.setProps({ data: makeRows(1000).map((r) => ({ ...r, age: r.age + 1 })) })
        },
        5
      )
    )

    const list1k = makeRows(1000)
    samples.push(
      await timeMount(
        'SeeVirtualList/1000',
        () =>
          mount(SeeVirtualList, {
            props: { list: list1k, itemHeight: 44, height: 400, keyField: 'id' },
            slots: {
              default: (scope: { item: { name: string }; index: number }) => h('div', { class: 'row' }, scope.item.name + '-' + scope.index)
            }
          }),
        async (w) => {
          await w.setProps({ list: makeRows(1000).map((r) => ({ ...r, name: r.name + '!' })) })
        }
      )
    )

    samples.push(
      await timeMount(
        'SeeList/200',
        () =>
          mount(SeeList, {
            props: { list: makeRows(200).map((r) => r.name) },
            slots: {
              item: (scope: { item: string }) => h('div', scope.item)
            }
          }),
        async (w) => {
          await w.setProps({ list: makeRows(200).map((r) => r.name + 'x') })
        }
      )
    )

    samples.push(
      await timeMount(
        'SeeWaterfall/100',
        () =>
          mount(SeeWaterfall, {
            props: {
              list: Array.from({ length: 100 }, (_, i) => ({
                id: i,
                title: 'Item ' + i,
                height: 120 + (i % 5) * 40
              })),
              columns: 2,
              distribute: 'shortest'
            }
          }),
        async (w) => {
          await w.setProps({
            list: Array.from({ length: 100 }, (_, i) => ({
              id: i,
              title: 'Item ' + i + 'u',
              height: 120 + (i % 5) * 40
            }))
          })
        }
      )
    )

    samples.push(
      await timeMount(
        'SeeCalendar/default',
        () => mount(SeeCalendar, { props: { modelValue: '2026-12-12' } }),
        async (w) => {
          await w.setProps({ modelValue: '2026-12-20' })
        }
      )
    )

    // IndexList with letters (flat data + index field)
    const indexFlat = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      .split('')
      .flatMap((letter) => Array.from({ length: 10 }, (_, i) => ({ index: letter, name: letter + '-item-' + i })))
    samples.push(
      await timeMount(
        'SeeIndexList/26x10',
        () =>
          mount(SeeIndexList, {
            props: { data: indexFlat }
          }),
        undefined,
        5
      )
    )

    // Form with 20 inputs
    const FormBench = defineComponent({
      components: { SeeForm, SeeFormItem, SeeInput },
      setup() {
        const model = Object.fromEntries(Array.from({ length: 20 }, (_, i) => ['f' + i, 'v' + i]))
        return () =>
          h(SeeForm, { model }, () =>
            Array.from({ length: 20 }, (_, i) =>
              h(SeeFormItem, { label: 'F' + i, field: 'f' + i }, () => h(SeeInput, { modelValue: model['f' + i] }))
            )
          )
      }
    })
    samples.push(await timeMount('SeeForm/20inputs', () => mount(FormBench), undefined, 5))

    const out = {
      generatedAt: new Date().toISOString(),
      env: {
        node: process.version,
        platform: process.platform,
        vitest: true
      },
      unit: 'ms (median of N mounts; warmup discarded)',
      samples
    }

    const outDir = process.env.SEE_PERF_OUT || __dirname
    fs.mkdirSync(outDir, { recursive: true })
    const outPath = path.resolve(outDir, 'mount-baseline.json')
    fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + String.fromCharCode(10))
    // also print table
    console.log('=== mount baseline ===')
    for (const s of samples) {
      console.log(s.name.padEnd(22), 'mount', String(s.mountMs).padStart(8), 'ms | update', String(s.updateMs).padStart(8), 'ms')
    }
    console.log('wrote', outPath)

    expect(samples.length).toBeGreaterThan(5)
  }, 120_000)
})
