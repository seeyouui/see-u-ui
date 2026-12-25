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
              v-for="opt in group.options"
              :key="String(opt.value)"
              class="see-filter__option"
              :class="{
                'see-filter__option--active': isActive(group, opt.value),
                'see-filter__option--disabled': opt.isDisabled
              }"
              role="button"
              :aria-pressed="isActive(group, opt.value) ? 'true' : 'false'"
              :aria-disabled="opt.isDisabled ? 'true' : 'false'"
              :tabindex="opt.isDisabled ? -1 : 0"
              @tap="toggleOption(group, opt)"
              @keydown="handleOptionKeydown($event, group, opt)"
            >
              <text class="see-filter__option-text">{{ opt.label }}</text>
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

const emptyValues = (): FilterValues => {
  const next: FilterValues = {}
  for (const g of safeGroups.value) {
    next[g.name] = (g.type || 'single') === 'multiple' ? [] : null
  }
  return next
}

const cloneValues = (src?: FilterValues): FilterValues => {
  const base = emptyValues()
  if (!src || !isRecord(src)) return base
  for (const g of safeGroups.value) {
    const v = src[g.name]
    if (v === undefined) continue
    if ((g.type || 'single') === 'multiple') {
      base[g.name] = Array.isArray(v) ? [...v] : typeof v === 'string' || typeof v === 'number' ? [v] : []
    } else {
      base[g.name] = (v as string | number | null) ?? null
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

const isActive = (group: FilterGroup, value: string | number) => {
  const cur = draft.value[group.name]
  if ((group.type || 'single') === 'multiple') {
    // 多选分组的值误传标量时视为选中一项
    if (Array.isArray(cur)) return cur.includes(value)
    return cur !== null && cur !== undefined && cur === value
  }
  // 单选分组的值误传数组时只取第一个值
  if (Array.isArray(cur)) return cur.length > 0 && cur[0] === value
  return cur === value
}

const toggleOption = (group: FilterGroup, opt: FilterOption) => {
  if (opt.isDisabled) return
  const name = group.name
  const multiple = (group.type || 'single') === 'multiple'
  if (multiple) {
    const prev = draft.value[name]
    const cur = Array.isArray(prev) ? [...prev] : prev !== null && prev !== undefined ? [prev] : []
    const idx = cur.indexOf(opt.value)
    if (idx >= 0) cur.splice(idx, 1)
    else cur.push(opt.value)
    draft.value = { ...draft.value, [name]: cur }
  } else {
    const prev = draft.value[name]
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
  draft.value = emptyValues()
  emit('onReset', { ...draft.value })
}

const handleConfirm = () => {
  const value = { ...draft.value }
  emit('update:modelValue', value)
  emit('onConfirm', value)
  close()
}

// ==================== 键盘操作（H5） ====================

const isActivationKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'

const handleCloseKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  close()
  // #endif
}

const handleOptionKeydown = (e: KeyboardEvent, group: FilterGroup, opt: FilterOption) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  toggleOption(group, opt)
  // #endif
}

const handleResetKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handleReset()
  // #endif
}

const handleConfirmKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handleConfirm()
  // #endif
}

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
