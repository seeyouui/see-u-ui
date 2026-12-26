<template>
  <view class="see-auto-complete" :class="rootClass">
    <view class="see-auto-complete__control" :class="{ 'see-auto-complete__control--focused': isFocused }">
      <input
        class="see-auto-complete__input"
        :value="modelValue"
        :placeholder="resolvedPlaceholder"
        :disabled="isDisabled || isReadonly"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="isOpen ? 'true' : 'false'"
        :aria-label="resolvedAria"
        confirm-type="search"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        @confirm="handleConfirm"
        @keydown="handleKeydown"
      />
      <text
        v-if="isClearable && !isDisabled && !isReadonly && modelValue"
        class="see-auto-complete__clear"
        role="button"
        :aria-label="t('autoComplete.clearAria')"
        @tap.stop="clear"
      >
        ×
      </text>
    </view>

    <view v-if="isOpen" class="see-auto-complete__panel" :class="'see-auto-complete__panel--' + placement" role="listbox">
      <view v-if="isLoading" class="see-auto-complete__status">
        <text class="see-auto-complete__status-text">{{ resolvedLoadingText }}</text>
      </view>

      <template v-else-if="displayOptions.length > 0">
        <view
          v-for="(item, idx) in displayOptions"
          :key="item.value + '-' + idx"
          class="see-auto-complete__option"
          :class="{
            'see-auto-complete__option--active': idx === activeIndex,
            'see-auto-complete__option--disabled': item.isDisabled
          }"
          role="option"
          :aria-selected="idx === activeIndex ? 'true' : 'false'"
          :aria-disabled="item.isDisabled ? 'true' : 'false'"
          @mousedown.prevent
          @tap.stop="selectOption(item)"
        >
          <slot name="option" :option="item" :index="idx" :active="idx === activeIndex">
            <view class="see-auto-complete__option-main">
              <template v-if="isHighlight && queryLower">
                <text
                  v-for="(seg, sIdx) in splitHighlight(item.label || item.value)"
                  :key="sIdx"
                  :class="seg.match ? 'see-auto-complete__match' : 'see-auto-complete__label'"
                >
                  {{ seg.text }}
                </text>
              </template>
              <text v-else class="see-auto-complete__label">{{ item.label || item.value }}</text>
            </view>
            <text v-if="item.description" class="see-auto-complete__desc">{{ item.description }}</text>
          </slot>
        </view>
      </template>

      <view v-else class="see-auto-complete__status">
        <slot name="empty">
          <text class="see-auto-complete__status-text">{{ resolvedEmptyText }}</text>
        </slot>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAutoComplete 自动补全输入框
 * @description 支持静态筛选与异步防抖联想、匹配片段高亮、键盘上下选择、自定义选项插槽与全端兼容
 * @tutorial https://www.seeuui.cn/components/auto-complete/
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from '../../locale'
import type { AutoCompleteOption, AutoCompleteOptionInput, SeeAutoCompleteEmits, SeeAutoCompleteExpose, SeeAutoCompleteProps } from './type'

defineOptions({ name: 'SeeAutoComplete' })

const props = withDefaults(defineProps<SeeAutoCompleteProps>(), {
  modelValue: '',
  options: () => [],
  fetchSuggestions: undefined,
  debounce: 150,
  isFilterLocal: true,
  isHighlight: true,
  isTriggerOnFocus: true,
  maxSuggestions: 0,
  size: 'default',
  placement: 'bottom',
  placeholder: '',
  emptyText: '',
  loadingText: '',
  isClearable: false,
  isDisabled: false,
  isReadonly: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeAutoCompleteEmits>()
const { t } = useI18n()

const isFocused = ref(false)
const isOpen = ref(false)
const isLoading = ref(false)
const activeIndex = ref(-1)
const remoteOptions = ref<AutoCompleteOption[]>([])

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let blurTimer: ReturnType<typeof setTimeout> | null = null
let requestSeq = 0
/** 卸载标记：忽略卸载后才返回的异步联想结果 */
let isUnmounted = false

const clearBlurTimer = () => {
  if (blurTimer) {
    clearTimeout(blurTimer)
    blurTimer = null
  }
}

const normalizeOption = (item: AutoCompleteOptionInput): AutoCompleteOption =>
  typeof item === 'string' ? { value: item, label: item } : { ...item, label: item.label ?? item.value }

const queryLower = computed(() => (props.modelValue || '').trim().toLowerCase())

const matchesQuery = (item: AutoCompleteOptionInput, query: string) =>
  typeof item === 'string'
    ? item.toLowerCase().includes(query)
    : item.label?.toLowerCase().includes(query) || item.value.toLowerCase().includes(query)

const displayOptions = computed<AutoCompleteOption[]>(() => {
  // 与 slice(0, maxSuggestions) 的正小数截断行为保持一致。
  const limit = props.maxSuggestions > 0 ? Math.floor(props.maxSuggestions) : Infinity
  if (limit === 0) return []
  if (typeof props.fetchSuggestions === 'function') {
    return limit < remoteOptions.value.length ? remoteOptions.value.slice(0, limit) : remoteOptions.value
  }
  const query = props.isFilterLocal && queryLower.value
  const options = props.options || []
  if (!query) return (limit < options.length ? options.slice(0, limit) : options).map(normalizeOption)
  const list: AutoCompleteOption[] = []
  for (const item of options) {
    if (item == null || !matchesQuery(item, query)) continue
    list.push(normalizeOption(item))
    if (list.length === limit) break
  }
  return list
})

const resolvedPlaceholder = computed(() => props.placeholder || t('autoComplete.placeholder'))
const resolvedEmptyText = computed(() => props.emptyText || t('autoComplete.empty'))
const resolvedLoadingText = computed(() => props.loadingText || t('autoComplete.loading'))
const resolvedAria = computed(() => props.ariaLabel || resolvedPlaceholder.value)

const rootClass = computed(() => ({
  ['see-auto-complete--' + props.size]: true,
  'see-auto-complete--disabled': props.isDisabled,
  'see-auto-complete--readonly': props.isReadonly
}))

const splitHighlight = (text: string): Array<{ text: string; match: boolean }> => {
  const q = queryLower.value
  if (!q) return [{ text, match: false }]
  const lower = text.toLowerCase()
  const idx = lower.indexOf(q)
  if (idx === -1) return [{ text, match: false }]
  const segments: Array<{ text: string; match: boolean }> = []
  if (idx > 0) segments.push({ text: text.slice(0, idx), match: false })
  segments.push({ text: text.slice(idx, idx + q.length), match: true })
  if (idx + q.length < text.length) segments.push({ text: text.slice(idx + q.length), match: false })
  return segments
}

const runFetch = (query: string) => {
  if (typeof props.fetchSuggestions !== 'function') return
  const seq = ++requestSeq
  const delay = Math.max(0, Number(props.debounce) || 0)

  const exec = async () => {
    isLoading.value = true
    try {
      const res = await props.fetchSuggestions!(query)
      // 异步结果可能在组件卸载后才返回
      if (isUnmounted || seq !== requestSeq) return
      remoteOptions.value = Array.isArray(res) ? res.map(normalizeOption) : []
    } catch {
      if (isUnmounted || seq !== requestSeq) return
      remoteOptions.value = []
    } finally {
      if (!isUnmounted && seq === requestSeq) {
        isLoading.value = false
      }
    }
  }

  if (debounceTimer) clearTimeout(debounceTimer)
  if (delay === 0) {
    void exec()
  } else {
    debounceTimer = setTimeout(() => {
      debounceTimer = null
      void exec()
    }, delay)
  }
}

watch(
  () => displayOptions.value.length,
  () => {
    activeIndex.value = -1
  }
)

const open = () => {
  if (props.isDisabled || props.isReadonly) return
  // 失焦后 150ms 内通过 expose 重新打开时，取消待执行的关闭，避免面板被回弹关闭
  clearBlurTimer()
  isOpen.value = true
  if (typeof props.fetchSuggestions === 'function') {
    runFetch(props.modelValue || '')
  }
}

const close = () => {
  isOpen.value = false
  activeIndex.value = -1
}

const clear = () => {
  if (props.isDisabled || props.isReadonly) return
  emit('update:modelValue', '')
  emit('onChange', '')
  emit('onClear')
  if (isOpen.value && typeof props.fetchSuggestions === 'function') {
    runFetch('')
  }
}

const selectOption = (option: AutoCompleteOption) => {
  if (option.isDisabled) return
  clearBlurTimer()
  emit('update:modelValue', option.value)
  emit('onChange', option.value)
  emit('onSelect', option)
  close()
}

const handleInput = (e: Event | { detail?: { value?: string }; target?: { value?: string } }) => {
  const detailVal = (e as { detail?: { value?: string } })?.detail?.value
  const targetVal = (e as { target?: { value?: string } })?.target?.value
  const val = detailVal !== undefined ? String(detailVal) : targetVal !== undefined ? String(targetVal) : ''
  emit('update:modelValue', val)
  emit('onChange', val)
  isOpen.value = true
  if (typeof props.fetchSuggestions === 'function') {
    runFetch(val)
  }
}

const handleFocus = () => {
  clearBlurTimer()
  isFocused.value = true
  emit('onFocus')
  if (props.isTriggerOnFocus) {
    open()
  }
}

const handleBlur = () => {
  isFocused.value = false
  emit('onBlur')
  if (blurTimer) clearTimeout(blurTimer)
  blurTimer = setTimeout(() => {
    blurTimer = null
    close()
  }, 150)
}

const handleConfirm = () => {
  if (isOpen.value && activeIndex.value >= 0 && activeIndex.value < displayOptions.value.length) {
    selectOption(displayOptions.value[activeIndex.value])
  } else {
    close()
  }
}

const moveActive = (step: 1 | -1) => {
  const list = displayOptions.value
  if (list.length === 0) return
  let next = activeIndex.value
  for (let i = 0; i < list.length; i++) {
    next = (next + step + list.length) % list.length
    if (!list[next].isDisabled) {
      activeIndex.value = next
      return
    }
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key === 'ArrowDown') {
    e.preventDefault?.()
    if (!isOpen.value) open()
    moveActive(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault?.()
    if (!isOpen.value) open()
    moveActive(-1)
  } else if (e.key === 'Enter') {
    if (isOpen.value && activeIndex.value >= 0 && activeIndex.value < displayOptions.value.length) {
      e.preventDefault?.()
      selectOption(displayOptions.value[activeIndex.value])
    }
  } else if (e.key === 'Escape') {
    close()
  }
  // #endif
}

onBeforeUnmount(() => {
  isUnmounted = true
  // 使在途的异步联想结果失效
  requestSeq++
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  clearBlurTimer()
})

defineExpose<SeeAutoCompleteExpose>({
  open,
  close,
  clear
})
</script>

<style lang="scss" scoped>
.see-auto-complete {
  position: relative;
  width: 100%;

  &--disabled {
    opacity: 0.6;
  }

  &__control {
    display: flex;
    align-items: center;
    gap: 12rpx;
    width: 100%;
    box-sizing: border-box;
    padding: 0 20rpx;
    height: 76rpx;
    border: 1px solid var(--see-border-color, #dcdfe6);
    border-radius: 12rpx;
    background-color: var(--see-bg-color, #ffffff);
    transition: border-color 0.2s ease;

    &--focused {
      border-color: var(--see-primary, #3c9cff);
    }
  }

  &--small &__control {
    height: 60rpx;
    padding: 0 14rpx;
  }

  &--large &__control {
    height: 92rpx;
    padding: 0 24rpx;
  }

  &__input {
    flex: 1;
    min-width: 0;
    height: 100%;
    font-size: 28rpx;
    color: var(--see-main-color, #303133);
    background: transparent;
    border: none;
    outline: none;
  }

  &__clear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36rpx;
    height: 36rpx;
    border-radius: 50%;
    background-color: var(--see-border-color, #c8c9cc);
    color: #ffffff;
    font-size: 24rpx;
    line-height: 1;
    flex-shrink: 0;
    cursor: pointer;
  }

  &__panel {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 100;
    max-height: 440rpx;
    overflow-y: auto;
    border: 1px solid var(--see-border-color, #dcdfe6);
    border-radius: 12rpx;
    background-color: var(--see-bg-color, #ffffff);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);

    &--bottom {
      top: calc(100% + 8rpx);
    }

    &--top {
      bottom: calc(100% + 8rpx);
    }
  }

  &__option {
    display: flex;
    flex-direction: column;
    gap: 4rpx;
    padding: 18rpx 22rpx;
    cursor: pointer;
    transition: background-color 0.15s ease;

    &--active {
      background-color: var(--see-bg-color-secondary, #f5f7fa);
    }

    &--disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
  }

  &__option-main {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
  }

  &__label {
    font-size: 28rpx;
    color: var(--see-main-color, #303133);
  }

  &__match {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--see-primary, #3c9cff);
  }

  &__desc {
    font-size: 24rpx;
    color: var(--see-tips-color, #909399);
  }

  &__status {
    padding: 28rpx 20rpx;
    text-align: center;
  }

  &__status-text {
    font-size: 26rpx;
    color: var(--see-tips-color, #909399);
  }
}
</style>
