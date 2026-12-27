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
    <view v-if="isShowActions" class="see-expense-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-expense-card__button"
        :class="[button.buttonClass, { 'see-expense-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-expense-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import { cardDecimals, toAmount, toCount } from '../../utils/shared/card-values'
import type { SeeExpenseCardEmits, SeeExpenseCardExpose, SeeExpenseCardProps } from './type'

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
const card = useRecordCard(props, emit, 'expenseCard', ['draft', 'pending', 'approved', 'rejected', 'paid'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'expenseNo', () => t('expenseCard.copy'))

const amountValue = computed(() => toAmount(props.amount))

const amountText = computed(() => {
  const fixed = amountValue.value.toFixed(cardDecimals(props.decimals))
  const [int, frac] = fixed.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return frac ? grouped + '.' + frac : grouped
})

const itemCountValue = computed(() => toCount(props.itemCount))

const showItemCount = computed(() => itemCountValue.value > 0)

const itemCountText = computed(() => t('expenseCard.itemCount', { count: itemCountValue.value }))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('expenseCard.title'), props.title, props.expenseNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    submit: () => emit('onSubmit'),
    edit: (status) => emit('onEdit', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'draft') return ['edit', ['submit', 'primary']]
    if (status === 'rejected')
      return [
        ['detail', 'plain'],
        ['edit', 'primary']
      ]
    return [['detail', 'plain']]
  }
)

defineExpose<SeeExpenseCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  get amount() {
    return amountValue.value
  },
  submit: () => run('submit'),
  edit: () => run('edit'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-expense-card', $title: title);

@include see-card-statuses(
  '.see-expense-card',
  muted,
  (
    pending: warning,
    approved: success,
    rejected: danger
  )
);

.see-expense-card--paid .see-expense-card__status {
  color: var(--see-primary-dark, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

@include see-card-number('.see-expense-card');

.see-expense-card__meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

@include see-card-meta-rows('.see-expense-card', null);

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
  @include see-card-description;
}

@include see-card-actions('.see-expense-card', edit);

@include see-card-button-states('.see-expense-card');
</style>
