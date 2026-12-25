<template>
  <view
    class="see-cart-bar"
    :class="{ 'see-cart-bar--fixed': isFixed, 'see-cart-bar--safe': isSafeArea }"
    :style="rootStyle"
    role="region"
    :aria-label="resolvedAria"
  >
    <view
      class="see-cart-bar__check"
      role="checkbox"
      :aria-checked="isCheckedAll ? 'true' : 'false'"
      :aria-label="t('cartBar.selectAll')"
      :aria-disabled="isDisabled ? 'true' : 'false'"
      :tabindex="isDisabled ? -1 : 0"
      @tap.stop="toggleAll"
      @keydown="onKeyActivate($event, toggleAll)"
    >
      <view class="see-cart-bar__box" :class="{ 'see-cart-bar__box--on': isCheckedAll }" aria-hidden="true">
        <text v-if="isCheckedAll" class="see-cart-bar__tick">&#10003;</text>
      </view>
      <text class="see-cart-bar__check-text">{{ t('cartBar.selectAll') }}</text>
    </view>

    <view class="see-cart-bar__spacer" />

    <view v-if="!isEdit" class="see-cart-bar__total">
      <view class="see-cart-bar__total-row">
        <text class="see-cart-bar__total-label">{{ t('cartBar.total') }}</text>
        <text class="see-cart-bar__currency">{{ displayCurrency }}</text>
        <text class="see-cart-bar__price">{{ totalText }}</text>
      </view>
      <text class="see-cart-bar__count">{{ t('cartBar.checked', { count: normalizedCount }) }}</text>
    </view>

    <view
      v-if="!isEdit"
      class="see-cart-bar__btn see-cart-bar__btn--checkout"
      :class="{ 'see-cart-bar__btn--disabled': checkoutDisabled }"
      role="button"
      :aria-disabled="checkoutDisabled ? 'true' : 'false'"
      :aria-label="checkoutLabel"
      :tabindex="checkoutDisabled ? -1 : 0"
      @tap.stop="handleCheckout"
      @keydown="onKeyActivate($event, handleCheckout)"
    >
      <text class="see-cart-bar__btn-text">{{ checkoutLabel }}</text>
    </view>
    <view
      v-else
      class="see-cart-bar__btn see-cart-bar__btn--delete"
      :class="{ 'see-cart-bar__btn--disabled': deleteDisabled }"
      role="button"
      :aria-disabled="deleteDisabled ? 'true' : 'false'"
      :aria-label="deleteLabel"
      :tabindex="deleteDisabled ? -1 : 0"
      @tap.stop="handleDelete"
      @keydown="onKeyActivate($event, handleDelete)"
    >
      <text class="see-cart-bar__btn-text see-cart-bar__btn-text--delete">{{ deleteLabel }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeCartBar 购物车栏
 * @description 购物车底部栏：全选、合计金额、已选件数与结算按钮，编辑模式下切换为删除按钮。
 * @tutorial https://www.seeuui.cn/components/cart-bar/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeCartBarEmits, SeeCartBarExpose, SeeCartBarProps } from './type'

defineOptions({ name: 'SeeCartBar' })

const props = withDefaults(defineProps<SeeCartBarProps>(), {
  isCheckedAll: false,
  checkedCount: 0,
  totalPrice: 0,
  currency: '¥',
  isEdit: false,
  checkoutText: '',
  deleteText: '',
  isDisabled: false,
  isFixed: true,
  isSafeArea: true,
  zIndex: 100,
  ariaLabel: ''
})

const emit = defineEmits<SeeCartBarEmits>()
const { t } = useI18n()

const totalText = computed(() => {
  const raw = props.totalPrice as unknown
  const n = typeof raw === 'number' ? raw : parseFloat(typeof raw === 'string' ? raw || '0' : '0')
  // 非有限数或负数按 0 处理
  return (Number.isFinite(n) && n > 0 ? n : 0).toFixed(2)
})

/** 已选件数：非有限数或负数按 0 处理，小数向下取整，数字字符串转为数字 */
const normalizedCount = computed(() => {
  const raw = props.checkedCount as unknown
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : 0
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.floor(n)
})

/** 货币符号展示值：null / undefined 视为空串 */
const displayCurrency = computed(() => {
  const c = props.currency as unknown
  if (c === null || c === undefined) return ''
  return typeof c === 'string' ? c : String(c)
})

const checkoutLabel = computed(() => {
  const base = props.checkoutText || t('cartBar.checkout')
  return normalizedCount.value > 0 ? base + '(' + normalizedCount.value + ')' : base
})

const deleteLabel = computed(() => props.deleteText || t('cartBar.delete'))

const checkoutDisabled = computed(() => props.isDisabled || normalizedCount.value <= 0)
const deleteDisabled = computed(() => props.isDisabled || normalizedCount.value <= 0)

const rootStyle = computed(() => (props.isFixed ? { zIndex: props.zIndex } : {}))

const resolvedAria = computed(() => props.ariaLabel || t('cartBar.label'))

const toggleAll = () => {
  if (props.isDisabled) return
  const next = !props.isCheckedAll
  emit('update:isCheckedAll', next)
  emit('onCheckAll', next)
}

const handleCheckout = () => {
  if (checkoutDisabled.value) return
  emit('onCheckout')
}

const handleDelete = () => {
  if (deleteDisabled.value) return
  emit('onDelete')
}

/** 键盘激活（H5）：Enter / Space，阻止 Space 滚动页面，忽略长按重复 */
const onKeyActivate = (e: KeyboardEvent, handler: () => void) => {
  // #ifdef H5
  if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handler()
  // #endif
}

defineExpose<SeeCartBarExpose>({
  get totalText() {
    return totalText.value
  },
  toggleAll
})
</script>

<style lang="scss" scoped>
.see-cart-bar {
  display: flex;
  align-items: center;
  height: 100rpx;
  padding: 0 24rpx;
  background: var(--see-bg-color, #fff);
  border-top: 1px solid var(--see-border-color, #ebedf0);
  box-sizing: border-box;
}

.see-cart-bar--fixed {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
}

.see-cart-bar--safe {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
  height: auto;
  min-height: 100rpx;
}

.see-cart-bar__check {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.see-cart-bar__box {
  width: 36rpx;
  height: 36rpx;
  border: 1px solid var(--see-border-color, #c8c9cc);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.see-cart-bar__box--on {
  background: var(--see-primary, #3c9cff);
  border-color: var(--see-primary, #3c9cff);
}

.see-cart-bar__tick {
  font-size: 22rpx;
  line-height: 1;
  color: #fff;
}

.see-cart-bar__check-text {
  margin-left: 10rpx;
  font-size: 26rpx;
  color: var(--see-text-color, #323233);
}

.see-cart-bar__spacer {
  flex: 1;
}

.see-cart-bar__total {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-right: 20rpx;
}

.see-cart-bar__total-row {
  display: flex;
  align-items: baseline;
}

.see-cart-bar__total-label {
  font-size: 26rpx;
  color: var(--see-text-color, #323233);
}

.see-cart-bar__currency {
  font-size: 24rpx;
  color: var(--see-error, #ee0a24);
}

.see-cart-bar__price {
  font-size: 34rpx;
  font-weight: 600;
  color: var(--see-error, #ee0a24);
}

.see-cart-bar__count {
  font-size: 20rpx;
  color: var(--see-tips-color, #969799);
}

.see-cart-bar__btn {
  flex-shrink: 0;
  min-width: 180rpx;
  height: 72rpx;
  padding: 0 28rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.see-cart-bar__btn--checkout {
  background: var(--see-error, #ee0a24);
}

.see-cart-bar__btn--delete {
  border: 1px solid var(--see-error, #ee0a24);
}

.see-cart-bar__btn--disabled {
  opacity: 0.5;
}

.see-cart-bar__btn-text {
  font-size: 28rpx;
  color: #fff;
}

.see-cart-bar__btn-text--delete {
  color: var(--see-error, #ee0a24);
}
</style>
