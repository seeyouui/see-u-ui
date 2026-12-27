<template>
  <view
    class="see-leave-card"
    :class="['see-leave-card--' + resolvedStatus, { 'see-leave-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-leave-card__header">
      <text class="see-leave-card__title">{{ title }}</text>
      <text class="see-leave-card__status">{{ statusText }}</text>
    </view>
    <view v-if="leaveNo" class="see-leave-card__no-row">
      <text class="see-leave-card__no">{{ t('leaveCard.leaveNo') }} {{ leaveNo }}</text>
      <view v-if="canCopy" class="see-leave-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-leave-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="applicant" class="see-leave-card__meta-row see-leave-card__applicant">
      <text class="see-leave-card__label">{{ t('leaveCard.applicant') }}</text>
      <text class="see-leave-card__meta-text">{{ applicant }}</text>
    </view>
    <view v-if="startTime || endTime || duration" class="see-leave-card__time">
      <view class="see-leave-card__time-col">
        <text class="see-leave-card__label">{{ t('leaveCard.startTime') }}</text>
        <text class="see-leave-card__time-text">{{ startTime || '-' }}</text>
      </view>
      <view class="see-leave-card__duration">
        <text class="see-leave-card__duration-text">{{ duration }}</text>
        <view class="see-leave-card__duration-line" />
      </view>
      <view class="see-leave-card__time-col see-leave-card__time-col--end">
        <text class="see-leave-card__label">{{ t('leaveCard.endTime') }}</text>
        <text class="see-leave-card__time-text">{{ endTime || '-' }}</text>
      </view>
    </view>
    <text v-if="reason" class="see-leave-card__reason">{{ t('leaveCard.reason') }}：{{ reason }}</text>
    <view v-if="isShowActions" class="see-leave-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-leave-card__button"
        :class="[button.buttonClass, { 'see-leave-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-leave-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeLeaveCard 请假卡片
 * @description 请假卡片：展示请假类型/标题、请假单号（可复制）、申请人、开始/结束时间与请假时长、请假事由，支持待审批/已通过/已驳回/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/leave-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeLeaveCardEmits, SeeLeaveCardExpose, SeeLeaveCardProps } from './type'

defineOptions({ name: 'SeeLeaveCard' })

const props = withDefaults(defineProps<SeeLeaveCardProps>(), {
  title: '',
  leaveNo: '',
  applicant: '',
  startTime: '',
  endTime: '',
  duration: '',
  reason: '',
  status: 'pending',
  isApprover: false,
  withdrawText: '',
  approveText: '',
  rejectText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeLeaveCardEmits>()
const card = useRecordCard(props, emit, 'leaveCard', ['pending', 'approved', 'rejected', 'canceled'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'leaveNo', () => t('leaveCard.copy'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('leaveCard.title'), props.title, props.leaveNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    withdraw: () => emit('onWithdraw'),
    approve: () => emit('onApprove'),
    reject: () => emit('onReject'),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status !== 'pending') return [['detail', 'plain']]
    return props.isApprover ? ['reject', ['approve', 'primary']] : ['withdraw']
  }
)

defineExpose<SeeLeaveCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  withdraw: () => run('withdraw'),
  approve: () => run('approve'),
  reject: () => run('reject'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-leave-card', $title: title);

@include see-card-statuses(
  '.see-leave-card',
  warning,
  (
    approved: success,
    rejected: danger,
    canceled: muted
  )
);

@include see-card-number('.see-leave-card');

@include see-card-meta-rows('.see-leave-card', null) {
  .see-leave-card__applicant {
    margin-top: 20rpx;
  }
}

@include see-card-time('.see-leave-card');

.see-leave-card__reason {
  @include see-card-description;
}

@include see-card-actions('.see-leave-card', withdraw reject);

@include see-card-button-states('.see-leave-card');
</style>
