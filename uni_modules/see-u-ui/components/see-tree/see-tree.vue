<template>
  <view class="see-tree">
    <!-- 搜索框 -->
    <view v-if="isFilterable" class="see-tree__search">
      <input class="see-tree__search-input" type="text" :placeholder="displaySearchPlaceholder" :value="searchQuery" @input="handleSearch" />
    </view>

    <!-- 默认：全量扁平节点 + v-show 过滤（保持现有行为） -->
    <scroll-view v-if="!isVirtual && flatNodes.length > 0" class="see-tree__scroll" scroll-y :style="scrollStyle">
      <view
        v-for="flatNode in flatNodes"
        v-show="flatNode.visible"
        :key="getNodeKey(flatNode.node)"
        class="see-tree__node"
        :class="nodeClass(flatNode)"
        :style="getNodeStyle(flatNode)"
        @tap="handleNodeClick(flatNode)"
      >
        <view
          class="see-tree__expand-icon"
          :class="{ 'see-tree__expand-icon--expanded': flatNode.expanded }"
          @tap.stop="handleToggleExpand(flatNode)"
        >
          <text v-if="flatNode.hasChildren" class="see-tree__expand-icon-text">
            {{ flatNode.expanded ? '▾' : '▸' }}
          </text>
          <text v-else-if="!flatNode.isLeaf" class="see-tree__expand-icon-text">▸</text>
        </view>
        <view
          v-if="isCheckable"
          class="see-tree__checkbox"
          :class="{
            'see-tree__checkbox--checked': flatNode.checked,
            'see-tree__checkbox--indeterminate': flatNode.indeterminate
          }"
          @tap.stop="handleToggleCheck(flatNode)"
        >
          <text v-if="flatNode.checked" class="see-tree__checkbox-icon">✓</text>
          <text v-else-if="flatNode.indeterminate" class="see-tree__checkbox-icon">-</text>
        </view>
        <view class="see-tree__content">
          <text class="see-tree__label">{{ getNodeLabel(flatNode.node) }}</text>
        </view>
        <text v-if="flatNode.loading" class="see-tree__loading">...</text>
      </view>
    </scroll-view>

    <!-- 可选虚拟窗口：仅渲染可视区附近的可见节点 -->
    <scroll-view
      v-else-if="isVirtual && visibleFlatNodes.length > 0"
      class="see-tree__scroll"
      scroll-y
      :style="scrollStyle"
      :scroll-top="virtualScrollTop"
      @scroll="handleVirtualScroll"
    >
      <view class="see-tree__virtual-track" :style="virtualTrackStyle">
        <view
          v-for="row in virtualRows"
          :key="getNodeKey(row.flatNode.node)"
          class="see-tree__node"
          :class="nodeClass(row.flatNode)"
          :style="getVirtualNodeStyle(row.flatNode)"
          @tap="handleNodeClick(row.flatNode)"
        >
          <view
            class="see-tree__expand-icon"
            :class="{ 'see-tree__expand-icon--expanded': row.flatNode.expanded }"
            @tap.stop="handleToggleExpand(row.flatNode)"
          >
            <text v-if="row.flatNode.hasChildren" class="see-tree__expand-icon-text">
              {{ row.flatNode.expanded ? '▾' : '▸' }}
            </text>
            <text v-else-if="!row.flatNode.isLeaf" class="see-tree__expand-icon-text">▸</text>
          </view>
          <view
            v-if="isCheckable"
            class="see-tree__checkbox"
            :class="{
              'see-tree__checkbox--checked': row.flatNode.checked,
              'see-tree__checkbox--indeterminate': row.flatNode.indeterminate
            }"
            @tap.stop="handleToggleCheck(row.flatNode)"
          >
            <text v-if="row.flatNode.checked" class="see-tree__checkbox-icon">✓</text>
            <text v-else-if="row.flatNode.indeterminate" class="see-tree__checkbox-icon">-</text>
          </view>
          <view class="see-tree__content">
            <text class="see-tree__label">{{ getNodeLabel(row.flatNode.node) }}</text>
          </view>
          <text v-if="row.flatNode.loading" class="see-tree__loading">...</text>
        </view>
      </view>
    </scroll-view>

    <!-- 空数据 -->
    <view v-else class="see-tree__empty">
      <text class="see-tree__empty-text">{{ displayEmptyText }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useI18n } from '../../locale'
import { useTree } from '../../utils/hooks/useTree'
import type { FlatNode } from '../../utils/hooks/useTree'
import { useVirtualWindow } from '../../utils/hooks/useVirtualWindow'
import type { TreeNode, SeeTreeProps, SeeTreeEmits, SeeTreeExpose } from './type'

defineOptions({ name: 'SeeTree' })

const { t } = useI18n()

/** ---------- props ---------- */
const props = withDefaults(defineProps<SeeTreeProps>(), {
  data: () => [],
  modelValue: () => [],
  selectMode: 'single',
  childrenField: 'children',
  labelField: 'label',
  keyField: 'id',
  isAccordion: false,
  isShowConnector: false,
  isCheckable: false,
  isExpandAll: false,
  isFilterable: false,
  isLazy: false,
  isVirtual: false,
  virtualHeight: 400,
  nodeHeight: 44,
  indent: 24,
  emptyText: '',
  searchPlaceholder: ''
})

/** ---------- emits ---------- */
const emit = defineEmits<SeeTreeEmits>()

/** ---------- computed ---------- */
const displayEmptyText = computed(() => props.emptyText || t('noData'))
const displaySearchPlaceholder = computed(() => props.searchPlaceholder || t('search'))

/** ---------- state ---------- */
const dataRef = ref<TreeNode[]>(props.data ? [...props.data] : [])
const searchQuery = ref('')
const virtualScrollOffset = ref(0)
const virtualScrollTop = ref(0)

watch(
  () => props.data,
  (val) => {
    dataRef.value = val ? [...val] : []
  }
)

/** ---------- useTree ---------- */
const {
  flatNodes,
  checkedKeys,
  selectedKey,
  toggleExpand,
  toggleCheck,
  selectNode,
  expandAll,
  collapseAll,
  filterNodes,
  getCheckedNodes,
  getExpandedKeys,
  setExpandedKeys,
  appendNode,
  removeNode,
  updateNode
} = useTree({
  data: dataRef,
  keyField: props.keyField,
  labelField: props.labelField,
  childrenField: props.childrenField,
  selectMode: props.selectMode,
  isLazy: props.isLazy
})

/** ---------- v-model 接线 ---------- */
let syncingFromModel = false

const applyModelValue = (val: (string | number)[]) => {
  const list = Array.isArray(val) ? val : []
  if (props.isCheckable || props.selectMode !== 'single') {
    checkedKeys.value = new Set(list)
  } else {
    selectedKey.value = list.length > 0 ? list[0] : null
  }
}

const emitModelValue = () => {
  syncingFromModel = true
  if (props.isCheckable || props.selectMode !== 'single') {
    emit('update:modelValue', Array.from(checkedKeys.value))
  } else {
    emit('update:modelValue', selectedKey.value != null ? [selectedKey.value] : [])
  }
  Promise.resolve().then(() => {
    syncingFromModel = false
  })
}

watch(
  () => props.modelValue,
  (val) => {
    if (syncingFromModel) return
    applyModelValue(val || [])
  },
  { immediate: true, deep: false }
)

/** ---------- virtual window (opt-in) ---------- */
const visibleFlatNodes = computed(() => flatNodes.value.filter((n) => n.visible))

const treeVirtual = useVirtualWindow({
  total: computed(() => (props.isVirtual ? visibleFlatNodes.value.length : 0)),
  itemSize: computed(() => props.nodeHeight),
  viewportSize: computed(() => props.virtualHeight),
  buffer: 6,
  scrollOffset: virtualScrollOffset
})

const virtualRows = computed(() => {
  if (!props.isVirtual) return [] as Array<{ flatNode: FlatNode; index: number }>
  const list = visibleFlatNodes.value
  const rows: Array<{ flatNode: FlatNode; index: number }> = []
  for (let i = treeVirtual.startIndex.value; i < treeVirtual.endIndex.value; i++) {
    const flatNode = list[i]
    if (flatNode) rows.push({ flatNode, index: i })
  }
  return rows
})

const virtualTrackStyle = computed(() => ({
  paddingTop: treeVirtual.translateOffset.value + 'px',
  minHeight: treeVirtual.totalSize.value + 'px'
}))

const scrollStyle = computed(() => {
  if (props.isVirtual) {
    return { height: `${props.virtualHeight}px` }
  }
  return {}
})

const handleVirtualScroll = (e: { detail?: { scrollTop?: number } }) => {
  if (!props.isVirtual) return
  const top = e?.detail?.scrollTop
  if (typeof top === 'number') virtualScrollOffset.value = top
}

/** ---------- methods ---------- */
const getNodeKey = (node: TreeNode): string | number => {
  return (node as any)[props.keyField]
}

const getNodeLabel = (node: TreeNode): string => {
  return (node as any)[props.labelField] || ''
}

const nodeClass = (flatNode: FlatNode) => ({
  'see-tree__node--expanded': flatNode.expanded,
  'see-tree__node--leaf': flatNode.isLeaf,
  'see-tree__node--disabled': flatNode.node.isDisabled,
  'see-tree__node--selected': selectedKey.value === getNodeKey(flatNode.node)
})

const getNodeStyle = (flatNode: FlatNode) => {
  return {
    paddingLeft: `${flatNode.level * props.indent + 16}px`
  }
}

const getVirtualNodeStyle = (flatNode: FlatNode) => {
  return {
    paddingLeft: `${flatNode.level * props.indent + 16}px`,
    height: `${props.nodeHeight}px`,
    minHeight: `${props.nodeHeight}px`
  }
}

const handleNodeClick = (flatNode: FlatNode) => {
  if (flatNode.node.isDisabled) return

  emit('onNodeClick', flatNode.node)

  if (props.selectMode === 'single') {
    selectNode(getNodeKey(flatNode.node))
    if (!props.isCheckable) emitModelValue()
  }

  if (flatNode.hasChildren && !flatNode.isLeaf) {
    toggleExpand(getNodeKey(flatNode.node))
    emit('onNodeExpand', flatNode.node, !flatNode.expanded)
  }
}

const handleToggleExpand = (flatNode: FlatNode) => {
  if (flatNode.node.isDisabled) return
  toggleExpand(getNodeKey(flatNode.node))
  emit('onNodeExpand', flatNode.node, !flatNode.expanded)
}

const handleToggleCheck = (flatNode: FlatNode) => {
  if (flatNode.node.isDisabled) return
  toggleCheck(getNodeKey(flatNode.node))
  emit('onCheckChange', Array.from(checkedKeys.value), flatNode.node)
  emitModelValue()
}

const handleSearch = (e: any) => {
  const query = e.detail?.value || e.target?.value || ''
  searchQuery.value = query
  filterNodes(query)
  emit(
    'onSearch',
    query,
    flatNodes.value.filter((n) => n.visible).map((n) => n.node)
  )
}

const scrollToNode = (key: string | number) => {
  if (!props.isVirtual) {
    // 非虚拟路径：保留原 stub（无 scroll-into-view id）
    return
  }
  const list = visibleFlatNodes.value
  const index = list.findIndex((n) => getNodeKey(n.node) === key)
  if (index < 0) return
  const offset = index * props.nodeHeight
  virtualScrollTop.value = offset === virtualScrollTop.value ? offset + 0.01 : offset
  nextTick(() => {
    virtualScrollTop.value = offset
    virtualScrollOffset.value = offset
  })
}

/** ---------- expose ---------- */
defineExpose<SeeTreeExpose>({
  getCheckedNodes,
  getExpandedKeys,
  setExpandedKeys,
  expandAll,
  collapseAll,
  filter: filterNodes,
  scrollToNode,
  appendNode,
  removeNode,
  updateNode
})
</script>

<style lang="scss" scoped>
.see-tree {
  width: 100%;
  background: var(--see-bg-color);

  &__search {
    padding: 16rpx 24rpx;
  }

  &__search-input {
    height: var(--see-tree-search-height, 72rpx);
    background: var(--see-info-light, #f2f3f5);
    border-radius: 36rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    color: var(--see-main-color);
  }

  &__scroll {
    width: 100%;
  }

  &__virtual-track {
    width: 100%;
  }

  &__node {
    display: flex;
    align-items: center;
    height: var(--see-tree-node-height, 88rpx);
    padding-right: 24rpx;
    box-sizing: border-box;
    transition: background 0.2s ease;

    &:active {
      background: var(--see-tree-hover-bg, var(--see-info-light));
    }

    &--selected {
      background: var(--see-tree-hover-bg, var(--see-info-light));
    }

    &--disabled {
      opacity: 0.5;
      pointer-events: none;
    }
  }

  &__expand-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32rpx;
    height: 32rpx;
    margin-right: 8rpx;

    &--expanded {
      transform: rotate(90deg);
    }
  }

  &__expand-icon-text {
    font-size: 24rpx;
    color: var(--see-tips-color);
  }

  &__checkbox {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36rpx;
    height: 36rpx;
    border: 2rpx solid var(--see-border-color);
    border-radius: 6rpx;
    margin-right: 12rpx;
    box-sizing: border-box;

    &--checked {
      background: var(--see-tree-active-color, var(--see-primary));
      border-color: var(--see-tree-active-color, var(--see-primary));
    }

    &--indeterminate {
      background: var(--see-tree-active-color, var(--see-primary));
      border-color: var(--see-tree-active-color, var(--see-primary));
      opacity: 0.7;
    }
  }

  &__checkbox-icon {
    font-size: 24rpx;
    color: var(--see-dark-text, #ffffff);
    font-weight: bold;
  }

  &__content {
    flex: 1;
    overflow: hidden;
  }

  &__label {
    font-size: 30rpx;
    color: var(--see-main-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__loading {
    font-size: 24rpx;
    color: var(--see-tips-color);
    margin-left: 8rpx;
  }

  &__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 400rpx;
  }

  &__empty-text {
    font-size: 28rpx;
    color: var(--see-tips-color);
  }
}
</style>
