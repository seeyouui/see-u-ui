<template>
  <view class="see-collapse" :class="{ 'see-collapse--border': isShowBorder }">
    <slot />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCollapse 折叠面板
 * @description 内容分组展示，通过折叠/展开控制内容区域的可见性
 * @tutorial https://www.seeuui.cn/components/collapse/
 * @property {Array} modelValue 当前展开项 name 数组（v-model）
 * @property {Boolean} isAccordion 是否手风琴模式
 * @property {Boolean} isShowBorder 是否显示边框
 * @event {Function} onChange 展开项变化时触发
 */
import { provide, ref, watch, toRef, nextTick, onUnmounted } from 'vue'
import type { SeeCollapseProps, SeeCollapseEmits } from './type'
import { collapseInjectionKey } from './type'

defineOptions({ name: 'SeeCollapse' })

const props = withDefaults(defineProps<SeeCollapseProps>(), {
  modelValue: () => [],
  isAccordion: false,
  isShowBorder: true
})

const emit = defineEmits<SeeCollapseEmits>()

// ==================== 提供注入 ====================

// modelValue 归一化为数组：非数组（null / undefined 等）按空数组处理，避免展开时报错
const normalizeNames = (val: unknown): (string | number)[] => {
  if (Array.isArray(val)) return [...val]
  if (val === null || val === undefined || val === '') return []
  // 手风琴模式下允许直接传入单个 name
  if (typeof val === 'string' || typeof val === 'number') return [val]
  return []
}

// 手风琴模式下最多保留一个展开项
const clampAccordion = (names: (string | number)[]) => (props.isAccordion && names.length > 1 ? names.slice(0, 1) : names)

let isUnmounted = false
onUnmounted(() => {
  isUnmounted = true
})

const activeNames = ref<(string | number)[]>(clampAccordion(normalizeNames(props.modelValue)))
/** 已注册的 item name 及其实例数量（用于 expandAll 与动态移除） */
const registeredNames = new Map<string | number, number>()
/** 已注册且未禁用的 item name（expandAll / toggleAll 跳过禁用项） */
const enabledNames = new Map<string | number, number>()
const disabledFlags = new Map<string | number, boolean>()

const bump = (map: Map<string | number, number>, name: string | number, delta: number) => {
  const next = (map.get(name) ?? 0) + delta
  if (next <= 0) map.delete(name)
  else map.set(name, next)
}

const registerItem = (name: string | number, isDisabled = false) => {
  bump(registeredNames, name, 1)
  if (!isDisabled) bump(enabledNames, name, 1)
  disabledFlags.set(name, isDisabled)
}

const unregisterItem = (name: string | number) => {
  bump(registeredNames, name, -1)
  if (!disabledFlags.get(name)) bump(enabledNames, name, -1)
  disabledFlags.delete(name)
  // 动态移除已展开的 item 时，同步移除其展开状态，避免残留的 name 继续出现在 v-model 中
  if (!registeredNames.has(name) && activeNames.value.includes(name)) {
    nextTick(() => {
      // 父组件已卸载，或同一 tick 内重新注册（如 key 变化导致的重建）则不处理
      if (isUnmounted || registeredNames.has(name) || !activeNames.value.includes(name)) return
      const newNames = activeNames.value.filter((n) => n !== name)
      activeNames.value = newNames
      emit('onChange', newNames)
      emit('update:modelValue', newNames)
    })
  }
}

const updateItemDisabled = (name: string | number, isDisabled: boolean) => {
  if (!registeredNames.has(name)) return
  const wasDisabled = disabledFlags.get(name) ?? false
  if (wasDisabled === isDisabled) return
  bump(enabledNames, name, isDisabled ? -1 : 1)
  disabledFlags.set(name, isDisabled)
}

/** 可被 expandAll 展开的 name：已注册且未禁用，保持注册顺序 */
const expandableNames = () => Array.from(registeredNames.keys()).filter((n) => enabledNames.has(n))

const toggle = (name: string | number) => {
  const index = activeNames.value.indexOf(name)
  let newNames: (string | number)[]

  if (props.isAccordion) {
    // 手风琴模式：只能展开一个
    newNames = index > -1 ? [] : [name]
  } else {
    // 多选模式：可同时展开多个
    if (index > -1) {
      newNames = activeNames.value.filter((n) => n !== name)
    } else {
      newNames = [...activeNames.value, name]
    }
  }

  activeNames.value = newNames
  emit('onChange', newNames)
  emit('update:modelValue', newNames)
}

provide(collapseInjectionKey, {
  activeNames,
  isAccordion: toRef(props, 'isAccordion'),
  toggle,
  registerItem,
  unregisterItem,
  updateItemDisabled
})

// ==================== 监听 ====================

watch(
  () => props.modelValue,
  (val) => {
    activeNames.value = clampAccordion(normalizeNames(val))
  }
)

watch(
  () => props.isAccordion,
  (val) => {
    if (val) activeNames.value = clampAccordion(activeNames.value)
  }
)

// ==================== Expose ====================

defineExpose({
  toggleAll: () => {
    const all = expandableNames()
    const expanded = all.filter((n) => activeNames.value.includes(n))
    let next: (string | number)[]
    if (props.isAccordion) {
      // 手风琴模式：有展开项时全部折叠，否则只展开第一个可用项
      next = activeNames.value.length > 0 ? [] : all.slice(0, 1)
    } else {
      next = all.length > 0 && expanded.length === all.length ? [] : all
    }
    activeNames.value = next
    emit('onChange', next)
    emit('update:modelValue', next)
  },
  expandAll: () => {
    const all = expandableNames()
    // 手风琴模式下只展开第一个可用项
    const allNames = props.isAccordion ? all.slice(0, 1) : all
    activeNames.value = allNames
    emit('onChange', allNames)
    emit('update:modelValue', allNames)
  },
  collapseAll: () => {
    activeNames.value = []
    emit('onChange', [])
    emit('update:modelValue', [])
  }
})
</script>

<style lang="scss" scoped>
.see-collapse {
  &--border {
    border-top: 1px solid var(--see-border-four-color);
    border-bottom: 1px solid var(--see-border-four-color);
  }
}
</style>
