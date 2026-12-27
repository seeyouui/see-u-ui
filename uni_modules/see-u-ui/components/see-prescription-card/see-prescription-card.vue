<template>
  <view
    class="see-prescription-card"
    :class="['see-prescription-card--' + resolvedStatus, { 'see-prescription-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-prescription-card__header">
      <view class="see-prescription-card__title-wrap">
        <text class="see-prescription-card__title">{{ title }}</text>
        <text v-if="department" class="see-prescription-card__department">{{ department }}</text>
      </view>
      <text class="see-prescription-card__status">{{ statusText }}</text>
    </view>
    <view v-if="prescriptionNo" class="see-prescription-card__no-row">
      <text class="see-prescription-card__no">{{ t('prescriptionCard.prescriptionNo') }} {{ prescriptionNo }}</text>
      <view v-if="canCopy" class="see-prescription-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-prescription-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="patientName" class="see-prescription-card__meta-row see-prescription-card__patient">
      <text class="see-prescription-card__label">{{ t('prescriptionCard.patient') }}</text>
      <text class="see-prescription-card__meta-text">{{ patientName }}</text>
    </view>
    <view v-if="doctorName" class="see-prescription-card__meta-row see-prescription-card__doctor">
      <text class="see-prescription-card__label">{{ t('prescriptionCard.doctor') }}</text>
      <text class="see-prescription-card__meta-text">{{ doctorName }}</text>
    </view>
    <view v-if="issueDate || expiryDate" class="see-prescription-card__meta-row see-prescription-card__date-row">
      <view v-if="issueDate" class="see-prescription-card__issue">
        <text class="see-prescription-card__label">{{ t('prescriptionCard.issueDate') }}</text>
        <text class="see-prescription-card__meta-text">{{ issueDate }}</text>
      </view>
      <view v-if="expiryDate" class="see-prescription-card__expiry">
        <text class="see-prescription-card__label">{{ t('prescriptionCard.expiryDate') }}</text>
        <text class="see-prescription-card__meta-text">{{ expiryDate }}</text>
      </view>
    </view>
    <view v-if="medicationSummary || itemCountText" class="see-prescription-card__meta-row see-prescription-card__medication">
      <text class="see-prescription-card__label">{{ t('prescriptionCard.medication') }}</text>
      <view class="see-prescription-card__medication-info">
        <text v-if="medicationSummary" class="see-prescription-card__meta-text see-prescription-card__medication-summary">
          {{ medicationSummary }}
        </text>
        <text v-if="itemCountText" class="see-prescription-card__item-count">{{ itemCountText }}</text>
      </view>
    </view>
    <view v-if="amountText" class="see-prescription-card__meta-row see-prescription-card__amount">
      <text class="see-prescription-card__label">{{ t('prescriptionCard.amount') }}</text>
      <text class="see-prescription-card__amount-text">{{ amountText }}</text>
    </view>
    <view v-if="isShowActions" class="see-prescription-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-prescription-card__button"
        :class="[button.buttonClass, { 'see-prescription-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-prescription-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePrescriptionCard 处方卡片
 * @description 处方卡片：展示处方标题/诊断、处方编号（可复制）、患者姓名、医生与科室、开具/有效期日期、用药摘要与药品数量、费用金额，支持待审核/已审核/已配药/已过期/已驳回状态；已审核显示购药/配药按钮，已配药与已过期显示查看详情与再次开方按钮，待审核与已驳回显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/prescription-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { formatCardValue } from '../../utils/shared/card-values'
import type { SeePrescriptionCardEmits, SeePrescriptionCardExpose, SeePrescriptionCardProps } from './type'

defineOptions({ name: 'SeePrescriptionCard' })

const props = withDefaults(defineProps<SeePrescriptionCardProps>(), {
  title: '',
  department: '',
  prescriptionNo: '',
  patientName: '',
  doctorName: '',
  issueDate: '',
  expiryDate: '',
  medicationSummary: '',
  itemCount: '',
  amount: '',
  currency: '¥',
  status: 'pending',
  dispenseText: '',
  reorderText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeePrescriptionCardEmits>()
const card = useRecordCard(props, emit, 'prescriptionCard', ['pending', 'approved', 'dispensed', 'expired', 'rejected'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'prescriptionNo', () => t('prescriptionCard.copy'))

const amountText = computed(() => formatCardValue(props.amount, (n) => props.currency + n.toFixed(2)))

const itemCountText = computed(() => formatCardValue(props.itemCount, (n) => t('prescriptionCard.itemCount', { count: Math.floor(n) })))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('prescriptionCard.title'), props.title, props.prescriptionNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    dispense: (status) => emit('onDispense', status),
    reorder: (status) => emit('onReorder', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'approved') return [['dispense', 'primary']]
    if (status === 'dispensed' || status === 'expired') return ['detail', ['reorder', 'primary']]
    return ['detail']
  }
)

defineExpose<SeePrescriptionCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  dispense: () => run('dispense'),
  reorder: () => run('reorder'),
  detail: () => run('detail'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-prescription-card');

.see-prescription-card__title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.see-prescription-card__title {
  @include see-card-title($flex: false);
}

.see-prescription-card__department {
  @include see-card-badge;
}

@include see-card-statuses(
  '.see-prescription-card',
  muted,
  (
    pending: warning,
    approved: primary,
    dispensed: success,
    rejected: danger
  )
);

@include see-card-number('.see-prescription-card');

.see-prescription-card__meta-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-prescription-card__patient {
  margin-top: 20rpx;
}

.see-prescription-card__label {
  flex-shrink: 0;
  min-width: 96rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-prescription-card__meta-text {
  @include see-card-text;
}

.see-prescription-card__date-row {
  justify-content: space-between;
}

.see-prescription-card__issue,
.see-prescription-card__expiry {
  @include see-card-field;
}

.see-prescription-card__expiry .see-prescription-card__label {
  min-width: 0;
}

.see-prescription-card__medication-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.see-prescription-card__medication-summary {
  min-width: 0;
}

.see-prescription-card__item-count {
  flex-shrink: 0;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  color: var(--see-content-color, #4e5969);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-prescription-card__amount-text {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--see-error, #f53f3f);
}

@include see-card-actions('.see-prescription-card', detail);

@include see-card-button-states('.see-prescription-card');
</style>
