<template>
  <view ref="rootRef" class="see-address-list" role="list" :aria-label="resolvedAriaLabel">
    <view v-if="!safeList.length && !safeDisabledList.length" class="see-address-list__empty">
      <slot name="empty">
        <text class="see-address-list__empty-text">暂无收货地址</text>
      </slot>
    </view>

    <view
      v-for="(item, index) in safeList"
      :key="item.id"
      class="see-address-list__item"
      :class="{ 'see-address-list__item--disabled': item.isDisabled }"
      role="listitem"
      :aria-selected="isSwitchable ? isChecked(item) : undefined"
      :aria-disabled="item.isDisabled ? 'true' : undefined"
      :data-index="index"
      :tabindex="itemTabIndex(index)"
      @tap="handleClickItem(item, index, false)"
      @keydown="handleItemKeydown($event, item, index, false)"
    >
      <view v-if="isSwitchable" class="see-address-list__radio" :style="radioStyle(item)" aria-hidden="true">
        <view v-if="isChecked(item)" class="see-address-list__radio-dot" />
      </view>
      <view class="see-address-list__content">
        <view class="see-address-list__row">
          <text class="see-address-list__name">{{ item.name }}</text>
          <text class="see-address-list__tel">{{ item.tel }}</text>
          <text v-if="item.isDefault && defaultTagText" class="see-address-list__tag">{{ defaultTagText }}</text>
        </view>
        <text class="see-address-list__address">{{ item.address }}</text>
      </view>
      <view
        class="see-address-list__edit"
        role="button"
        :aria-label="'编辑' + item.name"
        tabindex="0"
        @tap.stop="handleEdit(item, index)"
        @keydown.stop="onButtonKeydown($event, () => handleEdit(item, index))"
      >
        <slot name="edit-icon">
          <text class="see-address-list__edit-icon">✎</text>
        </slot>
      </view>
    </view>

    <view v-if="safeDisabledList.length" class="see-address-list__disabled">
      <text class="see-address-list__disabled-title">{{ disabledText }}</text>
      <view
        v-for="(item, index) in safeDisabledList"
        :key="'d-' + item.id"
        class="see-address-list__item see-address-list__item--disabled"
        role="listitem"
        aria-disabled="true"
        tabindex="-1"
        @tap="handleClickItem(item, index, true)"
        @keydown="handleItemKeydown($event, item, index, true)"
      >
        <view class="see-address-list__content">
          <view class="see-address-list__row">
            <text class="see-address-list__name">{{ item.name }}</text>
            <text class="see-address-list__tel">{{ item.tel }}</text>
          </view>
          <text class="see-address-list__address">{{ item.address }}</text>
        </view>
        <view
          class="see-address-list__edit"
          role="button"
          :aria-label="'编辑' + item.name"
          tabindex="0"
          @tap.stop="handleEdit(item, index)"
          @keydown.stop="onButtonKeydown($event, () => handleEdit(item, index))"
        >
          <text class="see-address-list__edit-icon">✎</text>
        </view>
      </view>
    </view>

    <view v-if="isShowAddButton" class="see-address-list__bottom">
      <view
        class="see-address-list__add"
        role="button"
        :aria-label="addButtonText"
        tabindex="0"
        @tap="emit('onAdd')"
        @keydown="onButtonKeydown($event, () => emit('onAdd'))"
      >
        <text class="see-address-list__add-text">{{ addButtonText }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAddressList 地址列表
 * @description 收货地址列表，支持选中、默认标签、不可配送分组、编辑与新增
 * @tutorial https://www.seeuui.cn/components/address-list/
 */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { SeeAddressListProps, SeeAddressListEmits, AddressListItem } from './type'

defineOptions({ name: 'SeeAddressList' })

const props = withDefaults(defineProps<SeeAddressListProps>(), {
  modelValue: '',
  list: () => [],
  disabledList: () => [],
  disabledText: '以下地址超出配送范围',
  defaultTagText: '默认',
  addButtonText: '新增地址',
  isShowAddButton: true,
  isSwitchable: true,
  checkedColor: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeAddressListEmits>()

const rootRef = ref<unknown>(null)
let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

const resolvedAriaLabel = computed(() => props.ariaLabel || '地址列表')

const activeColor = computed(() => props.checkedColor || 'var(--see-primary, #3c9cff)')

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'

/** list / disabledList 非数组时按空列表处理；null / 非对象的条目会被忽略 */
const toSafeList = (raw: unknown): AddressListItem[] => {
  if (!Array.isArray(raw)) return []
  return raw.filter((o): o is AddressListItem => isRecord(o))
}
const safeList = computed(() => toSafeList(props.list))
const safeDisabledList = computed(() => toSafeList(props.disabledList))

const isChecked = (item: AddressListItem) => String(item.id) === String(props.modelValue)

const radioStyle = (item: AddressListItem) => {
  if (!isChecked(item)) return undefined
  return {
    borderColor: activeColor.value,
    background: activeColor.value
  }
}

const handleClickItem = (item: AddressListItem, index: number, fromDisabled: boolean) => {
  emit('onClickItem', item, index)
  if (fromDisabled || item.isDisabled || !props.isSwitchable) return
  if (String(item.id) === String(props.modelValue)) return
  emit('update:modelValue', item.id)
  emit('onSelect', item, index)
}

const handleEdit = (item: AddressListItem, index: number) => {
  emit('onEdit', item, index)
}

// ==================== 键盘操作（H5） ====================

/** roving tabindex：第一个选中且可用的地址，否则第一个可用地址 */
const focusableIndex = computed(() => {
  const list = safeList.value
  const selected = list.findIndex((item) => !item.isDisabled && isChecked(item))
  if (selected !== -1) return selected
  return list.findIndex((item) => !item.isDisabled)
})

const itemTabIndex = (index: number) => {
  if (safeList.value[index]?.isDisabled) return -1
  return index === focusableIndex.value ? 0 : -1
}

const isActivateKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'

/** 编辑 / 新增按钮：Enter / Space 激活，阻止 Space 滚动页面，忽略长按重复 */
const onButtonKeydown = (e: KeyboardEvent, handler: () => void) => {
  // #ifdef H5
  if (!isActivateKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handler()
  // #endif
}

const focusItem = (index: number) => {
  nextTick(() => {
    if (isUnmounted) return
    const raw = rootRef.value as { $el?: HTMLElement } | HTMLElement | null
    const root = raw && '$el' in raw ? raw.$el : (raw as HTMLElement | null)
    const items = root && root.querySelectorAll ? Array.from(root.querySelectorAll('.see-address-list__item[data-index]')) : []
    const target = items.find((n) => n.getAttribute('data-index') === String(index)) as HTMLElement | undefined
    if (target && typeof target.focus === 'function') target.focus()
  })
}

const handleItemKeydown = (e: KeyboardEvent, item: AddressListItem, index: number, fromDisabled: boolean) => {
  // #ifdef H5
  if (isUnmounted) return
  // 编辑按钮的 keydown 已通过 .stop 阻止冒泡，不会到达这里
  if (isActivateKey(e)) {
    e.preventDefault?.()
    if (e.repeat) return
    handleClickItem(item, index, fromDisabled)
    return
  }
  if (fromDisabled) return
  const list = safeList.value
  const enabled = list.map((_, i) => i).filter((i) => !list[i].isDisabled)
  if (enabled.length === 0) return
  const current = enabled.indexOf(index)
  let target: number | undefined
  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowRight':
      target = enabled[(Math.max(current, 0) + 1) % enabled.length]
      break
    case 'ArrowUp':
    case 'ArrowLeft':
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
  if (target === undefined || target === index) return
  // 方向键只移动焦点，不改变选中项
  focusItem(target)
  // #endif
}
</script>

<style lang="scss" scoped>
.see-address-list {
  width: 100%;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}

.see-address-list__empty {
  padding: 80rpx 24rpx;
  text-align: center;
}

.see-address-list__empty-text {
  font-size: 28rpx;
  color: var(--see-tips-color, #969799);
}

.see-address-list__item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  margin-bottom: 16rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-address-list__item--disabled {
  opacity: 0.55;
}

.see-address-list__radio {
  flex-shrink: 0;
  width: 36rpx;
  height: 36rpx;
  margin-right: 20rpx;
  border-radius: 50%;
  border: 2rpx solid var(--see-border-color, #c8c9cc);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background: transparent;
}

.see-address-list__radio-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: var(--see-dark-text, #fff);
}

.see-address-list__content {
  flex: 1;
  min-width: 0;
}

.see-address-list__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 8rpx;
}

.see-address-list__name {
  font-size: 30rpx;
  font-weight: 500;
  color: var(--see-text-color, #323233);
  margin-right: 16rpx;
}

.see-address-list__tel {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
  margin-right: 12rpx;
}

.see-address-list__tag {
  font-size: 20rpx;
  line-height: 1.2;
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
  color: var(--see-primary, #3c9cff);
  background: var(--see-primary-light, #ecf5ff);
}

.see-address-list__address {
  display: block;
  font-size: 26rpx;
  color: var(--see-tips-color, #969799);
  line-height: 1.5;
}

.see-address-list__edit {
  flex-shrink: 0;
  padding: 12rpx 8rpx 12rpx 20rpx;
}

.see-address-list__edit-icon {
  font-size: 32rpx;
  color: var(--see-tips-color, #969799);
}

.see-address-list__disabled {
  margin-top: 8rpx;
}

.see-address-list__disabled-title {
  display: block;
  padding: 16rpx 24rpx;
  font-size: 26rpx;
  color: var(--see-tips-color, #969799);
}

.see-address-list__bottom {
  position: sticky;
  bottom: 0;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-bottom-bar-shadow, 0 -4rpx 16rpx rgba(0, 0, 0, 0.06));
}

.see-address-list__add {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80rpx;
  border-radius: 999rpx;
  background: var(--see-primary, #3c9cff);
}

.see-address-list__add-text {
  font-size: 28rpx;
  font-weight: 500;
  color: var(--see-dark-text, #fff);
}
</style>
