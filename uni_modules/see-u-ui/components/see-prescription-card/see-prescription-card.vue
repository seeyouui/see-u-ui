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
    <view v-if="showActions" class="see-prescription-card__footer">
      <view
        v-if="resolvedStatus === 'approved'"
        class="see-prescription-card__button see-prescription-card__button--primary"
        :class="{ 'see-prescription-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDispense"
        @tap.stop="handleDispense"
      >
        <text class="see-prescription-card__button-text see-prescription-card__button-text--primary">
          {{ resolvedDispense }}
        </text>
      </view>
      <template v-else-if="resolvedStatus === 'dispensed' || resolvedStatus === 'expired'">
        <view
          class="see-prescription-card__button see-prescription-card__button--detail"
          :class="{ 'see-prescription-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDetail"
          @tap.stop="handleDetail"
        >
          <text class="see-prescription-card__button-text see-prescription-card__button-text--detail">
            {{ resolvedDetail }}
          </text>
        </view>
        <view
          class="see-prescription-card__button see-prescription-card__button--primary"
          :class="{ 'see-prescription-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReorder"
          @tap.stop="handleReorder"
        >
          <text class="see-prescription-card__button-text see-prescription-card__button-text--primary">
            {{ resolvedReorder }}
          </text>
        </view>
      </template>
      <view
        v-else
        class="see-prescription-card__button see-prescription-card__button--detail"
        :class="{ 'see-prescription-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-prescription-card__button-text see-prescription-card__button-text--detail">
          {{ resolvedDetail }}
        </text>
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
import { useI18n } from '../../locale'
import type { PrescriptionCardStatus, SeePrescriptionCardEmits, SeePrescriptionCardExpose, SeePrescriptionCardProps } from './type'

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
const { t } = useI18n()

const STATUSES: PrescriptionCardStatus[] = ['pending', 'approved', 'dispensed', 'expired', 'rejected']

const resolvedStatus = computed<PrescriptionCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'pending'))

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

const amountText = computed(() => {
  const v = props.amount
  if (!isPresent(v)) return ''
  const num = parseNumber(v)
  if (num !== null) return num < 0 ? '' : props.currency + num.toFixed(2)
  return typeof v === 'string' ? v.trim() : ''
})

const itemCountText = computed(() => {
  const v = props.itemCount
  if (!isPresent(v)) return ''
  const num = parseNumber(v)
  if (num !== null) {
    if (num < 0) return ''
    return t('prescriptionCard.itemCount', { count: Math.floor(num) })
  }
  return typeof v === 'string' ? v.trim() : ''
})

const statusText = computed(() => {
  const map: Record<PrescriptionCardStatus, string> = {
    pending: 'prescriptionCard.statusPending',
    approved: 'prescriptionCard.statusApproved',
    dispensed: 'prescriptionCard.statusDispensed',
    expired: 'prescriptionCard.statusExpired',
    rejected: 'prescriptionCard.statusRejected'
  }
  return t(map[resolvedStatus.value])
})

const resolvedDispense = computed(() => props.dispenseText || t('prescriptionCard.dispense'))

const resolvedReorder = computed(() => props.reorderText || t('prescriptionCard.reorder'))

const resolvedDetail = computed(() => props.detailText || t('prescriptionCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('prescriptionCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.prescriptionNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('prescriptionCard.title'), props.title, props.prescriptionNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleDispense = () => {
  if (props.isDisabled || resolvedStatus.value !== 'approved') return
  emit('onDispense', resolvedStatus.value)
}

const handleReorder = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || (s !== 'dispensed' && s !== 'expired')) return
  emit('onReorder', s)
}

const handleDetail = () => {
  const s = resolvedStatus.value
  if (props.isDisabled || s === 'approved') return
  emit('onDetail', s)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.prescriptionNo)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

defineExpose<SeePrescriptionCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  dispense: handleDispense,
  reorder: handleReorder,
  detail: handleDetail,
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
  overflow: hidden;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-prescription-card__department {
  @include see-card-badge;
}

.see-prescription-card__status {
  @include see-card-status;
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-prescription-card--pending .see-prescription-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-prescription-card--approved .see-prescription-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-prescription-card--dispensed .see-prescription-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-prescription-card--rejected .see-prescription-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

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

@include see-card-actions('.see-prescription-card');

.see-prescription-card__button--detail {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-prescription-card__button-text--detail {
  color: var(--see-content-color, #4e5969);
}

@include see-card-button-states('.see-prescription-card');
</style>
