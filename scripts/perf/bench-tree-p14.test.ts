import { describe, it, expect } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeTree from '../../uni_modules/see-u-ui/components/see-tree/see-tree.vue'

config.global.stubs = { transition: false, 'transition-group': false }

function median(xs: number[]) {
  const a = [...xs].sort((x, y) => x - y)
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2
}

function makeTree(depth: number, breadth: number, prefix = 'n'): any[] {
  if (depth === 0) return []
  return Array.from({ length: breadth }, (_, i) => {
    const id = prefix + '-' + i
    return {
      id,
      label: 'L' + id,
      children: makeTree(depth - 1, breadth, id)
    }
  })
}

function countNodes(nodes: any[]): number {
  let n = 0
  for (const node of nodes) {
    n += 1
    if (node.children) n += countNodes(node.children)
  }
  return n
}

async function mountExpanded(props: any, rounds: number) {
  for (let i = 0; i < 2; i++) {
    const w = mount(SeeTree, { props })
    await nextTick()
    ;(w.vm as any).expandAll?.()
    await nextTick()
    w.unmount()
  }
  const samples: number[] = []
  let domNodes = 0
  for (let i = 0; i < rounds; i++) {
    const t0 = performance.now()
    const w = mount(SeeTree, { props })
    await nextTick()
    ;(w.vm as any).expandAll?.()
    await nextTick()
    samples.push(performance.now() - t0)
    domNodes = w.findAll('.see-tree__node').length
    w.unmount()
  }
  return { median: median(samples), domNodes }
}

describe('tree virtual p14', () => {
  it('isVirtual windows expanded large tree', async () => {
    const data = makeTree(4, 6)
    console.log('total data nodes', countNodes(data))
    const full = await mountExpanded({ data }, 4)
    const virt = await mountExpanded({ data, isVirtual: true, virtualHeight: 400, nodeHeight: 44 }, 6)
    console.log('expanded full', full)
    console.log('expanded isVirtual', virt)
    expect(full.domNodes).toBe(1554)
    expect(virt.domNodes).toBeLessThan(40)
    expect(full.median / virt.median).toBeGreaterThan(5)
  }, 180000)

  it('default path still full-renders when expanded', async () => {
    const data = makeTree(3, 5)
    const full = await mountExpanded({ data, isVirtual: false }, 3)
    expect(full.domNodes).toBe(countNodes(data))
  }, 60000)
})
