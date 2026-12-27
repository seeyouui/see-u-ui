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
    <view v-if="isShowActions" class="see-parcel-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-parcel-card__button"
        :class="[button.buttonClass, { 'see-parcel-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-parcel-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeParcelCardEmits, SeeParcelCardExpose, SeeParcelCardProps } from './type'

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
const card = useRecordCard(props, emit, 'parcelCard', ['inTransit', 'arrived', 'pickedUp', 'overdue', 'returned'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'trackingNo', () => t('parcelCard.copy'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('parcelCard.title'), props.courier, props.trackingNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    track: (status) => emit('onTrack', status),
    pickup: (status) => emit('onPickup', status),
    showCode: (status) => emit('onShowCode', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'arrived' || status === 'overdue')
      return [
        ['showCode', 'button-only'],
        ['pickup', 'primary']
      ]
    if (status === 'inTransit') return [['track', 'primary']]
    return [['detail', 'plain']]
  }
)

defineExpose<SeeParcelCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  track: () => run('track'),
  pickup: () => run('pickup'),
  showCode: () => run('showCode'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-parcel-card', $title: name);

@include see-card-statuses(
  '.see-parcel-card',
  primary,
  (
    arrived: success,
    overdue: warning,
    pickedUp returned: muted
  )
);

@include see-card-number('.see-parcel-card');

@include see-card-meta-rows('.see-parcel-card');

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
