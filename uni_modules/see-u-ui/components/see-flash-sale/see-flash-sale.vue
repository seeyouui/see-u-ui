<template>
  <view
    class="see-flash-sale"
    :class="['see-flash-sale--' + resolvedStatus, { 'see-flash-sale--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <image v-if="image" class="see-flash-sale__image" :src="image" mode="aspectFill" />
    <view v-else class="see-flash-sale__image see-flash-sale__image--placeholder">
      <text class="see-flash-sale__placeholder-text">{{ t('flashSale.title') }}</text>
    </view>

    <view class="see-flash-sale__content">
      <view class="see-flash-sale__header">
        <text class="see-flash-sale__badge">{{ t('flashSale.title') }}</text>
        <text v-if="timeText" class="see-flash-sale__time">{{ timeText }}</text>
      </view>
      <text class="see-flash-sale__title">{{ title }}</text>

      <view v-if="isShowProgress" class="see-flash-sale__progress">
        <view class="see-flash-sale__track" role="progressbar" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100">
          <view class="see-flash-sale__bar" :style="{ width: percent + '%' }" />
        </view>
        <text class="see-flash-sale__sold">{{ soldText }}</text>
      </view>

      <view class="see-flash-sale__footer">
        <view class="see-flash-sale__prices">
          <text class="see-flash-sale__price">{{ formattedPrice }}</text>
          <text v-if="showOrigin" class="see-flash-sale__origin">{{ formattedOrigin }}</text>
        </view>
        <view
          class="see-flash-sale__button"
          :class="{ 'see-flash-sale__button--inactive': !canBuy }"
          role="button"
          :aria-label="resolvedButton"
          :aria-disabled="canBuy ? undefined : 'true'"
          @tap.stop="handleBuy"
        >
          <text class="see-flash-sale__button-text">{{ resolvedButton }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeFlashSale 秒杀
 * @description 秒杀商品卡片：展示商品图片、标题、秒杀价、原价、已抢进度、时间提示与抢购按钮，支持即将开始/进行中/已抢光/已结束状态。
 * @tutorial https://www.seeuui.cn/components/flash-sale/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { FlashSaleStatus, SeeFlashSaleEmits, SeeFlashSaleExpose, SeeFlashSaleProps } from './type'

defineOptions({ name: 'SeeFlashSale' })

const props = withDefaults(defineProps<SeeFlashSaleProps>(), {
  title: '',
  image: '',
  price: 0,
  originPrice: 0,
  currency: '¥',
  decimals: 2,
  sold: 0,
  total: 0,
  timeText: '',
  status: 'ongoing',
  buttonText: '',
  isShowProgress: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeFlashSaleEmits>()
const { t } = useI18n()

const STATUSES: FlashSaleStatus[] = ['upcoming', 'ongoing', 'soldout', 'ended']

const resolvedStatus = computed<FlashSaleStatus>(() => (STATUSES.includes(props.status) ? props.status : 'ongoing'))

const toNumber = (value: unknown) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

const formatMoney = (value: unknown) => {
  const digits = Math.min(4, Math.max(0, Math.floor(toNumber(props.decimals))))
  const n = toNumber(value)
  const sign = n < 0 ? '-' : ''
  const fixed = Math.abs(n).toFixed(digits)
  const [int, dec] = fixed.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return sign + props.currency + grouped + (dec ? '.' + dec : '')
}

const formattedPrice = computed(() => formatMoney(props.price))
const formattedOrigin = computed(() => formatMoney(props.originPrice))
const showOrigin = computed(() => toNumber(props.originPrice) > 0)

const percent = computed(() => {
  const total = toNumber(props.total)
  if (total <= 0) return resolvedStatus.value === 'soldout' ? 100 : 0
  const sold = Math.max(0, toNumber(props.sold))
  return Math.min(100, Math.round((sold / total) * 100))
})

const soldText = computed(() => t('flashSale.sold').replace('{percent}', String(percent.value)))

const canBuy = computed(() => !props.isDisabled && resolvedStatus.value === 'ongoing')

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<FlashSaleStatus, string> = {
    upcoming: 'flashSale.upcoming',
    ongoing: 'flashSale.buy',
    soldout: 'flashSale.soldout',
    ended: 'flashSale.ended'
  }
  return t(map[resolvedStatus.value])
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('flashSale.title'), props.title, formattedPrice.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleBuy = () => {
  if (!canBuy.value) return
  emit('onBuy')
}

defineExpose<SeeFlashSaleExpose>({
  get status() {
    return resolvedStatus.value
  },
  get percent() {
    return percent.value
  },
  get formattedPrice() {
    return formattedPrice.value
  }
})
</script>

<style lang="scss" scoped>
.see-flash-sale {
  display: flex;
  gap: 20rpx;
  padding: 20rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-flash-sale--disabled {
  opacity: 0.55;
}

.see-flash-sale__image {
  flex-shrink: 0;
  width: 200rpx;
  height: 200rpx;
  border-radius: 16rpx;
  background: #f2f3f5;
}

.see-flash-sale__image--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ffece8 0%, #ffd6cc 100%);
}

.see-flash-sale__placeholder-text {
  font-size: 28rpx;
  font-weight: 700;
  color: #f53f3f;
}

.see-flash-sale__content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.see-flash-sale__header {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.see-flash-sale__badge {
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
  font-size: 20rpx;
  color: #fff;
  background: linear-gradient(90deg, #ff7a45 0%, #f53f3f 100%);
}

.see-flash-sale__time {
  font-size: 22rpx;
  color: #f53f3f;
}

.see-flash-sale__title {
  display: block;
  margin-top: 8rpx;
  overflow: hidden;
  font-size: 28rpx;
  font-weight: 600;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-flash-sale__progress {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 14rpx;
}

.see-flash-sale__track {
  flex: 1;
  height: 14rpx;
  overflow: hidden;
  border-radius: 999rpx;
  background: #ffe4de;
}

.see-flash-sale__bar {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ff7a45 0%, #f53f3f 100%);
}

.see-flash-sale__sold {
  flex-shrink: 0;
  font-size: 20rpx;
  color: #f53f3f;
}

.see-flash-sale__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: auto;
  padding-top: 12rpx;
}

.see-flash-sale__prices {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  min-width: 0;
}

.see-flash-sale__price {
  font-size: 36rpx;
  font-weight: 700;
  color: #f53f3f;
}

.see-flash-sale__origin {
  font-size: 22rpx;
  color: #909399;
  text-decoration: line-through;
}

.see-flash-sale__button {
  flex-shrink: 0;
  padding: 10rpx 26rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ff7a45 0%, #f53f3f 100%);
}

.see-flash-sale__button--inactive {
  background: #c8c9cc;
}

.see-flash-sale__button-text {
  font-size: 26rpx;
  color: #fff;
}
</style>
