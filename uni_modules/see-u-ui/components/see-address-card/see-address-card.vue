<template>
  <view
    class="see-address-card"
    :class="{ 'see-address-card--disabled': isDisabled }"
    role="button"
    :aria-label="resolvedAria"
    :aria-disabled="isDisabled ? 'true' : undefined"
    @tap="handleClick"
  >
    <view class="see-address-card__icon" aria-hidden="true">
      <text class="see-address-card__icon-text">&#128205;</text>
    </view>
    <view class="see-address-card__content">
      <template v-if="isEmpty">
        <text class="see-address-card__empty">{{ resolvedEmpty }}</text>
      </template>
      <template v-else>
        <view class="see-address-card__row">
          <text v-if="name" class="see-address-card__name">{{ name }}</text>
          <text v-if="phone" class="see-address-card__phone">{{ phone }}</text>
          <text v-if="isDefault" class="see-address-card__tag see-address-card__tag--default">{{ resolvedDefault }}</text>
          <text v-if="tag" class="see-address-card__tag">{{ tag }}</text>
        </view>
        <text v-if="address" class="see-address-card__address">{{ address }}</text>
      </template>
    </view>
    <text v-if="isEditable && !isEmpty" class="see-address-card__edit" role="button" :aria-label="t('addressCard.edit')" @tap.stop="handleEdit">
      {{ t('addressCard.edit') }}
    </text>
    <text v-if="isArrow" class="see-address-card__arrow" aria-hidden="true">&#8250;</text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAddressCard 收货地址卡片
 * @description 收货地址卡片：展示收货人、手机号、详细地址与标签，支持箭头、编辑按钮与空状态。
 * @tutorial https://www.seeuui.cn/components/address-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeAddressCardEmits, SeeAddressCardExpose, SeeAddressCardProps } from './type'

defineOptions({ name: 'SeeAddressCard' })

const props = withDefaults(defineProps<SeeAddressCardProps>(), {
  name: '',
  phone: '',
  address: '',
  isDefault: false,
  defaultText: '',
  tag: '',
  isArrow: true,
  isEditable: false,
  emptyText: '',
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeAddressCardEmits>()
const { t } = useI18n()

const isEmpty = computed(() => !props.name && !props.address)

const resolvedDefault = computed(() => props.defaultText || t('addressCard.default'))
const resolvedEmpty = computed(() => props.emptyText || t('addressCard.empty'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  if (isEmpty.value) return resolvedEmpty.value
  return [props.name, props.phone, props.address].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleEdit = () => {
  if (props.isDisabled) return
  emit('onEdit')
}

defineExpose<SeeAddressCardExpose>({
  get isEmpty() {
    return isEmpty.value
  }
})
</script>

<style lang="scss" scoped>
.see-address-card {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-radius: 16rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-address-card--disabled {
  opacity: 0.55;
}

.see-address-card__icon {
  flex-shrink: 0;
  width: 56rpx;
  height: 56rpx;
  margin-right: 20rpx;
  border-radius: 50%;
  background: var(--see-bg-color-secondary, #f2f3f5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-address-card__icon-text {
  font-size: 30rpx;
  line-height: 1;
}

.see-address-card__content {
  flex: 1;
  min-width: 0;
}

.see-address-card__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
}

.see-address-card__name {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
}

.see-address-card__phone {
  font-size: 26rpx;
  color: var(--see-content-color, #646566);
}

.see-address-card__tag {
  padding: 0 8rpx;
  border: 1px solid var(--see-border-color, #dcdee0);
  border-radius: 6rpx;
  font-size: 20rpx;
  line-height: 1.5;
  color: var(--see-content-color, #646566);
}

.see-address-card__tag--default {
  border-color: var(--see-error, #ee0a24);
  color: var(--see-error, #ee0a24);
}

.see-address-card__address {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  line-height: 1.5;
  color: var(--see-text-color, #323233);
}

.see-address-card__empty {
  font-size: 28rpx;
  color: var(--see-tips-color, #969799);
}

.see-address-card__edit {
  flex-shrink: 0;
  margin-left: 16rpx;
  padding: 4rpx 16rpx;
  border: 1px solid var(--see-border-color, #dcdee0);
  border-radius: 999rpx;
  font-size: 22rpx;
  color: var(--see-text-color, #323233);
}

.see-address-card__arrow {
  flex-shrink: 0;
  margin-left: 12rpx;
  font-size: 36rpx;
  line-height: 1;
  color: var(--see-tips-color, #969799);
}
</style>
