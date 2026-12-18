<template>
  <view
    class="see-license-plate"
    :class="['see-license-plate--' + size, { 'see-license-plate--disabled': isDisabled }]"
    role="group"
    :aria-label="resolvedAria"
  >
    <view class="see-license-plate__cells">
      <view
        v-for="(cell, i) in cells"
        :key="i"
        class="see-license-plate__cell"
        :class="{
          'see-license-plate__cell--active': isActive && i !== 2 && (i > 2 ? i - 1 : i) === activeIndex,
          'see-license-plate__cell--dot': i === 2,
          'see-license-plate__cell--new-energy': isNewEnergy && i === maxLength - 1 && !cell
        }"
        role="button"
        :aria-label="cellAria(i, cell)"
        @tap.stop="handleCell(i)"
      >
        <text v-if="i === 2" class="see-license-plate__dot">&#183;</text>
        <text v-else-if="cell" class="see-license-plate__char">{{ cell }}</text>
        <text v-else-if="isNewEnergy && i === maxLength - 1" class="see-license-plate__hint">{{ t('licensePlate.newEnergy') }}</text>
      </view>
    </view>
    <view
      v-if="isNewEnergyToggle"
      class="see-license-plate__toggle"
      role="switch"
      :aria-checked="isNewEnergy ? 'true' : 'false'"
      @tap.stop="toggleNewEnergy"
    >
      <text class="see-license-plate__toggle-text">{{ t('licensePlate.newEnergyToggle') }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeLicensePlate 车牌号输入
 * @description 车牌号分格展示与输入：省份 + 字母 + 分隔点 + 序号，支持新能源 8 位、当前格高亮，配合键盘使用。
 * @tutorial https://www.seeuui.cn/components/license-plate/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeLicensePlateEmits, SeeLicensePlateExpose, SeeLicensePlateProps } from './type'

defineOptions({ name: 'SeeLicensePlate' })

const props = withDefaults(defineProps<SeeLicensePlateProps>(), {
  modelValue: '',
  isNewEnergy: false,
  isNewEnergyToggle: false,
  activeIndex: -1,
  isActive: false,
  size: 'default',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeLicensePlateEmits>()
const { t } = useI18n()

const maxLength = computed(() => (props.isNewEnergy ? 8 : 7))

const normalized = computed(() =>
  props.modelValue
    .replace(/\s|\u00b7/g, '')
    .toUpperCase()
    .slice(0, maxLength.value)
)

// cells layout: [province, letter, dot, ...rest]
const cells = computed(() => {
  const chars = normalized.value.split('')
  const out: string[] = []
  for (let i = 0; i < maxLength.value; i++) {
    if (i === 2) out.push('')
    out.push(chars[i] || '')
  }
  return out
})

const isComplete = computed(() => normalized.value.length === maxLength.value)

const resolvedAria = computed(() => props.ariaLabel || [t('licensePlate.label'), normalized.value].filter(Boolean).join(' '))

const cellAria = (i: number, cell: string) => {
  if (i === 2) return ''
  const charIndex = i > 2 ? i - 1 : i
  return cell || t('licensePlate.cell', { index: charIndex + 1 })
}

const handleCell = (i: number) => {
  if (props.isDisabled || i === 2) return
  const charIndex = i > 2 ? i - 1 : i
  emit('onCellClick', charIndex)
  emit('onFocus', charIndex)
}

const toggleNewEnergy = () => {
  if (props.isDisabled) return
  const next = !props.isNewEnergy
  emit('update:isNewEnergy', next)
  if (!next && normalized.value.length > 7) {
    const trimmed = normalized.value.slice(0, 7)
    emit('update:modelValue', trimmed)
    emit('onChange', trimmed)
  }
}

defineExpose<SeeLicensePlateExpose>({
  get isComplete() {
    return isComplete.value
  },
  get maxLength() {
    return maxLength.value
  }
})
</script>

<style lang="scss" scoped>
.see-license-plate {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.see-license-plate--disabled {
  opacity: 0.55;
}

.see-license-plate__cells {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.see-license-plate__cell {
  flex: 1;
  min-width: 0;
  height: 88rpx;
  border: 1px solid var(--see-border-color, #dcdee0);
  border-radius: 10rpx;
  background: var(--see-bg-color, #fff);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.see-license-plate--small .see-license-plate__cell {
  height: 68rpx;
}

.see-license-plate--large .see-license-plate__cell {
  height: 104rpx;
}

.see-license-plate__cell--active {
  border-color: var(--see-primary, #3c9cff);
  box-shadow: 0 0 0 2rpx rgba(60, 156, 255, 0.25);
}

.see-license-plate__cell--dot {
  flex: 0 0 20rpx;
  border: none;
  background: transparent;
}

.see-license-plate__cell--new-energy {
  border-style: dashed;
  border-color: var(--see-success, #19be6b);
}

.see-license-plate__char {
  font-size: 34rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
}

.see-license-plate__dot {
  font-size: 40rpx;
  color: var(--see-text-color, #323233);
}

.see-license-plate__hint {
  font-size: 18rpx;
  color: var(--see-success, #19be6b);
  writing-mode: vertical-rl;
}

.see-license-plate__toggle {
  align-self: flex-end;
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  border: 1px solid var(--see-success, #19be6b);
}

.see-license-plate__toggle-text {
  font-size: 22rpx;
  color: var(--see-success, #19be6b);
}
</style>
