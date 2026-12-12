<template>
  <view class="see-check-list" role="listbox" :aria-label="listAria" :aria-multiselectable="props.multiple ? 'true' : 'false'">
    <see-cell-group :title="props.title" :is-inset="props.isInset">
      <see-cell
        v-for="opt in props.options"
        :key="String(opt.value)"
        :title="opt.title"
        :label="opt.label"
        :border="true"
        click-effect="background"
        :class="{
          'see-check-list__item--disabled': opt.isDisabled,
          'see-check-list__item--checked': isChecked(opt.value)
        }"
        role="option"
        :aria-selected="isChecked(opt.value) ? 'true' : 'false'"
        :aria-disabled="opt.isDisabled ? 'true' : undefined"
        @on-click="() => handleSelect(opt)"
      >
        <template #right>
          <text v-if="isChecked(opt.value)" class="see-check-list__check" :style="{ color: props.checkedColor }" aria-hidden="true">✓</text>
        </template>
      </see-cell>
    </see-cell-group>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCheckList 可勾选列表
 * @description 单元格风格单选/多选列表，支持 max、禁用项与 inset 分组。
 * @tutorial https://www.seeuui.cn/components/check-list/
 * @property {Array|String|Number} modelValue 选中值
 * @property {Array} options 选项
 * @property {Boolean} multiple 是否多选
 * @property {Number} max 多选最大数量
 * @property {Boolean} isInset 圆角卡片
 * @property {String} title 分组标题
 * @property {String} checkedColor 选中色
 * @property {String} ariaLabel 无障碍标签
 * @event {Function} onChange 选中变化
 * @event {Function} onDisabledClick 点击禁用项
 */
import { computed } from 'vue'
import SeeCell from '../see-cell/see-cell.vue'
import SeeCellGroup from '../see-cell-group/see-cell-group.vue'
import type { CheckListOption, SeeCheckListEmits, SeeCheckListProps } from './type'

defineOptions({ name: 'SeeCheckList' })

const props = withDefaults(defineProps<SeeCheckListProps>(), {
  options: () => [],
  multiple: true,
  max: 0,
  isInset: false,
  title: '',
  checkedColor: 'var(--see-primary)',
  ariaLabel: ''
})

const emit = defineEmits<SeeCheckListEmits>()

const listAria = computed(() => props.ariaLabel || props.title || undefined)

const selectedSet = computed(() => {
  const v = props.modelValue
  if (v === undefined || v === null || v === '') return new Set<string | number>()
  if (Array.isArray(v)) return new Set(v)
  return new Set([v])
})

const isChecked = (value: string | number) => selectedSet.value.has(value)

const handleSelect = (opt: CheckListOption) => {
  if (opt.isDisabled) {
    emit('onDisabledClick', opt)
    return
  }

  if (!props.multiple) {
    const next = opt.value
    emit('update:modelValue', next)
    emit('onChange', next, opt)
    return
  }

  const next = new Set(selectedSet.value)
  if (next.has(opt.value)) {
    next.delete(opt.value)
  } else {
    if (props.max > 0 && next.size >= props.max) {
      return
    }
    next.add(opt.value)
  }
  const arr = Array.from(next)
  emit('update:modelValue', arr)
  emit('onChange', arr, opt)
}
</script>

<style lang="scss" scoped>
.see-check-list__check {
  font-size: 32rpx;
  font-weight: 600;
  line-height: 1;
}

.see-check-list__item--disabled {
  opacity: 0.45;
}
</style>
