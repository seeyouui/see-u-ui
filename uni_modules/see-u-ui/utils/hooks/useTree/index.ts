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
  return createTree(options)
}

/** 虚拟窗口按需补齐行状态，独立使用 useTree 时仍返回完整的节点快照。 */
export function useTreeView(options: UseTreeOptions, isVirtual: () => boolean) {
  const tree = createTree(options, isVirtual)
  const { keyField = 'id', childrenField = 'children', isLazy } = options
  const visibleFlatNodes = computed(() => tree.flatNodes.value.filter((row) => row.visible))
  const isVirtualChecked = (row: FlatNode) => tree.checkedKeys.value.has(row.node[keyField])
  const projectVirtualRow = (row: FlatNode): FlatNode => {
    const key = row.node[keyField]
    const result = { ...row, checked: tree.checkedKeys.value.has(key), expanded: tree.expandedKeys.value.has(key) }
    if (isLazy && !(childrenField in row.node)) {
      result.isLeaf = row.node.isLeaf === true
      result.hasChildren = !result.isLeaf
    }
    return result
  }
  return { ...tree, visibleFlatNodes, isVirtualChecked, projectVirtualRow }
}

function createTree(options: UseTreeOptions, isVirtual?: () => boolean): UseTreeReturn {
  const { data, keyField = 'id', labelField = 'label', childrenField = 'children', isLazy = false } = options

  const expandedKeys = ref(new Set<string | number>())
  const checkedKeys = ref(new Set<string | number>())
  const selectedKey = ref<string | number | null>(null)
  const filterQuery = ref('')
  const loadingKeys = ref(new Set<string | number>())

  type Key = string | number
  type Visit = (node: TreeNode, children: TreeNode[], level: number) => 'skip' | 'stop' | void
  const empty: TreeNode[] = []
  const deep = (value: object) => isReactive(value) && !isShallow(value)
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

  /** 原始数组和字段还可能在 Vue 代理之外被改写。核对时不重复建立逐节点的响应式依赖。 */
  const snapshot = (view = false) => {
    type Shape = { children?: TreeNode[]; leaf?: boolean; count?: number }
    const branches: { nodes: TreeNode[]; list: TreeNode[]; order: TreeNode[]; raw: TreeNode[]; keys: Key[]; shape: Shape[] }[] = []
    const remember = (nodes: TreeNode[]) => {
      const list = toRaw(nodes)
      let order: TreeNode[]
      try {
        order = list.slice()
      } catch {
        // 仅接受特定接收者的访问器交给正常遍历。
        return false
      }
      const keys: Key[] = []
      const shape: Shape[] = []
      let raw = order
      for (let i = 0; i < order.length; i++) {
        const node = toRaw(order[i])
        if (node == null || typeof node !== 'object') return false
        if (node !== order[i]) {
          if (raw === order) raw = order.slice()
          raw[i] = node
        }
        // 无子树的节点不影响可见范围。虚拟窗口只需在渲染时补齐本行状态。
        if (view && !(childrenField in node)) continue
        const key = Object.getOwnPropertyDescriptor(node, keyField)?.value
        const children = Object.getOwnPropertyDescriptor(node, childrenField)
        // getter、自动解包的 ref 和继承字段由正常遍历求值。
        if (typeof key !== 'string' && typeof key !== 'number') return false
        if (children ? !('value' in children) : childrenField in node) return false
        if (children?.value != null && !Array.isArray(children.value)) return false
        const leaf = view && children ? Object.getOwnPropertyDescriptor(node, 'isLeaf') : undefined
        if (view && children && (leaf ? !('value' in leaf) || typeof leaf.value === 'object' : 'isLeaf' in node)) return false
        keys[i] = key
        if (children) shape[i] = { children: children?.value, leaf: leaf?.value, count: view ? children?.value?.length : undefined }
      }
      branches.push({ nodes, list, order, raw, keys, shape })
      return true
    }
    const sameField = (node: TreeNode, field: string, value: unknown) => {
      const prop = Object.getOwnPropertyDescriptor(node, field)
      return prop ? 'value' in prop && prop.value === value : value === undefined && !(field in node)
    }
    const current = () => {
      for (let j = 0; j < branches.length; j++) {
        const { nodes, list, order, raw, keys, shape } = branches[j]
        if (list.length !== order.length) return false
        // 原数组槽位也可能成为访问器，分别核对普通读取与代理接收者。
        const sameRow = (i: number) => {
          try {
            return list[i] === order[i] && (nodes === list || Reflect.get(list, i, nodes) === order[i])
          } catch {
            return false
          }
        }
        if (view && !shape.length) {
          for (let i = 0; i < list.length; i++) {
            if (!sameRow(i) || childrenField in raw[i]) return false
          }
          continue
        }
        for (let i = 0; i < list.length; i++) {
          const node = raw[i]
          const saved = shape[i]
          if (!sameRow(i)) return false
          if (view && !saved) {
            if (childrenField in node) return false
            continue
          }
          if (Object.getOwnPropertyDescriptor(node, keyField)?.value !== keys[i] || !sameField(node, childrenField, saved?.children)) return false
          if (view && saved && (!sameField(node, 'isLeaf', saved?.leaf) || saved?.children?.length !== saved?.count)) return false
        }
      }
      return true
    }
    return { remember, current }
  }

  /** 展开分支只访问一次，命中时标记尚未可见的祖先。折叠分支只查到首个匹配。 */
  const flatten = (virtual: boolean) => {
    const result: FlatNode[] = []
    const parents: FlatNode[] = []
    const parentKeys: Key[] = []
    const query = filterQuery.value ? filterQuery.value.toLowerCase() : ''
    const expanded = expandedKeys.value
    const root = data.value || []
    const checked = virtual ? null : checkedKeys.value
    let view = !checked && !query ? snapshot(true) : null
    if (view && !view.remember(root)) view = null
    const loading = loadingKeys.value.size ? loadingKeys.value : null
    traverse(root, (node, children, level) => {
      const key = getNodeKey(node)
      const row: FlatNode = {
        node,
        level,
        parentKey: level ? parentKeys[level - 1] : null,
        expanded: expanded.has(key),
        isLeaf: node.isLeaf === true || (children.length === 0 && !isLazy),
        hasChildren: children.length > 0 || (isLazy && node.isLeaf !== true),
        visible: !query || matches(node, query),
        checked: checked?.has(key) ?? false,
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
      if (view && children !== empty && !view.remember(children)) view = null
      parents[level] = row
      parentKeys[level] = key
    })
    // 搜索涉及折叠分支，动态属性也可能在勾选时变化，保留原来的完整遍历。
    if (!checked && !view) void checkedKeys.value
    return { rows: result, current: view?.current }
  }

  // 勾选状态只使外层计算失效，避免 Vue 逐个检查内层结构的所有节点依赖。
  const structure = computed(() => flatten(isVirtual?.() ?? false))
  const flatNodes = computed(() => {
    const { rows, current } = structure.value
    if (!current) return rows
    // 事件回调可同步调用 scrollToNode。此时也要能看到保留原始对象绕过代理的写入。
    void checkedKeys.value
    return current() ? rows : flatten(false).rows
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
    if (isShallow(data) || !deep(root)) return null
    const entries = new Map<Key, Entry>()
    const { remember, current } = snapshot()
    if (!remember(root)) return null
    const valid = traverse(root, (node, children) => {
      if (!deep(node) || (children !== empty && (!deep(children) || !remember(children)))) return 'stop'
      const key = getNodeKey(node)
      if (entries.has(key)) return 'stop'
      entries.set(key, { node, order: entries.size })
    })
    if (!valid) return null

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
