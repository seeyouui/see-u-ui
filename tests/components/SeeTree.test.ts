import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { mountWithProps } from '../mountWithProps'
import { h, isReactive, markRaw, nextTick, reactive, ref, shallowReactive } from 'vue'
import SeeTree from '../../uni_modules/see-u-ui/components/see-tree/see-tree.vue'

const mockTreeData = [
  {
    id: 1,
    label: '节点1',
    children: [
      { id: 11, label: '节点1-1' },
      { id: 12, label: '节点1-2' }
    ]
  },
  {
    id: 2,
    label: '节点2',
    children: [
      {
        id: 21,
        label: '节点2-1',
        children: [{ id: 211, label: '节点2-1-1' }]
      }
    ]
  },
  { id: 3, label: '节点3' }
]

describe('SeeTree', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('基础渲染', () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    expect(wrapper.find('.see-tree').exists()).toBe(true)
  })

  it('渲染根节点', () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    expect(wrapper.text()).toContain('节点1')
    expect(wrapper.text()).toContain('节点2')
    expect(wrapper.text()).toContain('节点3')
  })

  it('渲染节点数量', () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    // 根节点 3 个
    expect(wrapper.findAll('.see-tree__node').length).toBe(3)
  })

  it('点击节点触发展开', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    await wrapper.findAll('.see-tree__node')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    // 展开后应该显示子节点
    expect(wrapper.text()).toContain('节点1-1')
  })

  it('再次点击节点触发折叠', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    // 展开
    await wrapper.findAll('.see-tree__node')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('节点1-1')
    // 折叠
    await wrapper.findAll('.see-tree__node')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).not.toContain('节点1-1')
  })

  it('多层嵌套展开', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    // 展开节点2
    await wrapper.findAll('.see-tree__node')[1].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('节点2-1')
    // 展开节点2-1
    const nodes = wrapper.findAll('.see-tree__node')
    const node21 = nodes.find((n) => n.text().includes('节点2-1'))
    if (node21) {
      await node21.trigger('tap')
      await wrapper.vm.$nextTick()
      expect(wrapper.text()).toContain('节点2-1-1')
    }
  })

  it('叶子节点无展开图标', () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    // 节点3 是叶子节点
    const node3 = wrapper.findAll('.see-tree__node')[2]
    expect(node3.find('.see-tree__expand-icon-text').exists()).toBe(false)
  })

  it('isCheckable 显示复选框', () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData, isCheckable: true })
    expect(wrapper.find('.see-tree__checkbox').exists()).toBe(true)
  })

  it('点击复选框切换选中', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData, isCheckable: true })
    await wrapper.find('.see-tree__checkbox').trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.see-tree__checkbox--checked').exists()).toBe(true)
  })

  it('isFilterable 显示搜索框', () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData, isFilterable: true })
    expect(wrapper.find('.see-tree__search').exists()).toBe(true)
  })

  it('空数据显示', () => {
    const wrapper = mountWithProps(SeeTree, { data: [], emptyText: '无数据' })
    expect(wrapper.find('.see-tree__empty').exists()).toBe(true)
    expect(wrapper.text()).toContain('无数据')
  })

  it('空数据默认文字', () => {
    const wrapper = mountWithProps(SeeTree, { data: [] })
    expect(wrapper.text()).toContain(process.env.UNI_PLATFORM === 'H5' ? 'No Data' : '暂无数据')
  })

  it('自定义 emptyText', () => {
    const wrapper = mountWithProps(SeeTree, { data: [], emptyText: '没有内容' })
    expect(wrapper.text()).toContain('没有内容')
  })

  it('禁用节点不响应点击', async () => {
    const disabledData = [
      { id: 1, label: '可用', children: [{ id: 11, label: '子节点' }] },
      { id: 2, label: '禁用', isDisabled: true }
    ]
    const wrapper = mountWithProps(SeeTree, { data: disabledData })
    await wrapper.findAll('.see-tree__node')[1].trigger('tap')
    await wrapper.vm.$nextTick()
    // 禁用节点不应展开
    expect(wrapper.findAll('.see-tree__node').length).toBe(2)
  })

  it('单节点场景', () => {
    const wrapper = mountWithProps(SeeTree, { data: [{ id: 1, label: '唯一节点' }] })
    expect(wrapper.findAll('.see-tree__node').length).toBe(1)
    expect(wrapper.text()).toContain('唯一节点')
  })

  it('expose.expandAll 可展开所有节点', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    ;(wrapper.vm as any).expandAll()
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('节点1-1')
    expect(wrapper.text()).toContain('节点2-1')
  })

  it('expose.collapseAll 可折叠所有节点', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    ;(wrapper.vm as any).expandAll()
    await wrapper.vm.$nextTick()
    ;(wrapper.vm as any).collapseAll()
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).not.toContain('节点1-1')
  })

  it('expose.getCheckedNodes 返回选中节点', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData, isCheckable: true })
    await wrapper.find('.see-tree__checkbox').trigger('tap')
    await wrapper.vm.$nextTick()
    const checked = (wrapper.vm as any).getCheckedNodes()
    expect(checked.length).toBeGreaterThan(0)
  })

  it('expose.appendNode 可添加节点', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    ;(wrapper.vm as any).appendNode(1, { id: 13, label: '节点1-3' })
    await wrapper.vm.$nextTick()
    // 展开节点1
    await wrapper.findAll('.see-tree__node')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('节点1-3')
  })

  it('expose.removeNode 可移除节点', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    ;(wrapper.vm as any).removeNode(3)
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).not.toContain('节点3')
  })

  it('expose.updateNode 可更新节点', async () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData })
    // updateNode 不应抛出错误
    expect(() => {
      ;(wrapper.vm as any).updateNode(3, { label: '新节点3' })
    }).not.toThrow()
  })

  it('节点缩进随层级增加', () => {
    const wrapper = mountWithProps(SeeTree, { data: mockTreeData, indent: 20 })
    const nodes = wrapper.findAll('.see-tree__node')
    // 根节点应有基础缩进
    expect(nodes[0].attributes('style')).toContain('padding-left')
  })

  it('大量节点渲染', () => {
    const largeData = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      label: `节点${i}`,
      children: Array.from({ length: 10 }, (_, j) => ({
        id: i * 100 + j,
        label: `节点${i}-${j}`
      }))
    }))
    const wrapper = mountWithProps(SeeTree, { data: largeData })
    // 100 个根节点
    expect(wrapper.findAll('.see-tree__node').length).toBe(100)
  })

  it('isVirtual 默认关闭时全量渲染展开节点', async () => {
    const data = Array.from({ length: 5 }, (_, i) => ({
      id: 'r' + i,
      label: 'R' + i,
      children: Array.from({ length: 10 }, (_, j) => ({ id: 'r' + i + '-' + j, label: 'C' + j }))
    }))
    const wrapper = mountWithProps(SeeTree, { data })
    ;(wrapper.vm as any).expandAll()
    await nextTick()
    expect(wrapper.findAll('.see-tree__node').length).toBe(55)
    expect(wrapper.find('.see-tree__virtual-track').exists()).toBe(false)
  })

  it('isVirtual 开启时窗口化节点', async () => {
    const data = Array.from({ length: 8 }, (_, i) => ({
      id: 'r' + i,
      label: 'R' + i,
      children: Array.from({ length: 20 }, (_, j) => ({ id: 'r' + i + '-' + j, label: 'C' + j }))
    }))
    const wrapper = mountWithProps(SeeTree, { data, isVirtual: true, virtualHeight: 400, nodeHeight: 44 })
    ;(wrapper.vm as any).expandAll()
    await nextTick()
    const nodes = wrapper.findAll('.see-tree__node').length
    expect(nodes).toBeGreaterThan(0)
    expect(nodes).toBeLessThan(40)
    expect(wrapper.find('.see-tree__virtual-track').exists()).toBe(true)
  })

  it('虚拟树勾选和父级回填只读取窗口内的勾选状态，滚动后仍能显示最新值', async () => {
    let reads = 0
    const data = Array.from({ length: 200 }, (_, id) => ({ id, label: String(id) }))
    data[199] = new Proxy(data[199], {
      get(row, field, receiver) {
        if (field === 'id' && isReactive(receiver)) reads++
        return Reflect.get(row, field, receiver)
      }
    })
    const wrapper = mountWithProps(SeeTree, {
      data,
      isVirtual: true,
      isCheckable: true,
      modelValue: [199],
      'onUpdate:modelValue': (modelValue) => wrapper.setProps({ modelValue })
    })
    expect(reads).toBeGreaterThan(0)
    reads = 0
    const box = wrapper.get('.see-tree__checkbox')
    const sibling = wrapper.findAll('.see-tree__node')[1].element as HTMLElement
    const writeHeight = vi.spyOn(sibling.style, 'height', 'set')
    try {
      await box.trigger('tap')
      expect(writeHeight).not.toHaveBeenCalled()
    } finally {
      writeHeight.mockRestore()
    }
    expect(wrapper.props('modelValue')).toEqual([199, 0])
    expect(wrapper.emitted('onCheckChange')![0]).toEqual([[199, 0], data[0]])
    expect(box.text()).toBe('✓')
    await wrapper.setProps({ modelValue: [199] })
    expect(box.text()).toBe('')
    expect(reads).toBe(0)
    wrapper.vm.scrollToNode(199)
    await nextTick()
    await nextTick()
    expect(wrapper.get('.see-tree__checkbox--checked').element.parentElement?.textContent).toContain('199')
    wrapper.unmount()
  })

  it.each(['plain', 'shallow', 'marked', 'frozen', 'rawChildren', 'retained', 'appended'])(
    '虚拟树勾选和回填时重新读取绕过代理的子树 (%s)',
    async (kind) => {
      const parent = { id: 1, label: '根', children: [{ id: 2, label: '叶' }] }
      if (kind === 'marked') markRaw(parent)
      if (kind === 'frozen') Object.freeze(parent)
      if (kind === 'rawChildren') markRaw(parent.children)
      const data = kind === 'plain' ? [parent] : kind === 'shallow' ? shallowReactive([parent]) : reactive(kind === 'appended' ? [] : [parent])
      const model = ref<number[]>([])
      const wrapper = mount(() => h(SeeTree, { data, isVirtual: true, isCheckable: true, modelValue: model.value }))
      if (kind === 'appended') {
        wrapper.getComponent(SeeTree).vm.appendNode(null, parent)
        await nextTick()
      }
      await wrapper.get('.see-tree__expand-icon').trigger('tap')
      parent.children.push({ id: 3, label: '新叶' })
      await wrapper.get('.see-tree__checkbox').trigger('tap')
      expect(wrapper.text()).toContain('新叶')
      parent.children.push({ id: 4, label: '末叶' })
      model.value = [4]
      await nextTick()
      expect(wrapper.get('.see-tree__checkbox--checked').element.parentElement?.textContent).toContain('末叶')
      wrapper.unmount()
    }
  )

  it('虚拟树响应原对象上新增的主键和子树访问器', async () => {
    const leaf = { id: 2, label: '叶' }
    const data = reactive([{ id: 1, label: '根', children: [leaf] }])
    const wrapper = mountWithProps(SeeTree, { data, isVirtual: true, isCheckable: true })
    wrapper.vm.setExpandedKeys([1, 3])
    await nextTick()
    Object.defineProperty(leaf, 'id', {
      get() {
        return isReactive(this) ? 3 : 2
      }
    })
    await wrapper.setProps({ modelValue: [3] })
    expect(wrapper.findAll('.see-tree__node')[1].classes()).toContain('see-tree__node--expanded')
    const children = [{ id: 4, label: '孙节点' }]
    Object.defineProperty(leaf, 'children', {
      get() {
        return isReactive(this) ? children : undefined
      }
    })
    await wrapper.get('.see-tree__checkbox').trigger('tap')
    expect(wrapper.text()).toContain('孙节点')
    wrapper.unmount()
  })

  it('已建立的勾选索引能发现新访问器返回的匹配节点', () => {
    const data = Array.from({ length: 5 }, (_, id) => ({ id, label: String(id) }))
    const wrapper = mountWithProps(SeeTree, { data, isVirtual: true, isCheckable: true, modelValue: [9] })
    const read = () => wrapper.vm.getCheckedNodes().map((node) => node.label)
    expect(read()).toEqual([])
    expect(read()).toEqual([])
    Object.defineProperty(data[3], 'id', {
      get() {
        return isReactive(this) ? 9 : 3
      }
    })
    expect(read()).toEqual(['3'])
    wrapper.unmount()
  })

  it('更新缩进或相邻标签时，虚拟树按原对象上的最新主键刷新勾选状态', async () => {
    const children = Array.from({ length: 140 }, (_, id) => ({ id, label: String(id) }))
    const data = reactive([{ id: -1, label: '根', children }])
    const wrapper = mountWithProps(SeeTree, { data, isVirtual: true, isCheckable: true, modelValue: [5] })
    wrapper.vm.expandAll()
    await nextTick()
    const checked = () => wrapper.find('.see-tree__checkbox--checked').exists()
    expect(checked()).toBe(true)
    children[5].id = 800
    await wrapper.setProps({ indent: 32 })
    expect(checked()).toBe(false)
    children[5].id = 5
    data[0].children[0].label = '同级'
    await nextTick()
    expect(checked()).toBe(true)
    wrapper.unmount()
  })

  it('勾选后重新读取带访问器的子数组槽位', async () => {
    const leaf = { id: 2, label: '旧叶' }
    const added = { id: 3, label: '新叶' }
    const children = [leaf]
    const data = reactive([{ id: 1, label: '父节点', children }])
    const wrapper = mountWithProps(SeeTree, { data, isVirtual: true, isCheckable: true })
    wrapper.vm.expandAll()
    await nextTick()
    Object.defineProperty(children, 0, {
      get() {
        return isReactive(this) ? added : leaf
      }
    })
    await wrapper.get('.see-tree__checkbox').trigger('tap')
    const current = Array.from(data[0].children)[0]
    expect(wrapper.text()).toContain(current.label)
    wrapper.unmount()
  })

  it('勾选事件中可立即滚动到新加入虚拟树的子节点', async () => {
    const children = Array.from({ length: 100 }, (_, id) => ({ id, label: String(id) }))
    const data = [{ id: -1, label: '根', children }]
    const wrapper = mountWithProps(SeeTree, { data, isVirtual: true, isCheckable: true, onOnCheckChange: () => wrapper.vm.scrollToNode(100) })
    wrapper.vm.expandAll()
    await nextTick()
    children.push({ id: 100, label: '末叶' })
    await wrapper.get('.see-tree__checkbox').trigger('tap')
    await nextTick()
    expect(wrapper.text()).toContain('末叶')
    wrapper.unmount()
  })

  it('虚拟树使用自定义主键，响应原地改键、禁用和模式切换', async () => {
    const data = reactive([{ id: 0, code: '0', label: 'A', isDisabled: true }])
    const wrapper = mountWithProps(SeeTree, { data, keyField: 'code', modelValue: [0], isVirtual: true, isCheckable: true })
    const checked = () => wrapper.findAll('.see-tree__checkbox--checked').length
    expect(checked()).toBe(0)
    await wrapper.get('.see-tree__checkbox').trigger('tap')
    expect(wrapper.emitted('onCheckChange')).toBeUndefined()
    await wrapper.setProps({ modelValue: ['a'] })
    data[0].code = 'a'
    await nextTick()
    expect(checked()).toBe(1)
    data[0].label = 'B'
    data[0].isDisabled = false
    await nextTick()
    expect(wrapper.get('.see-tree__label').text()).toBe('B')
    expect(wrapper.get('.see-tree__node').classes()).not.toContain('see-tree__node--disabled')
    await wrapper.setProps({ isCheckable: false, nodeHeight: 56 })
    expect(wrapper.find('.see-tree__checkbox').exists()).toBe(false)
    expect(wrapper.get('.see-tree__node').attributes('style')).toContain('height: 56px')
    await wrapper.setProps({ isCheckable: true })
    await wrapper.setProps({ isVirtual: false })
    expect(checked()).toBe(1)
    data[0].code = 'b'
    await wrapper.setProps({ isVirtual: true })
    expect(checked()).toBe(0)
    wrapper.unmount()
  })
})
