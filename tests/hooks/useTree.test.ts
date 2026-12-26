import { describe, expect, it } from 'vitest'
import { customRef, markRaw, ref, shallowReactive, shallowRef, toRaw, triggerRef, watchSyncEffect } from 'vue'
import { useTree, type TreeNode } from '@/uni_modules/see-u-ui/utils/hooks/useTree'

describe('useTree', () => {
  it('过滤嵌套节点时按节点数线性读取标签，不为每个祖先重复搜索', () => {
    let reads = 0
    const depth = 64
    let nodes: TreeNode[] = []
    for (let id = depth; id > 0; id--) {
      nodes = [
        {
          id,
          get label() {
            reads++
            return id === depth ? 'Target' : 'Branch'
          },
          children: nodes
        }
      ]
    }
    const tree = useTree({ data: ref(nodes) })
    tree.filterNodes('target')
    expect(tree.flatNodes.value.filter((row) => row.visible)).toHaveLength(depth)
    expect(reads).toBeLessThanOrEqual(depth * 2)
  })

  it('保留展开顺序、自定义字段、同 key 不同节点、手动折叠及变化中的匹配路径', () => {
    const data = ref([
      { k: 0, name: 432, sub: [{ k: 1, name: '', sub: [{ k: 2, name: 'Hit' }] }] },
      { k: 3, name: 'hIT', sub: [{ k: 2, name: 'other' }] },
      { k: 4, name: null, sub: [{ k: 5, name: 'hit' }] }
    ] as unknown as TreeNode[])
    const tree = useTree({ data, keyField: 'k', labelField: 'name', childrenField: 'sub' })
    const visible = () => tree.flatNodes.value.filter((row) => row.visible).map((row) => row.node.k)
    tree.setExpandedKeys([3, 'external'])
    tree.filterNodes('HIT')
    expect(tree.getExpandedKeys()).toEqual([3, 'external', 0, 1, 4])
    expect(visible()).toEqual([0, 1, 2, 3, 4, 5])
    tree.toggleExpand(1)
    expect(visible()).toEqual([0, 1, 3, 4, 5])
    data.value[0].sub[0].sub[0].name = 'miss'
    expect(visible()).toEqual([3, 4, 5])
    tree.filterNodes('43')
    expect(visible()).toEqual([0])
    tree.filterNodes('')
    expect(visible()).toEqual([0, 1, 3, 2, 4, 5])
  })

  it('稀疏勾选变化不逐项重新订阅 key，且按树顺序返回独立数组', () => {
    const data = ref(Array.from({ length: 128 }, (_, id) => ({ id, label: String(id) })))
    const tree = useTree({ data })
    let subscriptions = 0
    let selected: TreeNode[] = []
    const stop = watchSyncEffect(
      () => {
        selected = tree.getCheckedNodes()
      },
      {
        onTrack: ({ key }) => {
          if (key === 'id') subscriptions++
        }
      }
    )
    try {
      tree.checkedKeys.value.add(127)
      expect(selected[0]).toBe(data.value[127])
      selected.pop()
      tree.checkedKeys.value.add(0)
      expect(selected).toHaveLength(2)
      expect(selected[0]).toBe(data.value[0])
      expect(selected[1]).toBe(data.value[127])
      subscriptions = 0
      tree.checkedKeys.value.delete(0)
      expect(selected[0]).toBe(data.value[127])
      expect(subscriptions).toBe(0)
    } finally {
      stop()
    }
  })

  it('勾选读取包含折叠节点及重复 key，跟随原地编辑、排序和整体替换', () => {
    const data = ref<TreeNode[]>([
      { id: 1, label: 'A', children: [{ id: '1', label: 'B' }] },
      { id: 1, label: 'C' }
    ])
    const tree = useTree({ data })
    const labels = () => tree.getCheckedNodes().map((node) => node.label)
    tree.checkedKeys.value = new Set(['1', 1, 'missing'])
    expect(labels()).toEqual(['A', 'B', 'C'])
    data.value[0].children![0].id = 2
    expect(labels()).toEqual(['A', 'C'])
    data.value[0].children!.push({ id: '1', label: 'D' })
    data.value.reverse()
    expect(labels()).toEqual(['C', 'A', 'D'])
    tree.checkedKeys.value.delete(1)
    expect(labels()).toEqual(['D'])
    data.value = [{ id: '1', label: 'E' }]
    expect(labels()).toEqual(['E'])
    tree.checkedKeys.value.clear()
    expect(labels()).toEqual([])
  })

  it('浅引用的原始数据允许在读取前原地更新', () => {
    const data = shallowRef(Array.from({ length: 4 }, (_, id) => ({ id: id + 1, label: String(id) })))
    const tree = useTree({ data })
    tree.toggleCheck(1)
    expect(tree.getCheckedNodes()).toHaveLength(1)
    expect(tree.getCheckedNodes()).toHaveLength(1)
    data.value[0].id = 2
    expect(tree.getCheckedNodes()).toEqual([])
  })

  it('空的原始和浅响应子数组原地添加节点后仍可读取', () => {
    for (const wrap of [markRaw, shallowReactive]) {
      const raw: TreeNode[] = []
      const data = ref<TreeNode[]>([
        { id: 0, label: 'root', children: wrap(raw) },
        { id: 1, label: 'a' },
        { id: 2, label: 'b' }
      ])
      const tree = useTree({ data })
      tree.toggleCheck(99)
      expect(tree.getCheckedNodes()).toEqual([])
      expect(tree.getCheckedNodes()).toEqual([])
      raw.push({ id: 99, label: 'new' })
      expect(tree.getCheckedNodes().map((node) => node.label)).toEqual(['new'])
    }
  })

  it('手动触发数据引用时重新读取已经建立的索引', () => {
    const raw = Array.from({ length: 5 }, (_, id) => ({ id, label: String(id) }))
    const data = ref(raw)
    const tree = useTree({ data })
    tree.toggleCheck(4)
    expect(tree.getCheckedNodes()).toHaveLength(1)
    expect(tree.getCheckedNodes()).toHaveLength(1)
    raw.pop()
    triggerRef(data)
    expect(tree.getCheckedNodes()).toEqual([])
  })

  it('原始对象绕过响应式代理交换 key 后返回新的命中节点', () => {
    const raw = [
      { id: 1, label: 'A' },
      { id: 2, label: 'B' },
      { id: 3, label: 'C' }
    ]
    const tree = useTree({ data: ref([...raw]) })
    tree.toggleCheck(1)
    expect(tree.getCheckedNodes()[0].label).toBe('A')
    expect(tree.getCheckedNodes()[0].label).toBe('A')
    raw[0].id = 4
    raw[1].id = 1
    expect(tree.getCheckedNodes().map((node) => node.label)).toEqual(['B'])
  })

  const rawEdits: [string, (children: TreeNode[]) => void, string[]][] = [
    [
      '补上缺项',
      (nodes) => {
        nodes[2].id = 99
      },
      ['0', '1', '2']
    ],
    [
      '重复 key',
      (nodes) => {
        nodes[3].id = 0
      },
      ['0', '1', '3']
    ],
    ['换序', (nodes) => nodes.reverse(), ['1', '0']],
    ['删除', (nodes) => nodes.shift(), ['1']],
    [
      '同 key 替换',
      (nodes) => {
        nodes[0] = { id: 0, label: 'new' }
      },
      ['new', '1']
    ],
    ['空数组追加', (nodes) => nodes[4].children!.push({ id: 99, label: 'new' }), ['0', '1', 'new']],
    [
      '新增子树',
      (nodes) => {
        nodes[3].children = [{ id: 99, label: 'nested' }]
      },
      ['0', '1', 'nested']
    ]
  ]
  it.each(rawEdits)('绕过代理%s后，摘要重算与直接读取保持一致', (_, change, expected) => {
    const raw: TreeNode[] = Array.from({ length: 8 }, (_, id) => ({ id, label: String(id) }))
    raw[4].children = []
    const tree = useTree({ data: ref([{ id: 8, label: 'group', children: raw }]) })
    const read = () => tree.getCheckedNodes().map((node) => node.label)
    let labels: string[] = []
    const stop = watchSyncEffect(() => {
      labels = read()
    })
    try {
      tree.checkedKeys.value = new Set([0, 1, 99])
      tree.checkedKeys.value = new Set([1, 0, 99])
      expect(labels).toEqual(['0', '1'])
      change(raw)
      tree.checkedKeys.value = new Set([0, 1, 99])
      expect(labels).toEqual(expected)
      expect(read()).toEqual(expected)
    } finally {
      stop()
    }
  })

  it.each(['id', 'children'])('外部 %s getter 变化时每次读取只求值一次', (field) => {
    let key = 1
    let reads = 0
    const dynamic = {
      get id() {
        reads++
        return key
      },
      label: 'A'
    }
    const branch = {
      id: 0,
      get children() {
        reads++
        return [{ id: key, label: 'A' }]
      },
      label: 'root'
    }
    const data = ref([field === 'id' ? dynamic : branch, { id: 2, label: 'B' }, { id: 3, label: 'C' }])
    const tree = useTree({ data })
    tree.toggleCheck(1)
    expect(tree.getCheckedNodes()).toHaveLength(1)
    expect(tree.getCheckedNodes()).toHaveLength(1)
    key = 4
    expect(tree.getCheckedNodes()).toEqual([])
    expect(reads).toBe(3)
  })

  it('全选、稀疏选择、重排、替换和修改 key 后保持遍历顺序', () => {
    const data = ref(Array.from({ length: 256 }, (_, id) => ({ id, label: String(id) })))
    const tree = useTree({ data })
    const ids = () => tree.getCheckedNodes().map((node) => node.id)
    tree.checkedKeys.value = new Set([200, 1])
    expect(ids()).toEqual([1, 200])
    expect(ids()).toEqual([1, 200])
    data.value.reverse()
    data.value[0].id = 1
    expect(ids()).toEqual([1, 200, 1])
    tree.checkedKeys.value = new Set(data.value.map((node) => node.id).reverse())
    expect(ids()).toEqual(data.value.map((node) => node.id))
    data.value = [{ id: 200, label: 'replacement' }]
    expect(tree.getCheckedNodes()[0]).toBe(data.value[0])
  })

  it('自动解包的自定义 ref 即使没有主动通知也使用当前 key', () => {
    let current = 1
    const id = customRef<number>(() => ({
      get: () => current,
      set: (value) => {
        current = value
      }
    }))
    const data = ref([
      { id, label: 'A' },
      { id: 2, label: 'B' },
      { id: 3, label: 'C' }
    ])
    const tree = useTree({ data })
    tree.toggleCheck(1)
    expect(tree.getCheckedNodes()).toHaveLength(1)
    expect(tree.getCheckedNodes()).toHaveLength(1)
    id.value = 4
    expect(tree.getCheckedNodes()).toEqual([])
  })

  it('全选摘要响应集合的原地增删和清空，不逐节点订阅集合成员', () => {
    const data = ref(Array.from({ length: 64 }, (_, id) => ({ id, label: String(id) })))
    const tree = useTree({ data })
    tree.checkedKeys.value = new Set(data.value.map((node) => node.id))
    const keys = tree.checkedKeys.value
    const counts: number[] = []
    let subscriptions = 0
    const stop = watchSyncEffect(
      () => {
        counts.push(tree.getCheckedNodes().length)
      },
      {
        onTrack({ target, type }) {
          if (target === toRaw(keys) && type === 'has') subscriptions++
        }
      }
    )
    keys.delete(1)
    keys.add(1)
    keys.clear()
    keys.add(2)
    stop()
    expect(counts).toEqual([64, 63, 64, 0, 1])
    expect(subscriptions).toBeLessThan(10)
  })

  it('写入时复制整棵树，按深度优先顺序修改第一个匹配项', () => {
    const original = [
      { id: 0, label: 'root', sub: [{ id: 1, label: 'first' }] },
      { id: 1, label: 'second', sub: [] }
    ]
    const data = ref<TreeNode[]>(original)
    const tree = useTree({ data, childrenField: 'sub' })
    tree.updateNode(1, { label: 'changed' })
    expect(data.value[0].sub[0].label).toBe('changed')
    expect(data.value[1].label).toBe('second')
    expect(original[0].sub[0].label).toBe('first')
    expect(toRaw(data.value[1].sub)).not.toBe(original[1].sub)
    const child = { id: 2, label: 'new' }
    tree.appendNode(1, child)
    expect(toRaw(data.value[0].sub[0].sub[0])).toBe(child)
    const replacement = [{ id: 3, label: 'loaded' }]
    tree.loadChildren(1, replacement)
    expect(toRaw(data.value[0].sub[0].sub)).toBe(replacement)
    tree.removeNode(1)
    expect(data.value[0].sub).toEqual([])
    expect(data.value[1].id).toBe(1)
    tree.appendNode(null, child)
    expect(toRaw(data.value[2])).toBe(child)
    const previous = data.value
    tree.loadChildren(99, [])
    expect(data.value).not.toBe(previous)
    expect(data.value).toEqual(previous)
    expect(tree.getExpandedKeys()).toEqual([1, 99])
  })

  it('仅追加操作将 null 视作根，缺少 key 的删除不影响末项', () => {
    const data = ref([{ id: 1, label: 'A' }])
    const tree = useTree({ data })
    Reflect.apply(tree.removeNode, undefined, [null])
    expect(data.value).toEqual([{ id: 1, label: 'A' }])
  })

  it('深树的查找、展开、折叠过滤与写入不依赖调用栈深度', () => {
    let nodes: TreeNode[] = [{ id: 0, label: 'target' }]
    for (let i = 1; i <= 6000; i++) nodes = [{ id: i, label: 'parent', children: nodes }]
    const tree = useTree({ data: ref(nodes) })
    tree.filterNodes('target')
    expect(tree.flatNodes.value).toHaveLength(6001)
    tree.collapseAll()
    expect(tree.flatNodes.value[0].visible).toBe(true)
    tree.expandAll()
    tree.toggleCheck(0)
    expect(tree.getCheckedNodes()[0].label).toBe('target')
    expect(tree.getCheckedNodes()[0].label).toBe('target')
    tree.updateNode(0, { label: 'updated' })
    expect(tree.flatNodes.value[0].visible).toBe(false)
    expect(tree.getCheckedNodes()[0].label).toBe('updated')
  })

  it('拒绝循环引用但允许多个分支复用同一子数组', () => {
    const shared = [{ id: 2, label: 'shared' }]
    const data = ref<TreeNode[]>([
      { id: 0, label: 'A', children: shared },
      { id: 1, label: 'B', children: shared }
    ])
    const tree = useTree({ data })
    tree.expandAll()
    expect(tree.flatNodes.value.map((row) => row.node.id)).toEqual([0, 2, 1, 2])
    data.value[0].children = data.value
    expect(() => tree.expandAll()).toThrow(RangeError)
  })
})
