<template>
  <view
    class="see-store-card"
    :class="{ 'see-store-card--disabled': isDisabled }"
    role="button"
    :aria-label="resolvedAria"
    :aria-disabled="isDisabled ? 'true' : undefined"
    @tap="handleClick"
  >
    <view class="see-store-card__thumb">
      <image v-if="image" class="see-store-card__image" :src="image" mode="aspectFill" />
      <text v-else class="see-store-card__placeholder" aria-hidden="true">&#127978;</text>
    </view>

    <view class="see-store-card__body">
      <view class="see-store-card__header">
        <text class="see-store-card__name">{{ name }}</text>
        <text class="see-store-card__status" :class="'see-store-card__status--' + resolvedStatus">{{ statusLabel }}</text>
      </view>

      <view v-if="tags.length" class="see-store-card__tags">
        <text v-for="(tag, index) in tags" :key="index" class="see-store-card__tag">{{ tag }}</text>
      </view>

      <view v-if="address || distance" class="see-store-card__address-row">
        <text v-if="address" class="see-store-card__address">{{ address }}</text>
        <text v-if="distance" class="see-store-card__distance">{{ distance }}</text>
      </view>

      <text v-if="hours" class="see-store-card__hours">{{ t('storeCard.hours') }} {{ hours }}</text>

      <view v-if="showCall || isNavigable" class="see-store-card__actions">
        <view
          v-if="showCall"
          class="see-store-card__action see-store-card__action--call"
          role="button"
          :aria-label="t('storeCard.call')"
          @tap.stop="handleCall"
        >
          <text class="see-store-card__action-text">{{ t('storeCard.call') }}</text>
        </view>
        <view
          v-if="isNavigable"
          class="see-store-card__action see-store-card__action--navigate"
          role="button"
          :aria-label="t('storeCard.navigate')"
          @tap.stop="handleNavigate"
        >
          <text class="see-store-card__action-text">{{ t('storeCard.navigate') }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeStoreCard 门店卡片
 * @description 门店卡片：展示门店图片、名称、营业状态、地址、距离、营业时间与标签，支持电话与导航按钮。
 * @tutorial https://www.seeuui.cn/components/store-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeStoreCardEmits, SeeStoreCardExpose, SeeStoreCardProps, StoreCardStatus } from './type'

defineOptions({ name: 'SeeStoreCard' })

const props = withDefaults(defineProps<SeeStoreCardProps>(), {
  name: '',
  image: '',
  address: '',
  distance: '',
  hours: '',
  phone: '',
  status: 'open',
  statusText: '',
  tags: () => [],
  isCallable: true,
  isNavigable: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeStoreCardEmits>()
const { t } = useI18n()

const STATUS_KEYS: Record<StoreCardStatus, string> = {
  open: 'storeCard.status.open',
  closed: 'storeCard.status.closed',
  rest: 'storeCard.status.rest'
}

const resolvedStatus = computed<StoreCardStatus>(() => (props.status in STATUS_KEYS ? props.status : 'open'))

const statusLabel = computed(() => props.statusText || t(STATUS_KEYS[resolvedStatus.value]))

const showCall = computed(() => props.isCallable && !!props.phone)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [props.name, statusLabel.value, props.address, props.distance].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleCall = () => {
  if (props.isDisabled || !props.phone) return
  const phone = String(props.phone)
  uni.makePhoneCall({
    phoneNumber: phone,
    success: () => emit('onCall', phone)
  })
}

const handleNavigate = () => {
  if (props.isDisabled) return
  emit('onNavigate')
}

defineExpose<SeeStoreCardExpose>({
  get statusLabel() {
    return statusLabel.value
  },
  call: handleCall
})
</script>

<style lang="scss" scoped>
.see-store-card {
  display: flex;
  padding: 24rpx;
  border-radius: 16rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-store-card--disabled {
  opacity: 0.55;
}

.see-store-card__thumb {
  flex-shrink: 0;
  width: 140rpx;
  height: 140rpx;
  margin-right: 20rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f2f3f5);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-store-card__image {
  width: 100%;
  height: 100%;
}

.see-store-card__placeholder {
  font-size: 56rpx;
  line-height: 1;
}

.see-store-card__body {
  flex: 1;
  min-width: 0;
}

.see-store-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-store-card__name {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.see-store-card__status {
  flex-shrink: 0;
  font-size: 22rpx;
  color: var(--see-success, #07c160);
}

.see-store-card__status--closed,
.see-store-card__status--rest {
  color: var(--see-tips-color, #969799);
}

.see-store-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 10rpx;
}

.see-store-card__tag {
  padding: 0 8rpx;
  border: 1px solid var(--see-primary, #3c9cff);
  border-radius: 6rpx;
  font-size: 20rpx;
  line-height: 1.5;
  color: var(--see-primary, #3c9cff);
}

.see-store-card__address-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 10rpx;
}

.see-store-card__address {
  flex: 1;
  min-width: 0;
  font-size: 24rpx;
  color: var(--see-content-color, #646566);
}

.see-store-card__distance {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-store-card__hours {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-store-card__actions {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 16rpx;
}

.see-store-card__action {
  padding: 6rpx 22rpx;
  border: 1px solid var(--see-border-color, #dcdee0);
  border-radius: 999rpx;
}

.see-store-card__action--navigate {
  border-color: var(--see-primary, #3c9cff);
}

.see-store-card__action-text {
  font-size: 24rpx;
  color: var(--see-text-color, #323233);
}

.see-store-card__action--navigate .see-store-card__action-text {
  color: var(--see-primary, #3c9cff);
}
</style>
