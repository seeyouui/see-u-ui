import { describe, it, expect } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeIndexList from '../../uni_modules/see-u-ui/components/see-index-list/see-index-list.vue'

config.global.stubs = { transition: false, 'transition-group': false }

function median(xs: number[]) {
  const a = [...xs].sort((x, y) => x - y)
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2
}

function data(letters: number, per: number) {
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, letters).split('')
  return L.flatMap((letter) => Array.from({ length: per }, (_, i) => ({ index: letter, name: letter + '-' + i })))
}

async function mountMs(rows: any[], rounds: number, extra: Record<string, unknown> = {}) {
  for (let i = 0; i < 2; i++) {
    const w = mount(SeeIndexList, { props: { data: rows, height: 600, ...extra } })
    await nextTick()
    w.unmount()
  }
  const samples: number[] = []
  let nodes = 0
  for (let i = 0; i < rounds; i++) {
    const t0 = performance.now()
    const w = mount(SeeIndexList, { props: { data: rows, height: 600, ...extra } })
    await nextTick()
    samples.push(performance.now() - t0)
    nodes = w.findAll('.see-index-list__item').length
    w.unmount()
  }
  return { median: median(samples), nodes, rows: rows.length }
}

describe('indexlist scale', () => {
  it('scales with item count (default full render)', async () => {
    const a = await mountMs(data(26, 10), 8)
    const b = await mountMs(data(26, 50), 5)
    console.log('26x10 full', a)
    console.log('26x50 full', b)
    expect(b.median / a.median).toBeGreaterThan(2)
  }, 120000)

  it('isVirtual windows 26x50 nodes vs full', async () => {
    const rows = data(26, 50)
    const full = await mountMs(rows, 5, { isVirtual: false })
    const virt = await mountMs(rows, 8, { isVirtual: true })
    console.log('26x50 full', full)
    console.log('26x50 virtual', virt)
    expect(virt.nodes).toBeLessThan(full.nodes)
    expect(virt.nodes).toBeLessThan(80)
    expect(full.nodes).toBe(1300)
    // meaningful wall-time win on same harness
    expect(full.median / virt.median).toBeGreaterThan(3)
  }, 120000)
})
