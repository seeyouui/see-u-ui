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
    <view v-if="isShowActions" class="see-charging-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-charging-card__button"
        :class="[button.buttonClass, { 'see-charging-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-charging-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { clampPercent, formatCardValue, hasLevel } from '../../utils/shared/card-values'
import type { SeeChargingCardEmits, SeeChargingCardExpose, SeeChargingCardProps } from './type'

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
const card = useRecordCard(props, emit, 'chargingCard', ['idle', 'charging', 'completed', 'fault', 'reserved'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'chargerCode', () => t('chargingCard.copy'))

const measureText = (v: unknown, unit: string) => formatCardValue(v, (n) => n + ' ' + unit)

const powerText = computed(() => measureText(props.power, 'kW'))

const energyText = computed(() => measureText(props.energy, 'kWh'))

const amountText = computed(() => formatCardValue(props.amount, (n) => props.currency + n.toFixed(2)))

const hasSoc = computed(() => hasLevel(props.soc))

const socPercent = computed(() => clampPercent(props.soc))

const socText = computed(() => (socPercent.value !== null ? socPercent.value + '%' : String(props.soc).trim()))

const showSoc = computed(() => props.isShowSoc && hasSoc.value)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('chargingCard.title'), props.stationName, props.chargerCode, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    reserve: (status) => emit('onReserve', status),
    start: (status) => emit('onStart', status),
    stop: (status) => emit('onStop', status),
    pay: (status) => emit('onPay', status),
    detail: (status) => emit('onDetail', status),
    report: (status) => emit('onReport', status),
    cancel: (status) => emit('onCancel', status)
  },
  (status) => {
    if (status === 'idle') return ['reserve', ['start', 'primary']]
    if (status === 'charging') return [['stop', 'named-primary']]
    if (status === 'completed') return ['detail', ['pay', 'primary']]
    if (status === 'fault') return ['detail', 'report']
    return ['cancel', ['start', 'primary']]
  }
)

defineExpose<SeeChargingCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get soc() {
    return socPercent.value ?? 0
  },
  reserve: () => run('reserve'),
  start: () => run('start'),
  stop: () => run('stop'),
  pay: () => run('pay'),
  report: () => run('report'),
  cancel: () => run('cancel'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-charging-card', $title: title);

@include see-card-statuses(
  '.see-charging-card',
  muted,
  (
    charging: primary,
    completed: success,
    fault: danger,
    reserved: warning
  )
);

@include see-card-number('.see-charging-card');

@include see-card-meta-rows('.see-charging-card', 20rpx) {
  .see-charging-card__connector,
  .see-charging-card__power {
    @include see-card-field;
  }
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
  @include see-card-time-text(28rpx);
}

.see-charging-card__stat-value--amount {
  color: var(--see-error, #f53f3f);
}

.see-charging-card__stat-label {
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
}

@include see-card-actions('.see-charging-card', detail cancel);

.see-charging-card__button--report {
  border-color: var(--see-error, #f53f3f);
}

.see-charging-card__button-text--report {
  color: var(--see-error, #f53f3f);
}

@include see-card-button-states('.see-charging-card') {
  .see-charging-card__button--stop {
    border-color: var(--see-error, #f53f3f);
    background: var(--see-error, #f53f3f);
  }
}
</style>
