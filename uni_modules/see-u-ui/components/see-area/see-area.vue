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
    <view class="see-area" role="dialog" :aria-label="title">
      <view class="see-area__toolbar">
        <text class="see-area__cancel" role="button" :aria-label="cancelText" @tap="handleCancel">{{ cancelText }}</text>
        <text class="see-area__title">{{ title }}</text>
        <text class="see-area__confirm" role="button" :aria-label="confirmText" @tap="handleConfirm">{{ confirmText }}</text>
      </view>
      <view class="see-area__columns" :style="{ height: columnsHeight }">
        <scroll-view v-for="(col, colIndex) in columns" :key="colIndex" class="see-area__column" scroll-y :show-scrollbar="false">
          <view
            v-for="option in col"
            :key="String(option.value)"
            class="see-area__item"
            :class="{
              'see-area__item--active': String(innerValue[colIndex]) === String(option.value),
              'see-area__item--disabled': option.disabled
            }"
            role="option"
            :aria-selected="String(innerValue[colIndex]) === String(option.value)"
            @tap="selectOption(colIndex, option)"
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
import { computed, ref, watch } from 'vue'
import SeePopup from '../see-popup/see-popup.vue'
import type { SeeAreaProps, SeeAreaEmits, AreaOption, AreaResult } from './type'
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

const treeOptions = computed<AreaOption[]>(() => {
  if (props.areaList) return areaListToOptions(props.areaList, props.columnsNum)
  return props.options || []
})

const innerValue = ref<(string | number)[]>([])

const syncFromProps = () => {
  innerValue.value = normalizeSelection(treeOptions.value, props.modelValue || [], props.columnsNum)
}

/** Codes/show/columns only — skip sync when option labels mutate. */
const modelValueIdentity = () => (props.modelValue || []).map(String).join('|')

watch(
  () => [props.show, modelValueIdentity(), treeOptions.value, props.columnsNum] as const,
  () => {
    if (props.show) syncFromProps()
  },
  { immediate: true }
)

const columns = computed(() => buildColumns(treeOptions.value, innerValue.value, props.columnsNum))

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
  for (let i = colIndex + 1; i < props.columnsNum; i++) next[i] = ''
  innerValue.value = normalizeSelection(treeOptions.value, next, props.columnsNum)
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
