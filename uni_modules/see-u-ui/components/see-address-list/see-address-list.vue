<template>
  <view class="see-address-list" role="list" :aria-label="resolvedAriaLabel">
    <view v-if="!list.length && !disabledList.length" class="see-address-list__empty">
      <slot name="empty">
        <text class="see-address-list__empty-text">暂无收货地址</text>
      </slot>
    </view>

    <view
      v-for="(item, index) in list"
      :key="item.id"
      class="see-address-list__item"
      :class="{ 'see-address-list__item--disabled': item.isDisabled }"
      role="listitem"
      :aria-selected="isSwitchable ? isChecked(item) : undefined"
      @tap="handleClickItem(item, index, false)"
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
      <view class="see-address-list__edit" role="button" :aria-label="'编辑' + item.name" @tap.stop="handleEdit(item, index)">
        <slot name="edit-icon">
          <text class="see-address-list__edit-icon">✎</text>
        </slot>
      </view>
    </view>

    <view v-if="disabledList.length" class="see-address-list__disabled">
      <text class="see-address-list__disabled-title">{{ disabledText }}</text>
      <view
        v-for="(item, index) in disabledList"
        :key="'d-' + item.id"
        class="see-address-list__item see-address-list__item--disabled"
        role="listitem"
        aria-disabled="true"
        @tap="handleClickItem(item, index, true)"
      >
        <view class="see-address-list__content">
          <view class="see-address-list__row">
            <text class="see-address-list__name">{{ item.name }}</text>
            <text class="see-address-list__tel">{{ item.tel }}</text>
          </view>
          <text class="see-address-list__address">{{ item.address }}</text>
        </view>
        <view class="see-address-list__edit" role="button" :aria-label="'编辑' + item.name" @tap.stop="handleEdit(item, index)">
          <text class="see-address-list__edit-icon">✎</text>
        </view>
      </view>
    </view>

    <view v-if="isShowAddButton" class="see-address-list__bottom">
      <view class="see-address-list__add" role="button" :aria-label="addButtonText" @tap="emit('onAdd')">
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
import { computed } from 'vue'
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

const resolvedAriaLabel = computed(() => props.ariaLabel || '地址列表')

const activeColor = computed(() => props.checkedColor || 'var(--see-primary, #3c9cff)')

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
