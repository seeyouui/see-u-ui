<template>
  <view
    class="see-parcel-card"
    :class="['see-parcel-card--' + resolvedStatus, { 'see-parcel-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-parcel-card__header">
      <text class="see-parcel-card__name">{{ courier }}</text>
      <text class="see-parcel-card__status">{{ statusText }}</text>
    </view>
    <view v-if="trackingNo" class="see-parcel-card__no-row">
      <text class="see-parcel-card__no">{{ t('parcelCard.trackingNo') }} {{ trackingNo }}</text>
      <view v-if="canCopy" class="see-parcel-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-parcel-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="pickupCode" class="see-parcel-card__meta-row see-parcel-card__pickup-code-row">
      <text class="see-parcel-card__label">{{ t('parcelCard.pickupCode') }}</text>
      <text class="see-parcel-card__meta-text see-parcel-card__pickup-code">{{ pickupCode }}</text>
    </view>
    <view v-if="location" class="see-parcel-card__meta-row see-parcel-card__location">
      <text class="see-parcel-card__label">{{ t('parcelCard.location') }}</text>
      <text class="see-parcel-card__meta-text">{{ location }}</text>
    </view>
    <view v-if="recipient" class="see-parcel-card__meta-row see-parcel-card__recipient">
      <text class="see-parcel-card__label">{{ t('parcelCard.recipient') }}</text>
      <text class="see-parcel-card__meta-text">{{ recipient }}</text>
    </view>
    <view v-if="arrivalTime" class="see-parcel-card__meta-row see-parcel-card__arrival-time">
      <text class="see-parcel-card__label">{{ t('parcelCard.arrivalTime') }}</text>
      <text class="see-parcel-card__meta-text">{{ arrivalTime }}</text>
    </view>
    <view v-if="overdueTime" class="see-parcel-card__meta-row see-parcel-card__overdue-time">
      <text class="see-parcel-card__label">{{ t('parcelCard.overdueTime') }}</text>
      <text class="see-parcel-card__meta-text">{{ overdueTime }}</text>
    </view>
    <view v-if="showActions" class="see-parcel-card__footer">
      <template v-if="isPickupReady">
        <view
          class="see-parcel-card__button see-parcel-card__button--show-code"
          :class="{ 'see-parcel-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedShowCode"
          @tap.stop="handleShowCode"
        >
          <text class="see-parcel-card__button-text">{{ resolvedShowCode }}</text>
        </view>
        <view
          class="see-parcel-card__button see-parcel-card__button--primary"
          :class="{ 'see-parcel-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedPickup"
          @tap.stop="handlePickup"
        >
          <text class="see-parcel-card__button-text see-parcel-card__button-text--primary">{{ resolvedPickup }}</text>
        </view>
      </template>
      <view
        v-else-if="isInTransit"
        class="see-parcel-card__button see-parcel-card__button--primary"
        :class="{ 'see-parcel-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedTrack"
        @tap.stop="handleTrack"
      >
        <text class="see-parcel-card__button-text see-parcel-card__button-text--primary">{{ resolvedTrack }}</text>
      </view>
      <view
        v-else
        class="see-parcel-card__button"
        :class="{ 'see-parcel-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-parcel-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeParcelCard 包裹卡片
 * @description 包裹卡片：展示快递公司、运单号（可复制）、取件码、快递柜/驿站位置、收件人、到达时间与逾期时间，支持运输中/待取件/已取件/已逾期/已退回状态；运输中显示查看物流按钮，待取件/已逾期显示出示取件码与取件按钮，已取件/已退回显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/parcel-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { ParcelCardStatus, SeeParcelCardEmits, SeeParcelCardExpose, SeeParcelCardProps } from './type'

defineOptions({ name: 'SeeParcelCard' })

const props = withDefaults(defineProps<SeeParcelCardProps>(), {
  courier: '',
  trackingNo: '',
  pickupCode: '',
  location: '',
  recipient: '',
  arrivalTime: '',
  overdueTime: '',
  status: 'inTransit',
  trackText: '',
  pickupText: '',
  showCodeText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeParcelCardEmits>()
const { t } = useI18n()

const STATUSES: ParcelCardStatus[] = ['inTransit', 'arrived', 'pickedUp', 'overdue', 'returned']

const resolvedStatus = computed<ParcelCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'inTransit'))

const isInTransit = computed(() => resolvedStatus.value === 'inTransit')

const isPickupReady = computed(() => resolvedStatus.value === 'arrived' || resolvedStatus.value === 'overdue')

const isFinished = computed(() => !isInTransit.value && !isPickupReady.value)

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<ParcelCardStatus, string> = {
    inTransit: 'parcelCard.statusInTransit',
    arrived: 'parcelCard.statusArrived',
    pickedUp: 'parcelCard.statusPickedUp',
    overdue: 'parcelCard.statusOverdue',
    returned: 'parcelCard.statusReturned'
  }
  return t(map[resolvedStatus.value])
})

const resolvedTrack = computed(() => props.trackText || t('parcelCard.track'))

const resolvedPickup = computed(() => props.pickupText || t('parcelCard.pickup'))

const resolvedShowCode = computed(() => props.showCodeText || t('parcelCard.showCode'))

const resolvedDetail = computed(() => props.detailText || t('parcelCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('parcelCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.trackingNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('parcelCard.title'), props.courier, props.trackingNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleTrack = () => {
  if (props.isDisabled || !isInTransit.value) return
  emit('onTrack', resolvedStatus.value)
}

const handlePickup = () => {
  if (props.isDisabled || !isPickupReady.value) return
  emit('onPickup', resolvedStatus.value)
}

const handleShowCode = () => {
  if (props.isDisabled || !isPickupReady.value) return
  emit('onShowCode', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || !isFinished.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.trackingNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeParcelCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  track: handleTrack,
  pickup: handlePickup,
  showCode: handleShowCode,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-parcel-card');

.see-parcel-card__name {
  @include see-card-title;
}

.see-parcel-card__status {
  @include see-card-status;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-parcel-card--arrived .see-parcel-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-parcel-card--overdue .see-parcel-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-parcel-card--pickedUp .see-parcel-card__status,
.see-parcel-card--returned .see-parcel-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

@include see-card-number('.see-parcel-card');

.see-parcel-card__meta-row {
  @include see-card-row;
  margin-top: 12rpx;
}

.see-parcel-card__label {
  @include see-card-label;
}

.see-parcel-card__meta-text {
  @include see-card-text;
}

.see-parcel-card__pickup-code {
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
  color: var(--see-primary, #165dff);
}

.see-parcel-card--overdue .see-parcel-card__pickup-code,
.see-parcel-card--overdue .see-parcel-card__overdue-time .see-parcel-card__meta-text {
  color: var(--see-warning-dark, #ff7d00);
}

@include see-card-actions('.see-parcel-card');

@include see-card-button-states('.see-parcel-card');
</style>
