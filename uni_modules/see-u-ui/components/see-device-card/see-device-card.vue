<template>
  <view
    class="see-device-card"
    :class="['see-device-card--' + resolvedStatus, { 'see-device-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-device-card__header">
      <text class="see-device-card__title">{{ name }}</text>
      <text class="see-device-card__status">{{ statusText }}</text>
    </view>
    <view v-if="deviceId" class="see-device-card__no-row">
      <text class="see-device-card__no">{{ t('deviceCard.deviceId') }} {{ deviceId }}</text>
      <view v-if="canCopy" class="see-device-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-device-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="location" class="see-device-card__meta-row see-device-card__location">
      <text class="see-device-card__label">{{ t('deviceCard.location') }}</text>
      <text class="see-device-card__meta-text">{{ location }}</text>
    </view>
    <view v-if="model" class="see-device-card__meta-row see-device-card__model">
      <text class="see-device-card__label">{{ t('deviceCard.model') }}</text>
      <text class="see-device-card__meta-text">{{ model }}</text>
    </view>
    <view v-if="firmware" class="see-device-card__meta-row see-device-card__firmware">
      <text class="see-device-card__label">{{ t('deviceCard.firmware') }}</text>
      <text class="see-device-card__meta-text">{{ firmware }}</text>
    </view>
    <view v-if="hasBattery" class="see-device-card__meta-row see-device-card__level-row see-device-card__battery">
      <text class="see-device-card__label">{{ t('deviceCard.battery') }}</text>
      <view class="see-device-card__level">
        <view
          v-if="batteryPercent !== null"
          class="see-device-card__level-bar"
          role="progressbar"
          :aria-label="t('deviceCard.battery')"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="batteryPercent"
        >
          <view
            class="see-device-card__level-fill"
            :class="{ 'see-device-card__level-fill--low': batteryPercent <= 20 }"
            :style="{ width: batteryPercent + '%' }"
          />
        </view>
        <text class="see-device-card__meta-text see-device-card__level-text">{{ batteryText }}</text>
      </view>
    </view>
    <view v-if="hasSignal" class="see-device-card__meta-row see-device-card__level-row see-device-card__signal">
      <text class="see-device-card__label">{{ t('deviceCard.signal') }}</text>
      <view class="see-device-card__level">
        <view
          v-if="signalPercent !== null"
          class="see-device-card__level-bar"
          role="progressbar"
          :aria-label="t('deviceCard.signal')"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="signalPercent"
        >
          <view
            class="see-device-card__level-fill see-device-card__level-fill--signal"
            :class="{ 'see-device-card__level-fill--low': signalPercent <= 20 }"
            :style="{ width: signalPercent + '%' }"
          />
        </view>
        <text class="see-device-card__meta-text see-device-card__level-text">{{ signalText }}</text>
      </view>
    </view>
    <view v-if="lastActive" class="see-device-card__meta-row see-device-card__last-active">
      <text class="see-device-card__label">{{ t('deviceCard.lastActive') }}</text>
      <text class="see-device-card__meta-text">{{ lastActive }}</text>
    </view>
    <view v-if="showActions" class="see-device-card__footer">
      <template v-if="isControllable">
        <view
          class="see-device-card__button see-device-card__button--toggle"
          :class="{ 'see-device-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedToggle"
          @tap.stop="handleToggle"
        >
          <text class="see-device-card__button-text see-device-card__button-text--toggle">{{ resolvedToggle }}</text>
        </view>
        <view
          class="see-device-card__button see-device-card__button--primary"
          :class="{ 'see-device-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedControl"
          @tap.stop="handleControl"
        >
          <text class="see-device-card__button-text see-device-card__button-text--primary">{{ resolvedControl }}</text>
        </view>
      </template>
      <template v-else-if="isRecoverable">
        <view
          class="see-device-card__button see-device-card__button--diagnose"
          :class="{ 'see-device-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDiagnose"
          @tap.stop="handleDiagnose"
        >
          <text class="see-device-card__button-text see-device-card__button-text--diagnose">{{ resolvedDiagnose }}</text>
        </view>
        <view
          class="see-device-card__button see-device-card__button--primary"
          :class="{ 'see-device-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReconnect"
          @tap.stop="handleReconnect"
        >
          <text class="see-device-card__button-text see-device-card__button-text--primary">{{ resolvedReconnect }}</text>
        </view>
      </template>
      <view
        v-else
        class="see-device-card__button"
        :class="{ 'see-device-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-device-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeDeviceCard 设备卡片
 * @description 设备卡片：展示设备名称、设备 ID / SN（可复制）、房间/位置、型号与固件版本、电量与信号强度、最近活跃时间，支持在线/离线/故障/升级中/待机状态；在线与待机显示开关与控制按钮，离线与故障显示重新连接与诊断按钮，升级中显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/device-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { DeviceCardStatus, SeeDeviceCardEmits, SeeDeviceCardExpose, SeeDeviceCardProps } from './type'

defineOptions({ name: 'SeeDeviceCard' })

const props = withDefaults(defineProps<SeeDeviceCardProps>(), {
  name: '',
  deviceId: '',
  location: '',
  model: '',
  firmware: '',
  battery: '',
  signal: '',
  lastActive: '',
  status: 'online',
  toggleText: '',
  controlText: '',
  reconnectText: '',
  diagnoseText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeDeviceCardEmits>()
const { t } = useI18n()

const STATUSES: DeviceCardStatus[] = ['online', 'offline', 'fault', 'upgrading', 'standby']

const resolvedStatus = computed<DeviceCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'online'))

const isControllable = computed(() => resolvedStatus.value === 'online' || resolvedStatus.value === 'standby')

const isRecoverable = computed(() => resolvedStatus.value === 'offline' || resolvedStatus.value === 'fault')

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

const clampPercent = (v: unknown): number | null => {
  const num = parseNumber(v)
  if (num === null) return null
  return Math.round(Math.min(100, Math.max(0, num)))
}

const hasBattery = computed(() => isPresent(props.battery) && String(props.battery).trim() !== '')

const hasSignal = computed(() => isPresent(props.signal) && String(props.signal).trim() !== '')

const batteryPercent = computed(() => clampPercent(props.battery))

const signalPercent = computed(() => clampPercent(props.signal))

const batteryText = computed(() => (batteryPercent.value !== null ? batteryPercent.value + '%' : String(props.battery).trim()))

const signalText = computed(() => (signalPercent.value !== null ? signalPercent.value + '%' : String(props.signal).trim()))

const statusText = computed(() => {
  const map: Record<DeviceCardStatus, string> = {
    online: 'deviceCard.statusOnline',
    offline: 'deviceCard.statusOffline',
    fault: 'deviceCard.statusFault',
    upgrading: 'deviceCard.statusUpgrading',
    standby: 'deviceCard.statusStandby'
  }
  return t(map[resolvedStatus.value])
})

const resolvedToggle = computed(() => props.toggleText || t('deviceCard.toggle'))

const resolvedControl = computed(() => props.controlText || t('deviceCard.control'))

const resolvedReconnect = computed(() => props.reconnectText || t('deviceCard.reconnect'))

const resolvedDiagnose = computed(() => props.diagnoseText || t('deviceCard.diagnose'))

const resolvedDetail = computed(() => props.detailText || t('deviceCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('deviceCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.deviceId && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('deviceCard.title'), props.name, props.deviceId, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleToggle = () => {
  if (props.isDisabled || !isControllable.value) return
  emit('onToggle', resolvedStatus.value)
}

const handleControl = () => {
  if (props.isDisabled || !isControllable.value) return
  emit('onControl', resolvedStatus.value)
}

const handleReconnect = () => {
  if (props.isDisabled || !isRecoverable.value) return
  emit('onReconnect', resolvedStatus.value)
}

const handleDiagnose = () => {
  if (props.isDisabled || !isRecoverable.value) return
  emit('onDiagnose', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || resolvedStatus.value !== 'upgrading') return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const id = String(props.deviceId)
  uni.setClipboardData({
    data: id,
    success: () => emit('onCopy', id)
  })
}

defineExpose<SeeDeviceCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  toggle: handleToggle,
  control: handleControl,
  reconnect: handleReconnect,
  diagnose: handleDiagnose,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-device-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-device-card--disabled {
  opacity: 0.55;
}

.see-device-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-device-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-device-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-device-card--offline .see-device-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-device-card--fault .see-device-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-device-card--upgrading .see-device-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-device-card--standby .see-device-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-device-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-device-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-device-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-device-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-device-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-device-card__location {
  margin-top: 20rpx;
}

.see-device-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-device-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-device-card__level {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
  min-width: 0;
}

.see-device-card__level-bar {
  overflow: hidden;
  width: 200rpx;
  max-width: 60%;
  height: 12rpx;
  border-radius: 999rpx;
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-device-card__level-fill {
  height: 100%;
  border-radius: 999rpx;
  background: var(--see-success, #00b42a);
}

.see-device-card__level-fill--signal {
  background: var(--see-primary, #165dff);
}

.see-device-card__level-fill--low {
  background: var(--see-error, #f53f3f);
}

.see-device-card__level-text {
  flex-shrink: 0;
  min-width: 64rpx;
  text-align: right;
}

.see-device-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-device-card__button {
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

.see-device-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-device-card__button--toggle,
.see-device-card__button--diagnose {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-device-card__button-text--toggle,
.see-device-card__button-text--diagnose {
  color: var(--see-content-color, #4e5969);
}

.see-device-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-device-card__button-text--primary {
  color: #fff;
}

.see-device-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-device-card__button--disabled .see-device-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
