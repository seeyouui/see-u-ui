<template>
  <see-popup
    :show="show"
    position="bottom"
    :z-index="zIndex"
    :duration="duration"
    :is-close-on-click-overlay="isCloseOnClickOverlay"
    :is-round="isRound"
    :is-safe-area="isSafeArea"
    :is-overlay="true"
    @on-open="emit('onOpen')"
    @on-close="handlePopupClose"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
    <view class="see-filter" role="dialog" :aria-label="ariaLabel || title" @keydown="handlePanelKeydown">
      <view class="see-filter__header">
        <text class="see-filter__title">{{ title }}</text>
        <view class="see-filter__close" role="button" aria-label="close" tabindex="0" @tap="close" @keydown="handleCloseKeydown">
          <text class="see-filter__close-icon">×</text>
        </view>
      </view>

      <scroll-view scroll-y class="see-filter__body">
        <view v-for="group in safeGroups" :key="group.name" class="see-filter__group">
          <text class="see-filter__group-title">{{ group.title }}</text>
          <view class="see-filter__options" role="group" :aria-label="group.title">
            <view
              v-for="row in optionRows(group)"
              :key="String(row.value)"
              class="see-filter__option"
              :class="{
                'see-filter__option--active': row.active,
                'see-filter__option--disabled': row.opt.isDisabled
              }"
              role="button"
              :aria-pressed="row.active ? 'true' : 'false'"
              :aria-disabled="row.opt.isDisabled ? 'true' : 'false'"
              :tabindex="row.opt.isDisabled ? -1 : 0"
              @tap="toggleOption(group, row.opt)"
              @keydown="handleOptionKeydown($event, group, row.opt)"
            >
              <text class="see-filter__option-text">{{ row.opt.label }}</text>
            </view>
          </view>
        </view>
        <slot />
      </scroll-view>

      <view class="see-filter__footer">
        <view
          class="see-filter__btn see-filter__btn--reset"
          role="button"
          :aria-label="resetText"
          tabindex="0"
          @tap="handleReset"
          @keydown="handleResetKeydown"
        >
          <text>{{ resetText }}</text>
        </view>
        <view
          class="see-filter__btn see-filter__btn--confirm"
          role="button"
          :aria-label="confirmText"
          tabindex="0"
          @tap="handleConfirm"
          @keydown="handleConfirmKeydown"
        >
          <text>{{ confirmText }}</text>
        </view>
      </view>
    </view>
  </see-popup>
</template>

<script lang="ts" setup>
/**
 * SeeFilter 筛选面板
 * @description 底部弹出的多分组筛选：单选/多选、重置与确认，适合商品列表与搜索结果过滤
 * @tutorial https://www.seeuui.cn/components/filter/
 */
import { computed, ref, watch } from 'vue'
import SeePopup from '../see-popup/see-popup.vue'
import { unselectedValues } from '../../utils/shared/option-selection'
import type { FilterGroup, FilterOption, FilterValues, SeeFilterEmits, SeeFilterExpose, SeeFilterProps } from './type'

defineOptions({ name: 'SeeFilter' })

const props = withDefaults(defineProps<SeeFilterProps>(), {
  show: false,
  title: '筛选',
  groups: () => [],
  modelValue: undefined,
  resetText: '重置',
  confirmText: '确认',
  zIndex: 1001,
  duration: 300,
  isCloseOnClickOverlay: true,
  isRound: true,
  isSafeArea: true,
  ariaLabel: ''
})

const emit = defineEmits<SeeFilterEmits>()

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'

// groups 非数组时按空列表处理；null / 非对象的分组、以及 null / 非对象的选项会被忽略
const safeGroups = computed<FilterGroup[]>(() => {
  const raw: unknown = props.groups
  if (!Array.isArray(raw)) return []
  return raw
    .filter((g): g is FilterGroup => isRecord(g))
    .map((g) => ({
      ...g,
      options: Array.isArray(g.options) ? g.options.filter((o): o is FilterOption => isRecord(o)) : []
    }))
})

const cloneValues = (src?: FilterValues): FilterValues => {
  const base: FilterValues = {}
  for (const g of safeGroups.value) {
    const v = isRecord(src) ? src[g.name] : undefined
    if (g.type === 'multiple') {
      base[g.name] = Array.isArray(v) ? [...v] : typeof v === 'string' || typeof v === 'number' ? [v] : []
    } else {
      base[g.name] = v ?? null
    }
  }
  return base
}

const draft = ref<FilterValues>(cloneValues(props.modelValue))

watch(
  () => props.show,
  (open) => {
    if (open) draft.value = cloneValues(props.modelValue)
  }
)

watch(
  () => props.modelValue,
  (val) => {
    if (props.show) return
    draft.value = cloneValues(val)
  },
  { deep: true }
)

watch(
  () => props.groups,
  () => {
    draft.value = cloneValues(props.modelValue)
  },
  { deep: true }
)

function optionRows({ name, type, options }: FilterGroup) {
  const cur = draft.value[name]
  // 与 v-for 相同，按数字下标读取选项，不沿用数组子类的迭代顺序。
  const rows = Array.from({ length: options.length }, (_, i) => {
    const opt = options[i]
    return { opt, value: opt.value, active: false }
  })
  if (type === 'multiple' && Array.isArray(cur)) {
    const missing = unselectedValues(rows, cur)
    for (const row of rows) row.active = !missing.has(row.value)
  } else {
    // 单选误传数组只看首项，多选误传标量按一个选项处理。
    const value = Array.isArray(cur) ? cur[0] : cur
    const present = Array.isArray(cur) ? cur.length > 0 : type !== 'multiple' || cur != null
    for (const row of rows) row.active = present && value === row.value
  }
  return rows
}

const toggleOption = (group: FilterGroup, opt: FilterOption) => {
  if (opt.isDisabled) return
  const name = group.name
  const prev = draft.value[name]
  if (group.type === 'multiple') {
    const cur = Array.isArray(prev) ? [...prev] : prev !== null && prev !== undefined ? [prev] : []
    const idx = cur.indexOf(opt.value)
    if (idx >= 0) cur.splice(idx, 1)
    else cur.push(opt.value)
    draft.value = { ...draft.value, [name]: cur }
  } else {
    const cur = Array.isArray(prev) ? prev[0] : prev
    draft.value = { ...draft.value, [name]: cur === opt.value ? null : opt.value }
  }
}

const open = () => emit('update:show', true)
const close = () => emit('update:show', false)

const handlePopupClose = () => {
  emit('onClose')
}

const handleReset = () => {
  draft.value = cloneValues()
  emit('onReset', { ...draft.value })
}

const handleConfirm = () => {
  const value = { ...draft.value }
  emit('update:modelValue', value)
  emit('onConfirm', value)
  close()
}

// ==================== 键盘操作（H5） ====================

function onActivation<T extends unknown[]>(action: (...args: T) => void) {
  return (e: KeyboardEvent, ...args: T) => {
    // #ifdef H5
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return
    e.preventDefault?.()
    e.stopPropagation?.()
    if (!e.repeat) action(...args)
    // #endif
  }
}

const handleCloseKeydown = onActivation(close)
const handleOptionKeydown = onActivation(toggleOption)
const handleResetKeydown = onActivation(handleReset)
const handleConfirmKeydown = onActivation(handleConfirm)

const handlePanelKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key !== 'Escape' || !props.show) return
  e.stopPropagation?.()
  close()
  // #endif
}

defineExpose<SeeFilterExpose>({ open, close, reset: handleReset })
</script>

<style lang="scss" scoped>
.see-filter {
  display: flex;
  flex-direction: column;
  max-height: 70vh;
  background: var(--see-bg-color-secondary, #fff);
}

.see-filter__header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28rpx 80rpx;
}

.see-filter__title {
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #303133);
}

.see-filter__close {
  position: absolute;
  right: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-filter__close-icon {
  font-size: 40rpx;
  line-height: 1;
  color: var(--see-tips-color, #909399);
}

.see-filter__body {
  flex: 1;
  max-height: 52vh;
  padding: 8rpx 32rpx 24rpx;
  box-sizing: border-box;
}

.see-filter__group {
  margin-bottom: 28rpx;
}

.see-filter__group-title {
  display: block;
  margin-bottom: 16rpx;
  font-size: 28rpx;
  color: var(--see-main-color, #303133);
  font-weight: 500;
}

.see-filter__options {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.see-filter__option {
  min-width: 140rpx;
  padding: 14rpx 24rpx;
  border-radius: 999rpx;
  background: var(--see-bg-color, #f5f5f5);
  box-sizing: border-box;
  text-align: center;
}

.see-filter__option--active {
  background: color-mix(in srgb, var(--see-primary, #3c9cff) 12%, transparent);
  color: var(--see-primary, #3c9cff);
}

.see-filter__option--active .see-filter__option-text {
  color: var(--see-primary, #3c9cff);
}

.see-filter__option--disabled {
  opacity: 0.45;
}

.see-filter__option-text {
  font-size: 26rpx;
  color: var(--see-content-color, #606266);
}

.see-filter__footer {
  display: flex;
  gap: 24rpx;
  padding: 20rpx 32rpx 28rpx;
  border-top: 1px solid var(--see-border-color, #ebedf0);
}

.see-filter__btn {
  flex: 1;
  height: 80rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.see-filter__btn--reset {
  background: var(--see-bg-color, #f5f5f5);
  color: var(--see-main-color, #303133);
}

.see-filter__btn--confirm {
  background: var(--see-primary, #3c9cff);
  color: var(--see-dark-text, #fff);
}
</style>
