<template>
  <view class="see-contact-list" role="list" :aria-label="resolvedAriaLabel">
    <view v-if="!list.length" class="see-contact-list__empty">
      <slot name="empty">
        <text class="see-contact-list__empty-text">暂无联系人</text>
      </slot>
    </view>

    <view
      v-for="(item, index) in list"
      :key="item.id"
      class="see-contact-list__item"
      role="listitem"
      :aria-selected="isChecked(item)"
      @tap="handleClickItem(item, index)"
    >
      <view class="see-contact-list__radio" :style="radioStyle(item)" aria-hidden="true">
        <view v-if="isChecked(item)" class="see-contact-list__radio-dot" />
      </view>
      <view class="see-contact-list__content">
        <view class="see-contact-list__row">
          <text class="see-contact-list__name">{{ item.name }}</text>
          <text v-if="item.isDefault && defaultTagText" class="see-contact-list__tag">{{ defaultTagText }}</text>
        </view>
        <text class="see-contact-list__tel">{{ item.tel }}</text>
      </view>
      <view class="see-contact-list__edit" role="button" :aria-label="'编辑' + item.name" @tap.stop="handleEdit(item, index)">
        <slot name="edit-icon">
          <text class="see-contact-list__edit-icon">✎</text>
        </slot>
      </view>
    </view>

    <view v-if="isShowAddButton" class="see-contact-list__bottom">
      <view class="see-contact-list__add" role="button" :aria-label="addText" @tap="emit('onAdd')">
        <text class="see-contact-list__add-text">{{ addText }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeContactList 联系人列表
 * @description 联系人列表。支持选中、默认标签、编辑与底部新建。
 * @tutorial https://www.seeuui.cn/components/contact-list/
 */
import { computed } from 'vue'
import type { SeeContactListProps, SeeContactListEmits, ContactListItem } from './type'

defineOptions({ name: 'SeeContactList' })

const props = withDefaults(defineProps<SeeContactListProps>(), {
  modelValue: '',
  list: () => [],
  defaultTagText: '默认',
  addText: '新建联系人',
  isShowAddButton: true,
  checkedColor: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeContactListEmits>()

const resolvedAriaLabel = computed(() => props.ariaLabel || '联系人列表')
const activeColor = computed(() => props.checkedColor || 'var(--see-primary, #3c9cff)')

const isChecked = (item: ContactListItem) => String(item.id) === String(props.modelValue)

const radioStyle = (item: ContactListItem) => {
  if (!isChecked(item)) return undefined
  return {
    borderColor: activeColor.value,
    background: activeColor.value
  }
}

const handleClickItem = (item: ContactListItem, index: number) => {
  emit('onClickItem', item, index)
  if (String(item.id) === String(props.modelValue)) return
  emit('update:modelValue', item.id)
  emit('onSelect', item, index)
}

const handleEdit = (item: ContactListItem, index: number) => {
  emit('onEdit', item, index)
}
</script>

<style lang="scss" scoped>
.see-contact-list {
  width: 100%;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}

.see-contact-list__empty {
  padding: 80rpx 24rpx;
  text-align: center;
}

.see-contact-list__empty-text {
  font-size: 28rpx;
  color: var(--see-tips-color, #969799);
}

.see-contact-list__item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  margin-bottom: 16rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-contact-list__radio {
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

.see-contact-list__radio-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: var(--see-dark-text, #fff);
}

.see-contact-list__content {
  flex: 1;
  min-width: 0;
}

.see-contact-list__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 8rpx;
}

.see-contact-list__name {
  font-size: 30rpx;
  font-weight: 500;
  color: var(--see-text-color, #323233);
  margin-right: 12rpx;
}

.see-contact-list__tag {
  font-size: 20rpx;
  line-height: 1.2;
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
  color: var(--see-primary, #3c9cff);
  background: var(--see-primary-light, #ecf5ff);
}

.see-contact-list__tel {
  display: block;
  font-size: 26rpx;
  color: var(--see-tips-color, #969799);
}

.see-contact-list__edit {
  flex-shrink: 0;
  padding: 12rpx 8rpx 12rpx 20rpx;
}

.see-contact-list__edit-icon {
  font-size: 32rpx;
  color: var(--see-tips-color, #969799);
}

.see-contact-list__bottom {
  position: sticky;
  bottom: 0;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-bottom-bar-shadow, 0 -4rpx 16rpx rgba(0, 0, 0, 0.06));
}

.see-contact-list__add {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80rpx;
  border-radius: 999rpx;
  background: var(--see-primary, #3c9cff);
}

.see-contact-list__add-text {
  font-size: 28rpx;
  font-weight: 500;
  color: var(--see-dark-text, #fff);
}
</style>
