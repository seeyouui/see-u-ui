<template>
  <view class="see-coupon-list" role="region" :aria-label="resolvedAriaLabel">
    <view class="see-coupon-list__tabs" role="tablist">
      <view
        id="see-coupon-list-tab-enabled"
        class="see-coupon-list__tab"
        :class="{ 'see-coupon-list__tab--active': activeTab === 'enabled' }"
        role="tab"
        :aria-selected="activeTab === 'enabled'"
        aria-controls="see-coupon-list-panel-enabled"
        @tap="activeTab = 'enabled'"
      >
        <text class="see-coupon-list__tab-text">{{ enabledTitle }}{{ isShowCount ? '(' + coupons.length + ')' : '' }}</text>
      </view>
      <view
        id="see-coupon-list-tab-disabled"
        class="see-coupon-list__tab"
        :class="{ 'see-coupon-list__tab--active': activeTab === 'disabled' }"
        role="tab"
        :aria-selected="activeTab === 'disabled'"
        aria-controls="see-coupon-list-panel-disabled"
        @tap="activeTab = 'disabled'"
      >
        <text class="see-coupon-list__tab-text">{{ disabledTitle }}{{ isShowCount ? '(' + disabledCoupons.length + ')' : '' }}</text>
      </view>
    </view>

    <view
      v-show="activeTab === 'enabled'"
      id="see-coupon-list-panel-enabled"
      class="see-coupon-list__panel"
      role="tabpanel"
      aria-labelledby="see-coupon-list-tab-enabled"
    >
      <view v-if="!coupons.length" class="see-coupon-list__empty">
        <slot name="empty">
          <text class="see-coupon-list__empty-text">{{ emptyText }}</text>
        </slot>
      </view>
      <view
        v-for="(item, index) in coupons"
        :key="item.id"
        class="see-coupon-list__row"
        :class="{ 'see-coupon-list__row--checked': isChecked(item) }"
        role="radio"
        :aria-checked="isChecked(item) ? 'true' : 'false'"
        :aria-label="rowAriaLabel(item)"
        @tap="handleSelect(item, index)"
      >
        <view v-if="isSwitchable" class="see-coupon-list__check" :style="checkStyle(item)" aria-hidden="true">
          <text v-if="isChecked(item)" class="see-coupon-list__check-mark">✓</text>
        </view>
        <view class="see-coupon-list__card">
          <see-coupon
            :amount="item.amount"
            :unit="item.unit || '¥'"
            :discount-text="item.discountText"
            :condition="item.condition"
            :title="item.title"
            :description="item.description"
            :valid-date="item.validDate"
            :status="item.status || 'available'"
            :type="item.type || 'primary'"
            :tag="item.tag"
            :is-disabled="false"
            button-text=" "
          />
        </view>
      </view>
    </view>

    <view
      v-show="activeTab === 'disabled'"
      id="see-coupon-list-panel-disabled"
      class="see-coupon-list__panel"
      role="tabpanel"
      aria-labelledby="see-coupon-list-tab-disabled"
    >
      <view v-if="!disabledCoupons.length" class="see-coupon-list__empty">
        <slot name="disabled-empty">
          <text class="see-coupon-list__empty-text">{{ emptyText }}</text>
        </slot>
      </view>
      <view
        v-for="(item, index) in disabledCoupons"
        :key="'d-' + item.id"
        class="see-coupon-list__row see-coupon-list__row--disabled"
        role="button"
        aria-disabled="true"
        :aria-label="rowAriaLabel(item, true)"
        @tap="emit('onClickDisabled', item, index)"
      >
        <view class="see-coupon-list__card">
          <see-coupon
            :amount="item.amount"
            :unit="item.unit || '¥'"
            :discount-text="item.discountText"
            :condition="item.condition || item.reason"
            :title="item.title"
            :description="item.description"
            :valid-date="item.validDate"
            :status="item.status || 'expired'"
            :type="item.type || 'primary'"
            :tag="item.tag"
            :is-disabled="true"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCouponList 优惠券列表
 * @description 可用/不可用分组、选中、空状态，内嵌 SeeCoupon。
 * @tutorial https://www.seeuui.cn/components/coupon-list/
 */
import { computed, ref } from 'vue'
import SeeCoupon from '../see-coupon/see-coupon.vue'
import type { SeeCouponListProps, SeeCouponListEmits, CouponListItem } from './type'

defineOptions({ name: 'SeeCouponList' })

const props = withDefaults(defineProps<SeeCouponListProps>(), {
  modelValue: '',
  coupons: () => [],
  disabledCoupons: () => [],
  enabledTitle: '可使用',
  disabledTitle: '不可用',
  isShowCount: true,
  isSwitchable: true,
  emptyText: '暂无优惠券',
  ariaLabel: ''
})

const emit = defineEmits<SeeCouponListEmits>()

const activeTab = ref<'enabled' | 'disabled'>('enabled')
const resolvedAriaLabel = computed(() => props.ariaLabel || '优惠券列表')
const activeColor = 'var(--see-primary, #3c9cff)'

function rowAriaLabel(item: CouponListItem, disabled = false): string {
  const parts = [item.title, item.discountText || (item.amount != null ? String(item.amount) : ''), item.condition || item.reason]
    .filter(Boolean)
    .map(String)
  const base = parts.join('，') || String(item.id)
  return disabled ? base + '，不可用' : base
}

const isChecked = (item: CouponListItem) => String(item.id) === String(props.modelValue)

const checkStyle = (item: CouponListItem) => {
  if (!isChecked(item)) return undefined
  return { borderColor: activeColor, background: activeColor }
}

const handleSelect = (item: CouponListItem, index: number) => {
  emit('onClickCoupon', item, index)
  if (!props.isSwitchable) return
  if (String(item.id) === String(props.modelValue)) {
    emit('update:modelValue', '')
    emit('onChange', null, -1)
    return
  }
  emit('update:modelValue', item.id)
  emit('onChange', item, index)
}
</script>

<style lang="scss" scoped>
.see-coupon-list {
  width: 100%;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}

.see-coupon-list__tabs {
  display: flex;
  background: var(--see-bg-color, #fff);
  border-bottom: 1rpx solid var(--see-border-color, #ebedf0);
}

.see-coupon-list__tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  position: relative;
}

.see-coupon-list__tab--active .see-coupon-list__tab-text {
  color: var(--see-primary, #3c9cff);
  font-weight: 600;
}

.see-coupon-list__tab--active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 64rpx;
  height: 6rpx;
  border-radius: 6rpx;
  background: var(--see-primary, #3c9cff);
  transform: translateX(-50%);
}

.see-coupon-list__tab-text {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-coupon-list__panel {
  padding: 24rpx;
  box-sizing: border-box;
}

.see-coupon-list__empty {
  padding: 80rpx 24rpx;
  text-align: center;
}

.see-coupon-list__empty-text {
  font-size: 28rpx;
  color: var(--see-tips-color, #969799);
}

.see-coupon-list__row {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.see-coupon-list__row--disabled {
  opacity: 0.85;
}

.see-coupon-list__check {
  flex-shrink: 0;
  width: 40rpx;
  height: 40rpx;
  margin-right: 16rpx;
  border-radius: 50%;
  border: 2rpx solid var(--see-border-color, #c8c9cc);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background: transparent;
}

.see-coupon-list__check-mark {
  font-size: 24rpx;
  line-height: 1;
  color: var(--see-dark-text, #fff);
}

.see-coupon-list__card {
  flex: 1;
  min-width: 0;
}
</style>
