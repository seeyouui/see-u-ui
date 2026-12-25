<template>
  <see-popup
    :show="show"
    position="bottom"
    :z-index="zIndex"
    :is-round="isRound"
    :is-safe-area="isSafeArea"
    :is-overlay="true"
    :is-close-on-click-overlay="true"
    @update:show="(v: boolean) => emit('update:show', v)"
    @on-close="handleCancel"
  >
    <view ref="rootRef" class="see-area" role="dialog" :aria-label="title" @keydown="handlePanelKeydown">
      <view class="see-area__toolbar">
        <text class="see-area__cancel" role="button" :aria-label="cancelText" tabindex="0" @tap="handleCancel" @keydown="handleCancelKeydown">
          {{ cancelText }}
        </text>
        <text class="see-area__title">{{ title }}</text>
        <text class="see-area__confirm" role="button" :aria-label="confirmText" tabindex="0" @tap="handleConfirm" @keydown="handleConfirmKeydown">
          {{ confirmText }}
        </text>
      </view>
      <view class="see-area__columns" :style="{ height: columnsHeight }">
        <scroll-view v-for="(col, colIndex) in columns" :key="colIndex" class="see-area__column" scroll-y :show-scrollbar="false" role="listbox">
          <view
            v-for="(option, optionIndex) in col"
            :key="String(option.value)"
            class="see-area__item"
            :class="{
              'see-area__item--active': String(innerValue[colIndex]) === String(option.value),
              'see-area__item--disabled': option.disabled
            }"
            role="option"
            :aria-selected="String(innerValue[colIndex]) === String(option.value) ? 'true' : 'false'"
            :aria-disabled="option.disabled ? 'true' : undefined"
            :data-col="colIndex"
            :data-index="optionIndex"
            :tabindex="tabIndex(colIndex, optionIndex, option)"
            @tap="selectOption(colIndex, option)"
            @keydown="handleOptionKeydown($event, colIndex, optionIndex)"
          >
            <text class="see-area__item-text">{{ option.text }}</text>
          </view>
        </scroll-view>
      </view>
    </view>
  </see-popup>
</template>

<script lang="ts" setup>
/**
 * SeeArea 省市区选择
 * @description 底部弹出的省市区选择器，支持 Vant areaList 或树形 options，可选 2/3 列
 * @tutorial https://www.seeuui.cn/components/area/
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import SeePopup from '../see-popup/see-popup.vue'
import type { SeeAreaProps, SeeAreaEmits, AreaOption, AreaResult, AreaList } from './type'
import { areaListToOptions, buildColumns, normalizeSelection, findOptionPath } from './area-utils'

defineOptions({ name: 'SeeArea' })

const props = withDefaults(defineProps<SeeAreaProps>(), {
  show: false,
  modelValue: () => [],
  options: () => [],
  columnsNum: 3,
  title: '请选择地区',
  confirmText: '确认',
  cancelText: '取消',
  visibleItemCount: 5,
  isRound: true,
  isSafeArea: true,
  zIndex: 1001
})

const emit = defineEmits<SeeAreaEmits>()

const rootRef = ref<unknown>(null)
let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

// columnsNum 非有限数时回退为 3；小数向下取整；小于 2 按 2 列、大于 3 按 3 列处理
const safeColumnsNum = computed<2 | 3>(() => {
  const raw: unknown = props.columnsNum
  if (raw === null || raw === undefined || raw === '') return 3
  const n = Number(raw)
  if (!Number.isFinite(n)) return 3
  return Math.floor(n) <= 2 ? 2 : 3
})

// 过滤 null / 非对象的选项，children 非数组时按没有下级处理
const sanitizeOptions = (raw: unknown): AreaOption[] => {
  if (!Array.isArray(raw)) return []
  return raw.filter((o): o is AreaOption => isRecord(o)).map((o) => (o.children === undefined ? o : { ...o, children: sanitizeOptions(o.children) }))
}

const safeAreaList = (raw: unknown): AreaList | null => {
  if (!isRecord(raw)) return null
  const pick = (v: unknown): Record<string, string> => (isRecord(v) ? (v as Record<string, string>) : {})
  return {
    province_list: pick(raw.province_list),
    city_list: pick(raw.city_list),
    county_list: pick(raw.county_list)
  }
}

const treeOptions = computed<AreaOption[]>(() => {
  // areaList 为非对象（如字符串）时忽略并使用 options；列表字段非对象时按空对象处理
  const list = props.areaList ? safeAreaList(props.areaList) : null
  if (list) return areaListToOptions(list, safeColumnsNum.value)
  return sanitizeOptions(props.options)
})

const innerValue = ref<(string | number)[]>([])

const syncFromProps = () => {
  // modelValue 非数组时按未选择处理
  const codes = Array.isArray(props.modelValue) ? props.modelValue : []
  innerValue.value = normalizeSelection(treeOptions.value, codes, safeColumnsNum.value)
}

/** Codes/show/columns only — skip sync when option labels mutate. */
const modelValueIdentity = () => (Array.isArray(props.modelValue) ? props.modelValue : []).map(String).join('|')

watch(
  () => [props.show, modelValueIdentity(), treeOptions.value, safeColumnsNum.value] as const,
  () => {
    if (props.show) syncFromProps()
  },
  { immediate: true }
)

const columns = computed(() => buildColumns(treeOptions.value, innerValue.value, safeColumnsNum.value))

const itemHeight = 44
const columnsHeight = computed(() => props.visibleItemCount * itemHeight + 'px')

const toResult = (codes: (string | number)[]): AreaResult => {
  const path = findOptionPath(treeOptions.value, codes)
  const texts = path.map((p) => p.text)
  return { codes: [...codes], texts, address: texts.join(' ') }
}

const selectOption = (colIndex: number, option: AreaOption) => {
  if (option.disabled) return
  const next = [...innerValue.value]
  next[colIndex] = option.value
  for (let i = colIndex + 1; i < safeColumnsNum.value; i++) next[i] = ''
  innerValue.value = normalizeSelection(treeOptions.value, next, safeColumnsNum.value)
  emit('onChange', toResult(innerValue.value))
}

const handleConfirm = () => {
  const result = toResult(innerValue.value)
  emit('update:modelValue', result.codes)
  emit('onConfirm', result)
  emit('update:show', false)
}

const handleCancel = () => {
  emit('onCancel')
  emit('update:show', false)
}

// ==================== 键盘操作（H5） ====================

const isActivationKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'

/** roving tabindex：每列中选中且可用的选项，否则该列第一个可用选项 */
const tabIndex = (colIndex: number, optionIndex: number, option: AreaOption) => {
  if (option.disabled) return -1
  const col = columns.value[colIndex] || []
  let target = col.findIndex((o) => !o.disabled && String(innerValue.value[colIndex]) === String(o.value))
  if (target === -1) target = col.findIndex((o) => !o.disabled)
  return optionIndex === target ? 0 : -1
}

const focusOption = (colIndex: number, optionIndex: number) => {
  nextTick(() => {
    if (isUnmounted) return
    const raw = rootRef.value as { $el?: HTMLElement } | HTMLElement | null
    const root = raw && '$el' in raw ? raw.$el : (raw as HTMLElement | null)
    const items = root && root.querySelectorAll ? Array.from(root.querySelectorAll('.see-area__item')) : []
    const el = items.find((n) => n.getAttribute('data-col') === String(colIndex) && n.getAttribute('data-index') === String(optionIndex)) as
      | HTMLElement
      | undefined
    if (el && typeof el.focus === 'function') el.focus()
  })
}

const handleCancelKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handleCancel()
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

const handleOptionKeydown = (e: KeyboardEvent, colIndex: number, optionIndex: number) => {
  // #ifdef H5
  if (isUnmounted) return
  const col = columns.value[colIndex] || []
  const option = col[optionIndex]
  if (!option || option.disabled) return
  if (isActivationKey(e)) {
    e.preventDefault?.()
    e.stopPropagation?.()
    if (e.repeat) return
    selectOption(colIndex, option)
    return
  }
  const enabled = col.map((_, i) => i).filter((i) => !col[i].disabled)
  if (enabled.length === 0) return
  const current = enabled.indexOf(optionIndex)
  let target: number | undefined
  switch (e.key) {
    case 'ArrowDown':
      target = enabled[(Math.max(current, 0) + 1) % enabled.length]
      break
    case 'ArrowUp':
      target = enabled[(Math.max(current, 0) - 1 + enabled.length) % enabled.length]
      break
    case 'Home':
      target = enabled[0]
      break
    case 'End':
      target = enabled[enabled.length - 1]
      break
    default:
      return
  }
  e.preventDefault?.()
  if (target === undefined || target === optionIndex) return
  // 方向键只移动焦点，不改变选中项
  focusOption(colIndex, target)
  // #endif
}

const handlePanelKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (e.key !== 'Escape' || !props.show) return
  e.stopPropagation?.()
  handleCancel()
  // #endif
}
</script>

<style lang="scss" scoped>
.see-area {
  background: var(--see-bg-color, #fff);
}

.see-area__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 28rpx;
  border-bottom: 1rpx solid var(--see-border-color, #ebedf0);
  box-sizing: border-box;
}

.see-area__cancel,
.see-area__confirm {
  font-size: 28rpx;
  min-width: 80rpx;
}

.see-area__cancel {
  color: var(--see-tips-color, #969799);
}

.see-area__confirm {
  color: var(--see-primary, #3c9cff);
  text-align: right;
}

.see-area__title {
  flex: 1;
  text-align: center;
  font-size: 30rpx;
  font-weight: 500;
  color: var(--see-text-color, #323233);
}

.see-area__columns {
  display: flex;
  width: 100%;
}

.see-area__column {
  flex: 1;
  height: 100%;
  border-right: 1rpx solid var(--see-border-color, #ebedf0);
}

.see-area__column:last-child {
  border-right: none;
}

.see-area__item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 12rpx;
  box-sizing: border-box;
}

.see-area__item--active .see-area__item-text {
  color: var(--see-primary, #3c9cff);
  font-weight: 600;
}

.see-area__item--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.see-area__item-text {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
  text-align: center;
  line-height: 1.3;
}
</style>
