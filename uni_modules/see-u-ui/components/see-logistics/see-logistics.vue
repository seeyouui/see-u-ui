<template>
  <view
    class="see-logistics"
    :class="{ 'see-logistics--clickable': !isDisabled }"
    role="button"
    :aria-label="resolvedAria"
    :aria-disabled="isDisabled ? 'true' : undefined"
    @tap="handleClick"
  >
    <view class="see-logistics__icon" aria-hidden="true">
      <text class="see-logistics__icon-text">&#128666;</text>
    </view>
    <view class="see-logistics__content">
      <view class="see-logistics__row">
        <text class="see-logistics__status" :class="'see-logistics__status--' + status">{{ statusLabel }}</text>
        <text v-if="latestTime" class="see-logistics__time">{{ latestTime }}</text>
      </view>
      <text class="see-logistics__latest">{{ latestText || t('logistics.empty') }}</text>
      <view v-if="company || trackingNo" class="see-logistics__meta">
        <text v-if="company" class="see-logistics__company">{{ company }}</text>
        <text v-if="trackingNo" class="see-logistics__no">{{ trackingNo }}</text>
        <text v-if="trackingNo && isCopyable" class="see-logistics__copy" role="button" :aria-label="t('logistics.copyAria')" @tap.stop="handleCopy">
          {{ t('logistics.copy') }}
        </text>
      </view>
    </view>
    <view v-if="!isDisabled" class="see-logistics__arrow" aria-hidden="true">
      <text class="see-logistics__arrow-text">&#8250;</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeLogistics 物流信息
 * @description 订单物流状态卡片：展示物流状态、最新轨迹与时间、承运商与运单号，支持复制运单号与点击查看详情。
 * @tutorial https://www.seeuui.cn/components/logistics/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { LogisticsStatus, SeeLogisticsEmits, SeeLogisticsExpose, SeeLogisticsProps } from './type'

defineOptions({ name: 'SeeLogistics' })

const props = withDefaults(defineProps<SeeLogisticsProps>(), {
  status: 'transit',
  statusText: '',
  latestText: '',
  latestTime: '',
  company: '',
  trackingNo: '',
  isCopyable: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeLogisticsEmits>()
const { t } = useI18n()

const STATUS_KEYS: Record<LogisticsStatus, string> = {
  pending: 'logistics.status.pending',
  transit: 'logistics.status.transit',
  delivering: 'logistics.status.delivering',
  signed: 'logistics.status.signed',
  exception: 'logistics.status.exception'
}

const statusLabel = computed(() => props.statusText || t(STATUS_KEYS[props.status] || STATUS_KEYS.transit))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [statusLabel.value, props.latestText, props.company, props.trackingNo].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleCopy = () => {
  if (!props.trackingNo) return
  uni.setClipboardData({
    data: props.trackingNo,
    success: () => emit('onCopy', props.trackingNo)
  })
}

defineExpose<SeeLogisticsExpose>({
  get statusLabel() {
    return statusLabel.value
  },
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-logistics {
  display: flex;
  align-items: flex-start;
  padding: 28rpx 24rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-logistics--clickable:active {
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-logistics__icon {
  flex-shrink: 0;
  width: 56rpx;
  height: 56rpx;
  margin-right: 20rpx;
  border-radius: 50%;
  background: var(--see-primary, #3c9cff);
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-logistics__icon-text {
  font-size: 30rpx;
  line-height: 1;
}

.see-logistics__content {
  flex: 1;
  min-width: 0;
}

.see-logistics__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16rpx;
}

.see-logistics__status {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--see-primary, #3c9cff);
}

.see-logistics__status--signed {
  color: var(--see-success, #19be6b);
}

.see-logistics__status--exception {
  color: var(--see-error, #ee0a24);
}

.see-logistics__time {
  flex-shrink: 0;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-logistics__latest {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  line-height: 1.5;
  color: var(--see-text-color, #323233);
}

.see-logistics__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 10rpx;
}

.see-logistics__company,
.see-logistics__no {
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-logistics__copy {
  padding: 2rpx 12rpx;
  border: 1px solid var(--see-border-color, #dcdee0);
  border-radius: 999rpx;
  font-size: 22rpx;
  color: var(--see-text-color, #323233);
}

.see-logistics__arrow {
  flex-shrink: 0;
  padding-left: 12rpx;
  align-self: center;
}

.see-logistics__arrow-text {
  font-size: 36rpx;
  line-height: 1;
  color: var(--see-tips-color, #969799);
}
</style>
