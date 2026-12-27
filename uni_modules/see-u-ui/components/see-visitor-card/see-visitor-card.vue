<template>
  <view
    class="see-visitor-card"
    :class="['see-visitor-card--' + resolvedStatus, { 'see-visitor-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-visitor-card__header">
      <view class="see-visitor-card__name-wrap">
        <text class="see-visitor-card__name">{{ visitorName }}</text>
        <text v-if="company" class="see-visitor-card__company">{{ company }}</text>
      </view>
      <text class="see-visitor-card__status">{{ statusText }}</text>
    </view>
    <view v-if="phone" class="see-visitor-card__meta-row see-visitor-card__phone">
      <text class="see-visitor-card__label">{{ t('visitorCard.phone') }}</text>
      <text class="see-visitor-card__meta-text">{{ phone }}</text>
    </view>
    <view v-if="visitNo" class="see-visitor-card__no-row">
      <text class="see-visitor-card__no">{{ t('visitorCard.visitNo') }} {{ visitNo }}</text>
      <view v-if="canCopy" class="see-visitor-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-visitor-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="host" class="see-visitor-card__meta-row see-visitor-card__host">
      <text class="see-visitor-card__label">{{ t('visitorCard.host') }}</text>
      <text class="see-visitor-card__meta-text">{{ host }}</text>
    </view>
    <view v-if="visitTime" class="see-visitor-card__meta-row see-visitor-card__time">
      <text class="see-visitor-card__label">{{ t('visitorCard.visitTime') }}</text>
      <text class="see-visitor-card__meta-text">{{ visitTime }}</text>
    </view>
    <view v-if="location" class="see-visitor-card__meta-row see-visitor-card__location">
      <text class="see-visitor-card__label">{{ t('visitorCard.location') }}</text>
      <text class="see-visitor-card__meta-text">{{ location }}</text>
    </view>
    <text v-if="purpose" class="see-visitor-card__purpose">{{ t('visitorCard.purpose') }}：{{ purpose }}</text>
    <view v-if="isShowActions" class="see-visitor-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-visitor-card__button"
        :class="[button.buttonClass, { 'see-visitor-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-visitor-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeVisitorCard 访客卡片
 * @description 访客卡片：展示访客姓名、单位、电话、访客单号/通行码（可复制）、被访人、来访时间、地点/门岗与来访事由，支持待审批/已通过/已签到/已完成/已驳回/已过期状态；待审批时访客视角显示取消预约按钮，审批人视角显示驳回与同意按钮，已通过时显示出示通行证与签到按钮，其他状态显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/visitor-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeVisitorCardEmits, SeeVisitorCardExpose, SeeVisitorCardProps } from './type'

defineOptions({ name: 'SeeVisitorCard' })

const props = withDefaults(defineProps<SeeVisitorCardProps>(), {
  visitorName: '',
  company: '',
  phone: '',
  visitNo: '',
  host: '',
  visitTime: '',
  location: '',
  purpose: '',
  status: 'pending',
  isApprover: false,
  cancelText: '',
  approveText: '',
  rejectText: '',
  passText: '',
  checkInText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeVisitorCardEmits>()
const card = useRecordCard(props, emit, 'visitorCard', ['pending', 'approved', 'checkedIn', 'completed', 'rejected', 'expired'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'visitNo', () => t('visitorCard.copy'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('visitorCard.title'), props.visitorName, props.visitNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    cancel: () => emit('onCancel'),
    approve: () => emit('onApprove'),
    reject: () => emit('onReject'),
    pass: () => emit('onShowPass'),
    checkIn: () => emit('onCheckIn'),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'pending') return props.isApprover ? ['reject', ['approve', 'primary']] : ['cancel']
    if (status === 'approved')
      return [
        ['pass', 'plain'],
        ['checkIn', 'primary']
      ]
    return [['detail', 'plain']]
  }
)

defineExpose<SeeVisitorCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  cancel: () => run('cancel'),
  approve: () => run('approve'),
  reject: () => run('reject'),
  showPass: () => run('pass'),
  checkIn: () => run('checkIn'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-visitor-card');

.see-visitor-card__name-wrap {
  display: flex;
  overflow: hidden;
  flex: 1;
  align-items: baseline;
  gap: 12rpx;
  min-width: 0;
}

.see-visitor-card__company {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-visitor-card__name {
  @include see-card-title;
}

@include see-card-statuses('.see-visitor-card', warning, (approved checkedIn completed: success, rejected: danger, expired: muted));

@include see-card-number('.see-visitor-card');

@include see-card-meta-rows('.see-visitor-card');

.see-visitor-card__purpose {
  @include see-card-description;
}

@include see-card-actions('.see-visitor-card', cancel reject);

@include see-card-button-states('.see-visitor-card');
</style>
