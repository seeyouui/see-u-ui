// Node 22.18+ — node --experimental-strip-types scripts/perf/bench-utils.mjs
// Compare revisions by running this same file in each checkout with the locked dependencies.
import assert from 'node:assert/strict'
import { ref, version, watchSyncEffect } from 'vue'
import { useTree } from '../../uni_modules/see-u-ui/utils/hooks/useTree/index.ts'
import { formatCurrency } from '../../uni_modules/see-u-ui/utils/hooks/useCurrencyFormat/index.ts'

function measure(name, expected, run) {
  assert.deepEqual(run(), expected)
  const samples = []
  for (let n = 0; n < 7; n++) {
    const start = performance.now()
    const result = run()
    samples.push(performance.now() - start)
    assert.deepEqual(result, expected)
  }
  samples.sort((a, b) => a - b)
  console.log(name, { medianMs: +samples[3].toFixed(3), result: expected })
}

console.log(process.version, process.platform, process.arch, 'vue', version)

const items = Array.from({ length: 100 }, (_, id) => ({
  id,
  label: 'Group ' + id,
  children: Array.from({ length: 100 }, (_, i) => ({ id: 100 + id * 100 + i, label: 'Item ' + i }))
}))
measure('10,100 nodes / first checked lookup (including setup)', 10099, () => {
  const tree = useTree({ data: ref(items) })
  tree.toggleCheck(10099)
  return tree.getCheckedNodes()[0].id
})
const tree = useTree({ data: ref(items) })
tree.toggleCheck(10099)
measure('10,100 nodes / 64 selection changes + ordered lookups', 326960, () => {
  let total = 0
  for (let i = 0; i < 64; i++) {
    tree.toggleCheck(100 + Math.floor(i / 2))
    const selected = tree.getCheckedNodes()
    total += selected.length + selected[0].id
  }
  return total
})
const all = useTree({ data: ref(items) })
all.checkedKeys.value = new Set(Array.from({ length: 10100 }, (_, i) => 10099 - i))
measure('10,100 nodes / all selected, reverse key order', [10100, 0, 10099], () => {
  const nodes = all.getCheckedNodes()
  return [nodes.length, nodes[0].id, nodes[nodes.length - 1].id]
})

// A reactive summary of the selected nodes, with the same Set replacement as SeeTree's model watcher.
function selectionSummary() {
  const view = useTree({ data: ref(items) })
  let nodes
  let updates = 0
  const stop = watchSyncEffect(() => {
    nodes = view.getCheckedNodes()
    updates++
  })
  function run() {
    const previous = updates
    let total = 0
    for (let i = 0; i < 64; i++) {
      view.checkedKeys.value = new Set([10099, 100 + i, 3])
      total += nodes.length + nodes[0].id
    }
    return [updates - previous, total]
  }
  return { run, stop }
}
measure('10,100 nodes / 64 reactive summary updates, including setup + disposal', [64, 8608], () => {
  const view = selectionSummary()
  const result = view.run()
  view.stop()
  return result
})
const summary = selectionSummary()
measure('10,100 nodes / 64 reactive summary updates, steady state', [64, 8608], summary.run)
summary.stop()

measure('10,100 nodes / search + flatten', 1400, () => {
  let count = 0
  for (const query of ['item 99', 'item 5', 'missing']) {
    tree.filterNodes(query)
    count += tree.flatNodes.value.filter((row) => row.visible).length
  }
  return count
})

let chain = [{ id: 1000, label: 'Target' }]
for (let id = 999; id > 0; id--) chain = [{ id, label: 'Parent', children: chain }]
const deep = useTree({ data: ref(chain) })
measure('1,000-level chain stress / search + flatten', [1000, 0], () => {
  deep.filterNodes('target')
  const count = deep.flatNodes.value.filter((row) => row.visible).length
  deep.filterNodes('missing')
  return [count, deep.flatNodes.value.filter((row) => row.visible).length]
})

measure('10,000 distinct currency amounts', 77890, () => {
  let length = 0
  for (let i = 0; i < 10000; i++) length += formatCurrency(i + 0.567).length
  return length
})
