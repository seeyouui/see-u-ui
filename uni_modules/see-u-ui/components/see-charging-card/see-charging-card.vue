<template>
  <view
    class="see-charging-card"
    :class="['see-charging-card--' + resolvedStatus, { 'see-charging-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-charging-card__header">
      <text class="see-charging-card__title">{{ stationName }}</text>
      <text class="see-charging-card__status">{{ statusText }}</text>
    </view>
    <view v-if="chargerCode" class="see-charging-card__no-row">
      <text class="see-charging-card__no">{{ t('chargingCard.chargerCode') }} {{ chargerCode }}</text>
      <view v-if="canCopy" class="see-charging-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-charging-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="connectorType || powerText" class="see-charging-card__meta-row see-charging-card__info">
      <view v-if="connectorType" class="see-charging-card__connector">
        <text class="see-charging-card__label">{{ t('chargingCard.connector') }}</text>
        <text class="see-charging-card__connector-tag">{{ connectorType }}</text>
      </view>
      <view v-if="powerText" class="see-charging-card__power">
        <text class="see-charging-card__label">{{ t('chargingCard.power') }}</text>
        <text class="see-charging-card__meta-text">{{ powerText }}</text>
      </view>
    </view>
    <view v-if="showSoc" class="see-charging-card__soc">
      <view class="see-charging-card__soc-head">
        <text class="see-charging-card__label">{{ t('chargingCard.soc') }}</text>
        <text class="see-charging-card__soc-text">{{ socText }}</text>
      </view>
      <view
        v-if="socPercent !== null"
        class="see-charging-card__soc-bar"
        role="progressbar"
        :aria-label="t('chargingCard.soc')"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="socPercent"
      >
        <view class="see-charging-card__soc-fill" :style="{ width: socPercent + '%' }" />
      </view>
    </view>
    <view v-if="energyText || duration || amountText" class="see-charging-card__stats">
      <view v-if="energyText" class="see-charging-card__stat see-charging-card__energy">
        <text class="see-charging-card__stat-value">{{ energyText }}</text>
        <text class="see-charging-card__stat-label">{{ t('chargingCard.energy') }}</text>
      </view>
      <view v-if="duration" class="see-charging-card__stat see-charging-card__duration">
        <text class="see-charging-card__stat-value">{{ duration }}</text>
        <text class="see-charging-card__stat-label">{{ t('chargingCard.duration') }}</text>
      </view>
      <view v-if="amountText" class="see-charging-card__stat see-charging-card__amount">
        <text class="see-charging-card__stat-value see-charging-card__stat-value--amount">{{ amountText }}</text>
        <text class="see-charging-card__stat-label">{{ t('chargingCard.amount') }}</text>
      </view>
    </view>
    <view v-if="showActions" class="see-charging-card__footer">
      <template v-if="resolvedStatus === 'idle'">
        <view
          class="see-charging-card__button see-charging-card__button--reserve"
          :class="{ 'see-charging-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReserve"
          @tap.stop="handleReserve"
        >
          <text class="see-charging-card__button-text see-charging-card__button-text--reserve">{{ resolvedReserve }}</text>
        </view>
        <view
          class="see-charging-card__button see-charging-card__button--primary"
          :class="{ 'see-charging-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedStart"
          @tap.stop="handleStart"
        >
          <text class="see-charging-card__button-text see-charging-card__button-text--primary">{{ resolvedStart }}</text>
        </view>
      </template>
      <view
        v-else-if="resolvedStatus === 'charging'"
        class="see-charging-card__button see-charging-card__button--primary see-charging-card__button--stop"
        :class="{ 'see-charging-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedStop"
        @tap.stop="handleStop"
      >
        <text class="see-charging-card__button-text see-charging-card__button-text--primary">{{ resolvedStop }}</text>
      </view>
      <template v-else-if="resolvedStatus === 'completed'">
        <view
          class="see-charging-card__button see-charging-card__button--detail"
          :class="{ 'see-charging-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDetail"
          @tap.stop="handleDetail"
        >
          <text class="see-charging-card__button-text see-charging-card__button-text--detail">{{ resolvedDetail }}</text>
        </view>
        <view
          class="see-charging-card__button see-charging-card__button--primary"
          :class="{ 'see-charging-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedPay"
          @tap.stop="handlePay"
        >
          <text class="see-charging-card__button-text see-charging-card__button-text--primary">{{ resolvedPay }}</text>
        </view>
      </template>
      <template v-else-if="resolvedStatus === 'fault'">
        <view
          class="see-charging-card__button see-charging-card__button--detail"
          :class="{ 'see-charging-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDetail"
          @tap.stop="handleDetail"
        >
          <text class="see-charging-card__button-text see-charging-card__button-text--detail">{{ resolvedDetail }}</text>
        </view>
        <view
          class="see-charging-card__button see-charging-card__button--report"
          :class="{ 'see-charging-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReport"
          @tap.stop="handleReport"
        >
          <text class="see-charging-card__button-text see-charging-card__button-text--report">{{ resolvedReport }}</text>
        </view>
      </template>
      <template v-else>
        <view
          class="see-charging-card__button see-charging-card__button--cancel"
          :class="{ 'see-charging-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedCancel"
          @tap.stop="handleCancel"
        >
          <text class="see-charging-card__button-text see-charging-card__button-text--cancel">{{ resolvedCancel }}</text>
        </view>
        <view
          class="see-charging-card__button see-charging-card__button--primary"
          :class="{ 'see-charging-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedStart"
          @tap.stop="handleStart"
        >
          <text class="see-charging-card__button-text see-charging-card__button-text--primary">{{ resolvedStart }}</text>
        </view>
      </template>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeChargingCard 充电卡片
 * @description 充电卡片：展示充电站名称、充电枪编号（可复制）、接口类型（直流/交流）、功率（kW）、电池 SOC 百分比与进度条、已充电量（kWh）、已充时长与费用，支持空闲/充电中/已完成/故障/已预约状态；空闲显示预约与开始充电按钮，充电中显示停止充电按钮，已完成显示查看详情与支付按钮，故障显示查看详情与报修按钮，已预约显示取消预约与开始充电按钮。
 * @tutorial https://www.seeuui.cn/components/charging-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { ChargingCardStatus, SeeChargingCardEmits, SeeChargingCardExpose, SeeChargingCardProps } from './type'

defineOptions({ name: 'SeeChargingCard' })

const props = withDefaults(defineProps<SeeChargingCardProps>(), {
  stationName: '',
  chargerCode: '',
  connectorType: '',
  power: '',
  soc: '',
  energy: '',
  duration: '',
  amount: '',
  currency: '¥',
  status: 'idle',
  reserveText: '',
  startText: '',
  stopText: '',
  payText: '',
  detailText: '',
  reportText: '',
  cancelText: '',
  copyText: '',
  isCopyable: true,
  isShowSoc: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeChargingCardEmits>()
const { t } = useI18n()

const STATUSES: ChargingCardStatus[] = ['idle', 'charging', 'completed', 'fault', 'reserved']

const resolvedStatus = computed<ChargingCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'idle'))

const showActions = computed(() => props.isShowActions)

const isPresent = (v: unknown) => v !== '' && v !== null && v !== undefined && !(typeof v === 'number' && !Number.isFinite(v))

const parseNumber = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  const text = v.trim()
  if (!text) return null
  const num = Number(text)
  return Number.isFinite(num) ? num : null
}

const measureText = (v: unknown, unit: string): string => {
  if (!isPresent(v)) return ''
  const num = parseNumber(v)
  if (num !== null) return num < 0 ? '' : num + ' ' + unit
  return typeof v === 'string' ? v.trim() : ''
}

const powerText = computed(() => measureText(props.power, 'kW'))

const energyText = computed(() => measureText(props.energy, 'kWh'))

const amountText = computed(() => {
  const v = props.amount
  if (!isPresent(v)) return ''
  const num = parseNumber(v)
  if (num !== null) return num < 0 ? '' : props.currency + num.toFixed(2)
  return typeof v === 'string' ? v.trim() : ''
})

const hasSoc = computed(() => isPresent(props.soc) && String(props.soc).trim() !== '')

const socPercent = computed<number | null>(() => {
  const num = parseNumber(props.soc)
  if (num === null) return null
  return Math.round(Math.min(100, Math.max(0, num)))
})

const socText = computed(() => (socPercent.value !== null ? socPercent.value + '%' : String(props.soc).trim()))

const showSoc = computed(() => props.isShowSoc && hasSoc.value)

const statusText = computed(() => {
  const map: Record<ChargingCardStatus, string> = {
    idle: 'chargingCard.statusIdle',
    charging: 'chargingCard.statusCharging',
    completed: 'chargingCard.statusCompleted',
    fault: 'chargingCard.statusFault',
    reserved: 'chargingCard.statusReserved'
  }
  return t(map[resolvedStatus.value])
})

const resolvedReserve = computed(() => props.reserveText || t('chargingCard.reserve'))

const resolvedStart = computed(() => props.startText || t('chargingCard.start'))

const resolvedStop = computed(() => props.stopText || t('chargingCard.stop'))

const resolvedPay = computed(() => props.payText || t('chargingCard.pay'))

const resolvedDetail = computed(() => props.detailText || t('chargingCard.detail'))

const resolvedReport = computed(() => props.reportText || t('chargingCard.report'))

const resolvedCancel = computed(() => props.cancelText || t('chargingCard.cancel'))

const resolvedCopy = computed(() => props.copyText || t('chargingCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.chargerCode && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('chargingCard.title'), props.stationName, props.chargerCode, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleReserve = () => {
  if (props.isDisabled || resolvedStatus.value !== 'idle') return
  emit('onReserve', resolvedStatus.value)
}

const handleStart = () => {
  if (props.isDisabled || (resolvedStatus.value !== 'idle' && resolvedStatus.value !== 'reserved')) return
  emit('onStart', resolvedStatus.value)
}

const handleStop = () => {
  if (props.isDisabled || resolvedStatus.value !== 'charging') return
  emit('onStop', resolvedStatus.value)
}

const handlePay = () => {
  if (props.isDisabled || resolvedStatus.value !== 'completed') return
  emit('onPay', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || (resolvedStatus.value !== 'completed' && resolvedStatus.value !== 'fault')) return
  emit('onDetail', resolvedStatus.value)
}

const handleReport = () => {
  if (props.isDisabled || resolvedStatus.value !== 'fault') return
  emit('onReport', resolvedStatus.value)
}

const handleCancel = () => {
  if (props.isDisabled || resolvedStatus.value !== 'reserved') return
  emit('onCancel', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.chargerCode)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

defineExpose<SeeChargingCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get soc() {
    return socPercent.value ?? 0
  },
  reserve: handleReserve,
  start: handleStart,
  stop: handleStop,
  pay: handlePay,
  report: handleReport,
  cancel: handleCancel,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-charging-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-charging-card--disabled {
  opacity: 0.55;
}

.see-charging-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-charging-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-charging-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-charging-card--charging .see-charging-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-charging-card--completed .see-charging-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-charging-card--fault .see-charging-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-charging-card--reserved .see-charging-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-charging-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-charging-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-charging-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-charging-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-charging-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-charging-card__connector,
.see-charging-card__power {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}

.see-charging-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-charging-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-charging-card__connector-tag {
  overflow: hidden;
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-charging-card__soc {
  margin-top: 20rpx;
}

.see-charging-card__soc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.see-charging-card__soc-text {
  flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 600;
  color: var(--see-primary, #165dff);
}

.see-charging-card__soc-bar {
  overflow: hidden;
  height: 12rpx;
  margin-top: 10rpx;
  border-radius: 999rpx;
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-charging-card__soc-fill {
  height: 100%;
  border-radius: 999rpx;
  background: var(--see-success, #00b42a);
}

.see-charging-card--fault .see-charging-card__soc-fill {
  background: var(--see-border-three-color, #c9cdd4);
}

.see-charging-card--fault .see-charging-card__soc-text {
  color: var(--see-tips-color, #86909c);
}

.see-charging-card__stats {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 20rpx;
  padding: 16rpx 0;
  border-top: 1rpx solid var(--see-border-four-color, #e5e6eb);
}

.see-charging-card__stat {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  min-width: 0;
}

.see-charging-card__stat-value {
  overflow: hidden;
  max-width: 100%;
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-charging-card__stat-value--amount {
  color: var(--see-error, #f53f3f);
}

.see-charging-card__stat-label {
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
}

.see-charging-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-charging-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid var(--see-primary, #165dff);
  border-radius: 999rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-charging-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-charging-card__button--detail,
.see-charging-card__button--cancel {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-charging-card__button-text--detail,
.see-charging-card__button-text--cancel {
  color: var(--see-content-color, #4e5969);
}

.see-charging-card__button--report {
  border-color: var(--see-error, #f53f3f);
}

.see-charging-card__button-text--report {
  color: var(--see-error, #f53f3f);
}

.see-charging-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-charging-card__button--stop {
  border-color: var(--see-error, #f53f3f);
  background: var(--see-error, #f53f3f);
}

.see-charging-card__button-text--primary {
  color: #fff;
}

.see-charging-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-charging-card__button--disabled .see-charging-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
