<template>
  <view
    class="see-invoice"
    :class="{ 'see-invoice--editable': editable, 'see-invoice--disabled': isDisabled }"
    role="button"
    :aria-label="resolvedAria"
    :aria-disabled="editable && !isDisabled ? undefined : 'true'"
    @tap="handleClick"
  >
    <view class="see-invoice__icon" aria-hidden="true">
      <text class="see-invoice__icon-text">{{ isEmpty ? '+' : '☰' }}</text>
    </view>
    <view class="see-invoice__content">
      <template v-if="isEmpty">
        <text class="see-invoice__empty">{{ resolvedEmptyText }}</text>
      </template>
      <template v-else>
        <view class="see-invoice__row">
          <text class="see-invoice__title">{{ title }}</text>
          <text v-if="isDefault" class="see-invoice__default">{{ t('invoice.default') }}</text>
        </view>
        <view class="see-invoice__meta">
          <text class="see-invoice__type">{{ typeLabel }}</text>
          <text v-if="taxNo && invoiceType === 'company'" class="see-invoice__tax">{{ t('invoice.taxNo') }}: {{ taxNo }}</text>
        </view>
        <text v-if="isCompanyMissingTax" class="see-invoice__warn">{{ t('invoice.missingTaxNo') }}</text>
        <slot />
      </template>
    </view>
    <view v-if="editable" class="see-invoice__arrow" aria-hidden="true">
      <text class="see-invoice__arrow-text">›</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeInvoice 发票信息
 * @description 订单页发票信息卡片：未填写态与展示态，支持个人/企业抬头、税号、默认标记与缺税号提示。
 * @tutorial https://www.seeuui.cn/components/invoice/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeInvoiceEmits, SeeInvoiceExpose, SeeInvoiceProps } from './type'

defineOptions({ name: 'SeeInvoice' })

const props = withDefaults(defineProps<SeeInvoiceProps>(), {
  invoiceType: 'personal',
  title: '',
  taxNo: '',
  emptyText: '',
  isDefault: false,
  editable: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeInvoiceEmits>()
const { t } = useI18n()

const isEmpty = computed(() => !props.title.trim())
const isCompanyMissingTax = computed(() => !isEmpty.value && props.invoiceType === 'company' && !props.taxNo.trim())

const typeLabel = computed(() => (props.invoiceType === 'company' ? t('invoice.type.company') : t('invoice.type.personal')))
const resolvedEmptyText = computed(() => props.emptyText || t('invoice.empty'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  if (isEmpty.value) return resolvedEmptyText.value
  return [props.title, typeLabel.value, props.invoiceType === 'company' ? props.taxNo : ''].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (!props.editable || props.isDisabled) return
  emit('onClick')
}

defineExpose<SeeInvoiceExpose>({
  get isEmpty() {
    return isEmpty.value
  },
  get isValid() {
    return !isEmpty.value && !isCompanyMissingTax.value
  }
})
</script>

<style lang="scss" scoped>
.see-invoice {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-invoice--editable:active {
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-invoice--disabled {
  opacity: 0.55;
}

.see-invoice__icon {
  flex-shrink: 0;
  width: 56rpx;
  height: 56rpx;
  margin-right: 20rpx;
  border-radius: 50%;
  background: var(--see-warning, #f9ae3d);
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-invoice__icon-text {
  font-size: 30rpx;
  line-height: 1;
  color: #fff;
}

.see-invoice__content {
  flex: 1;
  min-width: 0;
}

.see-invoice__empty {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-invoice__row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.see-invoice__title {
  font-size: 28rpx;
  font-weight: 500;
  color: var(--see-text-color, #323233);
}

.see-invoice__default {
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  font-size: 20rpx;
  color: var(--see-primary, #3c9cff);
  border: 1px solid var(--see-primary, #3c9cff);
}

.see-invoice__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 6rpx;
}

.see-invoice__type,
.see-invoice__tax {
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-invoice__warn {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: var(--see-error, #ee0a24);
}

.see-invoice__arrow {
  flex-shrink: 0;
  padding-left: 12rpx;
}

.see-invoice__arrow-text {
  font-size: 36rpx;
  line-height: 1;
  color: var(--see-tips-color, #969799);
}
</style>
