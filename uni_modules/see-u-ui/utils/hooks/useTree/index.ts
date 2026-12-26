import { ref, computed, isReactive, isShallow, toRaw, type ComputedRef, type Ref } from 'vue'

/**
 * 树节点
 */
export interface TreeNode {
  id: string | number
  label: string
  children?: TreeNode[]
  isDisabled?: boolean
  isLeaf?: boolean
  icon?: string
  [key: string]: any
}

/**
 * 扁平化节点
 */
export interface FlatNode {
  node: TreeNode
  level: number
  parentKey: string | number | null
  expanded: boolean
  isLeaf: boolean
  hasChildren: boolean
  visible: boolean
  checked: boolean
  indeterminate: boolean
  loading: boolean
}

/**
 * useTree 配置
 */
export interface UseTreeOptions {
  data: ReturnType<typeof ref<TreeNode[]>>
  checkedKeys?: ReturnType<typeof ref<(string | number)[]>>
  expandedKeys?: ReturnType<typeof ref<(string | number)[]>>
  keyField?: string
  labelField?: string
  childrenField?: string
  selectMode?: 'single' | 'multiple' | 'check-cascade'
  isLazy?: boolean
}

/**
 * useTree 返回值
 */
export interface UseTreeReturn {
  flatNodes: ComputedRef<FlatNode[]>
  expandedKeys: Ref<Set<string | number>>
  checkedKeys: Ref<Set<string | number>>
  selectedKey: Ref<string | number | null>
  toggleExpand: (key: string | number) => void
  toggleCheck: (key: string | number) => void
  selectNode: (key: string | number) => void
  expandAll: () => void
  collapseAll: () => void
  filterNodes: (query: string) => void
  loadChildren: (key: string | number, children: TreeNode[]) => void
  getCheckedNodes: () => TreeNode[]
  getExpandedKeys: () => (string | number)[]
  setExpandedKeys: (keys: (string | number)[]) => void
  appendNode: (parentKey: string | number | null, node: TreeNode) => void
  removeNode: (key: string | number) => void
  updateNode: (key: string | number, data: Partial<TreeNode>) => void
}

/**
 * 树形数据管理 Hook
 * @description 提供树形数据的扁平化、展开/折叠、选中/级联、搜索过滤、懒加载等功能
 * @param options 配置选项
 * @returns 树形数据操作方法和状态
 */
export function useTree(options: UseTreeOptions): UseTreeReturn {
  const { data, keyField = 'id', labelField = 'label', childrenField = 'children', isLazy = false } = options

  const expandedKeys = ref(new Set<string | number>())
  const checkedKeys = ref(new Set<string | number>())
  const selectedKey = ref<string | number | null>(null)
  const filterQuery = ref('')
  const loadingKeys = ref(new Set<string | number>())

  type Key = string | number
  type Visit = (node: TreeNode, children: TreeNode[], level: number) => 'skip' | 'stop' | void
  const empty: TreeNode[] = []
  const getNodeKey = (node: TreeNode): Key => node[keyField]
  const matches = (node: TreeNode, query: string) =>
    String(node[labelField] ?? '')
      .toLowerCase()
      .includes(query)

  /** 先序遍历，skip 跳过当前子树，stop 提前结束并返回 false。 */
  const traverse = (root: TreeNode[], visit: Visit): boolean => {
    const stack = [{ nodes: root, cursor: root[Symbol.iterator]() }]
    const path = new Set([root])
    while (stack.length) {
      const level = stack.length - 1
      const frame = stack[level]
      const next = frame.cursor.next()
      if (next.done) {
        path.delete(frame.nodes)
        stack.pop()
        continue
      }
      const children: TreeNode[] = next.value[childrenField] || empty
      const action = visit(next.value, children, level)
      if (action === 'stop') return false
      if (action === 'skip' || !children.length) continue
      if (path.has(children)) throw new RangeError('Circular tree data')
      path.add(children)
      stack.push({ nodes: children, cursor: children[Symbol.iterator]() })
    }
    return true
  }

  /** 展开分支只访问一次，命中时标记尚未可见的祖先。折叠分支只查到首个匹配。 */
  const flatNodes = computed(() => {
    const result: FlatNode[] = []
    const parents: FlatNode[] = []
    const parentKeys: Key[] = []
    const query = filterQuery.value ? filterQuery.value.toLowerCase() : ''
    const expanded = expandedKeys.value
    const checked = checkedKeys.value
    const loading = loadingKeys.value.size ? loadingKeys.value : null
    traverse(data.value || [], (node, children, level) => {
      const key = getNodeKey(node)
      const row: FlatNode = {
        node,
        level,
        parentKey: level ? parentKeys[level - 1] : null,
        expanded: expanded.has(key),
        isLeaf: node.isLeaf === true || (children.length === 0 && !isLazy),
        hasChildren: children.length > 0 || (isLazy && node.isLeaf !== true),
        visible: !query || matches(node, query),
        checked: checked.has(key),
        indeterminate: false,
        loading: loading?.has(key) ?? false
      }
      result.push(row)
      if (!row.visible && !row.expanded && children.length) {
        row.visible = !traverse(children, (child) => (matches(child, query) ? 'stop' : undefined))
      }
      if (query && row.visible) {
        for (let i = level - 1; i >= 0 && !parents[i].visible; i--) parents[i].visible = true
      }
      if (!row.expanded) return 'skip'
      parents[level] = row
      parentKeys[level] = key
    })
    return result
  })

  const toggle = (keys: Ref<Set<Key>>, key: Key) => {
    if (keys.value.has(key)) keys.value.delete(key)
    else keys.value.add(key)
    keys.value = new Set(keys.value)
  }

  const toggleExpand = (key: Key) => toggle(expandedKeys, key)
  const toggleCheck = (key: Key) => toggle(checkedKeys, key)

  /**
   * 选择节点（单选模式）
   */
  const selectNode = (key: string | number) => {
    selectedKey.value = key
  }

  const expandAll = () => {
    const keys = new Set<Key>()
    traverse(data.value || [], (node, children) => {
      if (children.length) keys.add(getNodeKey(node))
    })
    expandedKeys.value = keys
  }

  /**
   * 折叠所有节点
   */
  const collapseAll = () => {
    expandedKeys.value = new Set()
  }

  /**
   * 过滤节点
   * 命中项若位于折叠子树内，自动展开其所有祖先节点，使匹配项可见。
   */
  const filterNodes = (query: string) => {
    filterQuery.value = query

    const q = query ? query.toLowerCase() : ''
    if (!q) return

    // recorded 指向当前路径尚未加入集合的第一个祖先，保持父到子的插入顺序。
    const keys = new Set(expandedKeys.value)
    const ancestors: Key[] = []
    let recorded = 0
    traverse(data.value || [], (node, children, level) => {
      recorded = Math.min(recorded, level)
      if (matches(node, q)) {
        while (recorded < level) keys.add(ancestors[recorded++])
      }
      if (children.length) ancestors[level] = getNodeKey(node)
    })
    expandedKeys.value = keys
  }

  type Entry = { node: TreeNode; order: number }
  type Index = { entries: Map<Key, Entry>; current: () => boolean }
  const selections = new WeakMap<TreeNode[], { size: number; index: ComputedRef<Index | null> | null }>()

  /** 只索引深响应且 key 唯一的树，保留原始结构以识别绕过代理的写入。 */
  const buildIndex = (root: TreeNode[]): Index | null => {
    const deep = (value: object) => isReactive(value) && !isShallow(value)
    if (isShallow(data) || !deep(root)) return null
    const entries = new Map<Key, Entry>()
    const rows: { raw: TreeNode; key: Key; children: unknown }[] = []
    const branches: { list: TreeNode[]; order: TreeNode[] }[] = []
    const remember = (nodes: TreeNode[]) => {
      const list = toRaw(nodes)
      for (const item of list) {
        const raw = toRaw(item)
        const key = Object.getOwnPropertyDescriptor(raw, keyField)?.value
        const children = Object.getOwnPropertyDescriptor(raw, childrenField)
        // getter、自动解包的 ref 和继承字段由正常遍历求值。
        if (typeof key !== 'string' && typeof key !== 'number') return false
        if (children ? !('value' in children) : childrenField in raw) return false
        if (children?.value != null && !Array.isArray(children.value)) return false
        rows.push({ raw, key, children: children?.value })
      }
      branches.push({ list, order: list.slice() })
      return true
    }
    if (!remember(root)) return null
    const valid = traverse(root, (node, children) => {
      if (!deep(node) || (children !== empty && (!deep(children) || !remember(children)))) return 'stop'
      const key = getNodeKey(node)
      if (entries.has(key)) return 'stop'
      entries.set(key, { node, order: entries.size })
    })
    if (!valid) return null

    // 仅核对已命中项无法发现新增、重复或换序的 key。原始数组与字段检查不重复建立 Vue 依赖。
    const current = () => {
      for (let j = 0; j < branches.length; j++) {
        const { list, order } = branches[j]
        if (list.length !== order.length) return false
        for (let i = 0; i < list.length; i++) if (list[i] !== order[i]) return false
      }
      for (let i = 0; i < rows.length; i++) {
        const { raw, key, children } = rows[i]
        if (raw[keyField] !== key || raw[childrenField] !== children) return false
      }
      return true
    }
    return { entries, current }
  }

  const getCheckedNodes = (): TreeNode[] => {
    const checked = checkedKeys.value
    const count = checked.size
    if (!count) return []
    const root = data.value || []
    const cached = selections.get(root)
    if (cached?.index && count * 2 < cached.size) {
      const index = cached.index.value
      if (index?.current()) {
        const entries: Entry[] = []
        for (const key of checked) {
          const entry = index.entries.get(key)
          if (entry) entries.push(entry)
        }
        return entries.sort((a, b) => a.order - b.order).map((entry) => entry.node)
      }
      // 此数据源不能依赖代理失效通知。释放快照，后续直接读取，直到更换根数组。
      cached.index = null
    }

    // 首次或大批量读取直接遍历，避免索引构建和全选排序的额外开销。
    // 上方读取 size 已订阅 Set 的增删和清空，本轮只读原集合，避免逐项建立依赖。
    const keys = toRaw(checked)
    const result: TreeNode[] = []
    let size = 0
    traverse(root, (node) => {
      size++
      if (keys.has(getNodeKey(node))) result.push(node)
    })
    if (cached) cached.size = size
    else selections.set(root, { size, index: computed(() => buildIndex(data.value || [])) })
    return result
  }

  /**
   * 获取展开的 key 列表
   */
  const getExpandedKeys = (): (string | number)[] => {
    return Array.from(expandedKeys.value)
  }

  /**
   * 设置展开的 key 列表
   */
  const setExpandedKeys = (keys: (string | number)[]) => {
    expandedKeys.value = new Set(keys)
  }

  /** 复制整棵树时定位首个匹配，复制完成后再修改，保留插入对象的引用。 */
  const rootKey = Symbol('root')
  const editTree = (key: Key | typeof rootKey, edit: (siblings: TreeNode[], index: number) => void) => {
    const roots: TreeNode[] = []
    const levels = [roots]
    let target = key === rootKey ? roots : undefined
    let index = -1
    traverse(data.value || [], (node, children, level) => {
      const siblings = levels[level]
      const copy = { ...node }
      if (!target && getNodeKey(copy) === key) {
        target = siblings
        index = siblings.length
      }
      siblings.push(copy)
      if (!Array.isArray(children)) return 'skip'
      if (children !== empty) {
        levels[level + 1] = []
        copy[childrenField] = levels[level + 1]
      }
    })
    if (target) edit(target, index)
    data.value = roots
  }

  const loadChildren = (key: Key, children: TreeNode[]) => {
    loadingKeys.value.delete(key)
    loadingKeys.value = new Set(loadingKeys.value)
    editTree(key, (siblings, index) => {
      siblings[index][childrenField] = children
    })
    expandedKeys.value.add(key)
    expandedKeys.value = new Set(expandedKeys.value)
  }

  const appendNode = (parentKey: Key | null, node: TreeNode) => {
    editTree(parentKey === null ? rootKey : parentKey, (siblings, index) => {
      if (parentKey === null) siblings.push(node)
      else {
        const parent = siblings[index]
        if (!parent[childrenField]) parent[childrenField] = []
        parent[childrenField].push(node)
      }
    })
  }

  const removeNode = (key: Key) => editTree(key, (siblings, index) => siblings.splice(index, 1))
  const updateNode = (key: Key, updateData: Partial<TreeNode>) => editTree(key, (siblings, index) => Object.assign(siblings[index], updateData))

  return {
    flatNodes,
    expandedKeys,
    checkedKeys,
    selectedKey,
    toggleExpand,
    toggleCheck,
    selectNode,
    expandAll,
    collapseAll,
    filterNodes,
    loadChildren,
    getCheckedNodes,
    getExpandedKeys,
    setExpandedKeys,
    appendNode,
    removeNode,
    updateNode
  }
}
