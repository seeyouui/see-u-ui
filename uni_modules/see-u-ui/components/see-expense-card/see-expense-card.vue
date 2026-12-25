<template>
  <view
    class="see-expense-card"
    :class="['see-expense-card--' + resolvedStatus, { 'see-expense-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-expense-card__header">
      <text class="see-expense-card__title">{{ title }}</text>
      <text class="see-expense-card__status">{{ statusText }}</text>
    </view>
    <view v-if="expenseNo" class="see-expense-card__no-row">
      <text class="see-expense-card__no">{{ t('expenseCard.expenseNo') }} {{ expenseNo }}</text>
      <view v-if="canCopy" class="see-expense-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-expense-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="applicant || category || date" class="see-expense-card__meta">
      <view v-if="applicant" class="see-expense-card__meta-row">
        <text class="see-expense-card__label">{{ t('expenseCard.applicant') }}</text>
        <text class="see-expense-card__meta-text">{{ applicant }}</text>
      </view>
      <view v-if="category" class="see-expense-card__meta-row">
        <text class="see-expense-card__label">{{ t('expenseCard.category') }}</text>
        <text class="see-expense-card__meta-text">{{ category }}</text>
      </view>
      <view v-if="date" class="see-expense-card__meta-row">
        <text class="see-expense-card__label">{{ t('expenseCard.date') }}</text>
        <text class="see-expense-card__meta-text">{{ date }}</text>
      </view>
    </view>
    <view class="see-expense-card__amount-row">
      <text v-if="showItemCount" class="see-expense-card__items">{{ itemCountText }}</text>
      <text v-else class="see-expense-card__items"></text>
      <view class="see-expense-card__amount-box">
        <text class="see-expense-card__label">{{ t('expenseCard.amount') }}</text>
        <text class="see-expense-card__amount">{{ currency }}{{ amountText }}</text>
      </view>
    </view>
    <text v-if="note" class="see-expense-card__note">{{ t('expenseCard.note') }}：{{ note }}</text>
    <view v-if="showActions" class="see-expense-card__footer">
      <template v-if="isDraft">
        <view
          class="see-expense-card__button see-expense-card__button--edit"
          :class="{ 'see-expense-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedEdit"
          @tap.stop="handleEdit"
        >
          <text class="see-expense-card__button-text see-expense-card__button-text--edit">{{ resolvedEdit }}</text>
        </view>
        <view
          class="see-expense-card__button see-expense-card__button--primary"
          :class="{ 'see-expense-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedSubmit"
          @tap.stop="handleSubmit"
        >
          <text class="see-expense-card__button-text see-expense-card__button-text--primary">{{ resolvedSubmit }}</text>
        </view>
      </template>
      <template v-else-if="isRejected">
        <view
          class="see-expense-card__button"
          :class="{ 'see-expense-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedDetail"
          @tap.stop="handleDetail"
        >
          <text class="see-expense-card__button-text">{{ resolvedDetail }}</text>
        </view>
        <view
          class="see-expense-card__button see-expense-card__button--primary"
          :class="{ 'see-expense-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedEdit"
          @tap.stop="handleEdit"
        >
          <text class="see-expense-card__button-text see-expense-card__button-text--primary">{{ resolvedEdit }}</text>
        </view>
      </template>
      <view
        v-else
        class="see-expense-card__button"
        :class="{ 'see-expense-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-expense-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeExpenseCard 报销卡片
 * @description 报销卡片：展示报销标题、报销单号（可复制）、申请人、费用类别、费用日期、报销金额（货币符号与格式化金额）、明细条数与备注，支持草稿/审批中/已通过/已驳回/已打款状态；草稿时显示编辑与提交按钮，已驳回时显示查看详情与编辑按钮，其他状态显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/expense-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { ExpenseCardStatus, SeeExpenseCardEmits, SeeExpenseCardExpose, SeeExpenseCardProps } from './type'

defineOptions({ name: 'SeeExpenseCard' })

const props = withDefaults(defineProps<SeeExpenseCardProps>(), {
  title: '',
  expenseNo: '',
  applicant: '',
  category: '',
  date: '',
  amount: 0,
  decimals: 2,
  currency: '¥',
  itemCount: 0,
  note: '',
  status: 'draft',
  submitText: '',
  editText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeExpenseCardEmits>()
const { t } = useI18n()

const STATUSES: ExpenseCardStatus[] = ['draft', 'pending', 'approved', 'rejected', 'paid']

const resolvedStatus = computed<ExpenseCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'draft'))

const isDraft = computed(() => resolvedStatus.value === 'draft')

const isRejected = computed(() => resolvedStatus.value === 'rejected')

const showActions = computed(() => props.isShowActions)

const amountValue = computed(() => {
  const n = Number(props.amount)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, n)
})

const decimalsValue = computed(() => {
  const n = Number(props.decimals)
  if (!Number.isFinite(n)) return 2
  return Math.min(4, Math.max(0, Math.floor(n)))
})

const amountText = computed(() => {
  const fixed = amountValue.value.toFixed(decimalsValue.value)
  const [int, frac] = fixed.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return frac ? grouped + '.' + frac : grouped
})

const itemCountValue = computed(() => {
  const n = Number(props.itemCount)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
})

const showItemCount = computed(() => itemCountValue.value > 0)

const itemCountText = computed(() => t('expenseCard.itemCount', { count: itemCountValue.value }))

const statusText = computed(() => {
  const map: Record<ExpenseCardStatus, string> = {
    draft: 'expenseCard.statusDraft',
    pending: 'expenseCard.statusPending',
    approved: 'expenseCard.statusApproved',
    rejected: 'expenseCard.statusRejected',
    paid: 'expenseCard.statusPaid'
  }
  return t(map[resolvedStatus.value])
})

const resolvedSubmit = computed(() => props.submitText || t('expenseCard.submit'))

const resolvedEdit = computed(() => props.editText || t('expenseCard.edit'))

const resolvedDetail = computed(() => props.detailText || t('expenseCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('expenseCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.expenseNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('expenseCard.title'), props.title, props.expenseNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleSubmit = () => {
  if (props.isDisabled || !isDraft.value) return
  emit('onSubmit')
}

const handleEdit = () => {
  if (props.isDisabled || !(isDraft.value || isRejected.value)) return
  emit('onEdit', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || isDraft.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const no = String(props.expenseNo)
  uni.setClipboardData({
    data: no,
    success: () => emit('onCopy', no)
  })
}

defineExpose<SeeExpenseCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get amount() {
    return amountValue.value
  },
  submit: handleSubmit,
  edit: handleEdit,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-expense-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-expense-card--disabled {
  opacity: 0.55;
}

.see-expense-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-expense-card__title {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-expense-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-expense-card--pending .see-expense-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-expense-card--approved .see-expense-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-expense-card--rejected .see-expense-card__status {
  color: var(--see-error-dark, #f53f3f);
  background: var(--see-error-light, #ffece8);
}

.see-expense-card--paid .see-expense-card__status {
  color: var(--see-primary-dark, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-expense-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-expense-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-expense-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-expense-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-expense-card__meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-expense-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-expense-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-expense-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-expense-card__amount-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-expense-card__items {
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-expense-card__amount-box {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.see-expense-card__amount {
  font-size: 36rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
}

.see-expense-card__note {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-expense-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-expense-card__button {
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

.see-expense-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-expense-card__button--edit {
  border-color: var(--see-border-three-color, #c9cdd4);
}

.see-expense-card__button-text--edit {
  color: var(--see-content-color, #4e5969);
}

.see-expense-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-expense-card__button-text--primary {
  color: #fff;
}

.see-expense-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-expense-card__button--disabled .see-expense-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
