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
    <view v-if="isShowActions" class="see-device-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-device-card__button"
        :class="[button.buttonClass, { 'see-device-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-device-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { clampPercent, hasLevel } from '../../utils/shared/card-values'
import type { SeeDeviceCardEmits, SeeDeviceCardExpose, SeeDeviceCardProps } from './type'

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
const card = useRecordCard(props, emit, 'deviceCard', ['online', 'offline', 'fault', 'upgrading', 'standby'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'deviceId', () => t('deviceCard.copy'))

const hasBattery = computed(() => hasLevel(props.battery))

const hasSignal = computed(() => hasLevel(props.signal))

const batteryPercent = computed(() => clampPercent(props.battery))

const signalPercent = computed(() => clampPercent(props.signal))

const batteryText = computed(() => (batteryPercent.value !== null ? batteryPercent.value + '%' : String(props.battery).trim()))

const signalText = computed(() => (signalPercent.value !== null ? signalPercent.value + '%' : String(props.signal).trim()))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('deviceCard.title'), props.name, props.deviceId, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    toggle: (status) => emit('onToggle', status),
    control: (status) => emit('onControl', status),
    reconnect: (status) => emit('onReconnect', status),
    diagnose: (status) => emit('onDiagnose', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'online' || status === 'standby') return ['toggle', ['control', 'primary']]
    if (status === 'offline' || status === 'fault') return ['diagnose', ['reconnect', 'primary']]
    return [['detail', 'plain']]
  }
)

defineExpose<SeeDeviceCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  toggle: () => run('toggle'),
  control: () => run('control'),
  reconnect: () => run('reconnect'),
  diagnose: () => run('diagnose'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-device-card', $title: title);

@include see-card-statuses(
  '.see-device-card',
  success,
  (
    offline: muted,
    fault: danger,
    upgrading: primary,
    standby: warning
  )
);

@include see-card-number('.see-device-card');

@include see-card-meta-rows('.see-device-card', 16rpx) {
  .see-device-card__location {
    margin-top: 20rpx;
  }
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

@include see-card-actions('.see-device-card', toggle diagnose);

@include see-card-button-states('.see-device-card');
</style>
