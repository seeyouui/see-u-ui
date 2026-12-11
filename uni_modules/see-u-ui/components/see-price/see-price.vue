<template>
  <view class="see-price" :class="rootClass" :style="rootStyle" role="text" :aria-label="computedAriaLabel" @tap="handleClick">
    <view class="see-price__current">
      <text v-if="currency && currencyPosition === 'before'" class="see-price__currency" :class="{ 'see-price__currency--split': isSplit }">
        {{ currency }}
      </text>
      <text class="see-price__integer">{{ parts.integer }}</text>
      <text v-if="parts.decimal" class="see-price__decimal" :class="{ 'see-price__decimal--split': isSplit }">
        {{ decimalSeparator }}{{ parts.decimal }}
      </text>
      <text v-if="currency && currencyPosition === 'after'" class="see-price__currency" :class="{ 'see-price__currency--split': isSplit }">
        {{ currency }}
      </text>
    </view>
    <text v-if="originText" class="see-price__origin" :style="originStyle">{{ originText }}</text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePrice 价格
 * @description 电商价格展示：货币、千分位、小数、划线原价与拆分字号
 * @tutorial https://www.seeuui.cn/components/price/
 */
import { computed } from 'vue'
import type { SeePriceProps, SeePriceEmits } from './type'

defineOptions({ name: 'SeePrice' })

const props = withDefaults(defineProps<SeePriceProps>(), {
  price: 0,
  originPrice: '',
  currency: '¥',
  currencyPosition: 'before',
  decimals: 2,
  isThousands: true,
  thousandsSeparator: ',',
  decimalSeparator: '.',
  size: 'default',
  color: 'var(--see-error, #f56c6c)',
  originColor: 'var(--see-tips-color, #909399)',
  isBold: true,
  isSplit: true,
  ariaLabel: ''
})

const emit = defineEmits<SeePriceEmits>()

const toNumber = (v: number | string | undefined | null): number | null => {
  if (v === '' || v === undefined || v === null) return null
  const n = typeof v === 'number' ? v : Number(String(v).replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

const formatParts = (value: number) => {
  const decimals = props.decimals
  let fixed: string
  if (decimals < 0) {
    fixed = String(value)
  } else {
    fixed = value.toFixed(decimals)
  }
  const [rawInt, rawDec = ''] = fixed.split('.')
  const sign = rawInt.startsWith('-') ? '-' : ''
  const absInt = rawInt.replace('-', '')
  const intWithSep = props.isThousands ? absInt.replace(/\B(?=(\d{3})+(?!\d))/g, props.thousandsSeparator) : absInt
  return {
    integer: sign + intWithSep,
    decimal: rawDec
  }
}

const priceNum = computed(() => toNumber(props.price) ?? 0)
const originNum = computed(() => toNumber(props.originPrice))

const parts = computed(() => formatParts(priceNum.value))

const originText = computed(() => {
  const n = originNum.value
  if (n === null) return ''
  const p = formatParts(n)
  const body = p.decimal ? p.integer + props.decimalSeparator + p.decimal : p.integer
  return props.currencyPosition === 'after' ? body + props.currency : props.currency + body
})

const rootClass = computed(() => [
  `see-price--${props.size}`,
  {
    'see-price--bold': props.isBold,
    'see-price--split': props.isSplit
  }
])

const rootStyle = computed(() => ({
  color: props.color
}))

const originStyle = computed(() => ({
  color: props.originColor
}))

const computedAriaLabel = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  const cur =
    props.currencyPosition === 'after'
      ? parts.value.integer + (parts.value.decimal ? props.decimalSeparator + parts.value.decimal : '') + props.currency
      : props.currency + parts.value.integer + (parts.value.decimal ? props.decimalSeparator + parts.value.decimal : '')
  if (originText.value) return `价格 ${cur}，原价 ${originText.value}`
  return `价格 ${cur}`
})

const handleClick = () => {
  emit('onClick', { price: priceNum.value, originPrice: originNum.value })
}
</script>

<style lang="scss" scoped>
.see-price {
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8rpx;
  line-height: 1.2;
  vertical-align: baseline;
}
.see-price__current {
  display: inline-flex;
  align-items: baseline;
}
.see-price__currency,
.see-price__integer,
.see-price__decimal {
  color: inherit;
}
.see-price--bold .see-price__integer {
  font-weight: 600;
}
.see-price__origin {
  text-decoration: line-through;
  font-weight: 400;
}
.see-price--mini {
  font-size: 22rpx;
}
.see-price--small {
  font-size: 26rpx;
}
.see-price--default {
  font-size: 32rpx;
}
.see-price--large {
  font-size: 40rpx;
}
.see-price--split.see-price--mini .see-price__currency,
.see-price--split.see-price--mini .see-price__decimal {
  font-size: 18rpx;
}
.see-price--split.see-price--small .see-price__currency,
.see-price--split.see-price--small .see-price__decimal {
  font-size: 20rpx;
}
.see-price--split.see-price--default .see-price__currency,
.see-price--split.see-price--default .see-price__decimal {
  font-size: 24rpx;
}
.see-price--split.see-price--large .see-price__currency,
.see-price--split.see-price--large .see-price__decimal {
  font-size: 28rpx;
}
.see-price--mini .see-price__origin {
  font-size: 20rpx;
}
.see-price--small .see-price__origin {
  font-size: 22rpx;
}
.see-price--default .see-price__origin {
  font-size: 24rpx;
}
.see-price--large .see-price__origin {
  font-size: 26rpx;
}
</style>
