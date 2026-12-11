<template>
  <view
    class="see-coupon-cell"
    :class="{
      'see-coupon-cell--editable': editable,
      'see-coupon-cell--border': border,
      'see-coupon-cell--selected': isSelected
    }"
    role="button"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="editable ? undefined : 'true'"
    @tap="handleClick"
  >
    <view class="see-coupon-cell__title">
      <slot name="title">
        <text class="see-coupon-cell__title-text">{{ title }}</text>
      </slot>
    </view>

    <view class="see-coupon-cell__value">
      <slot name="value" :text="valueText" :selected="isSelected" :coupon="chosenCoupon">
        <text class="see-coupon-cell__value-text" :class="{ 'see-coupon-cell__value-text--selected': isSelected }">{{ valueText }}</text>
      </slot>
    </view>

    <view v-if="editable" class="see-coupon-cell__arrow" aria-hidden="true">
      <slot name="extra">
        <text class="see-coupon-cell__arrow-text">›</text>
      </slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCouponCell 优惠券单元格
 * @description 结算页优惠券入口。展示已选优惠或可用数量，点击可打开 CouponList。
 * @tutorial https://www.seeuui.cn/components/coupon-cell/
 */
import { computed } from 'vue'
import type { CouponListItem } from '../see-coupon-list/type'
import type { SeeCouponCellProps, SeeCouponCellEmits } from './type'

defineOptions({ name: 'SeeCouponCell' })

const props = withDefaults(defineProps<SeeCouponCellProps>(), {
  title: '优惠券',
  editable: true,
  border: true,
  currency: '¥',
  coupons: () => [],
  chosenId: '',
  emptyText: '暂无可用',
  countText: '有 {count} 张可用',
  ariaLabel: ''
})

const emit = defineEmits<SeeCouponCellEmits>()

const chosenCoupon = computed<CouponListItem | null>(() => {
  if (props.chosenId === '' || props.chosenId === null || props.chosenId === undefined) {
    return null
  }
  return props.coupons.find((item) => String(item.id) === String(props.chosenId)) || null
})

const isSelected = computed(() => !!chosenCoupon.value)

const formatAmount = (coupon: CouponListItem) => {
  if (coupon.discountText) return coupon.discountText
  const unit = coupon.unit || props.currency
  if (coupon.amount === undefined || coupon.amount === null || coupon.amount === '') {
    return coupon.title || ''
  }
  return `-${unit}${coupon.amount}`
}

const valueText = computed(() => {
  if (chosenCoupon.value) {
    return formatAmount(chosenCoupon.value)
  }
  if (!props.coupons.length) {
    return props.emptyText
  }
  return props.countText.replace('{count}', String(props.coupons.length))
})

const resolvedAriaLabel = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return `${props.title}，${valueText.value}`
})

const handleClick = () => {
  if (!props.editable) return
  emit('onClick')
}
</script>

<style lang="scss" scoped>
.see-coupon-cell {
  display: flex;
  align-items: center;
  padding: 24rpx 30rpx;
  min-height: 96rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-coupon-cell--border {
  border-bottom: 1px solid var(--see-border-color, #ebedf0);
}

.see-coupon-cell--editable:active {
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-coupon-cell__title {
  flex-shrink: 0;
  margin-right: 24rpx;
}

.see-coupon-cell__title-text {
  font-size: 28rpx;
  color: var(--see-main-color, var(--see-text-color, #323233));
}

.see-coupon-cell__value {
  flex: 1;
  min-width: 0;
  text-align: right;
}

.see-coupon-cell__value-text {
  font-size: 26rpx;
  color: var(--see-tips-color, #969799);
}

.see-coupon-cell__value-text--selected {
  color: var(--see-error, #ee0a24);
  font-weight: 500;
}

.see-coupon-cell__arrow {
  flex-shrink: 0;
  margin-left: 10rpx;
}

.see-coupon-cell__arrow-text {
  font-size: 32rpx;
  line-height: 1;
  color: var(--see-tips-color, #969799);
}
</style>
