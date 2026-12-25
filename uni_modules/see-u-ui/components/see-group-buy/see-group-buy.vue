<template>
  <view
    class="see-group-buy"
    :class="['see-group-buy--' + resolvedStatus, { 'see-group-buy--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <image v-if="image" class="see-group-buy__image" :src="image" mode="aspectFill" />
    <view v-else class="see-group-buy__image see-group-buy__image--placeholder">
      <text class="see-group-buy__placeholder-text">{{ t('groupBuy.title') }}</text>
    </view>

    <view class="see-group-buy__content">
      <view class="see-group-buy__header">
        <text class="see-group-buy__badge">{{ sizeText }}</text>
        <text v-if="timeText" class="see-group-buy__time">{{ timeText }}</text>
      </view>
      <text class="see-group-buy__title">{{ title }}</text>

      <view class="see-group-buy__members">
        <view v-if="isShowAvatars" class="see-group-buy__avatars">
          <view
            v-for="(item, index) in avatarSlots"
            :key="index"
            class="see-group-buy__avatar"
            :class="{ 'see-group-buy__avatar--empty': !item.filled }"
          >
            <image v-if="item.src" class="see-group-buy__avatar-img" :src="item.src" mode="aspectFill" />
            <text v-else class="see-group-buy__avatar-text">{{ item.filled ? '' : '+' }}</text>
          </view>
        </view>
        <text class="see-group-buy__need">{{ needText }}</text>
      </view>

      <view class="see-group-buy__footer">
        <view class="see-group-buy__prices">
          <text class="see-group-buy__price">{{ formattedPrice }}</text>
          <text v-if="showOrigin" class="see-group-buy__origin">{{ formattedOrigin }}</text>
        </view>
        <view
          class="see-group-buy__button"
          :class="{ 'see-group-buy__button--inactive': !canJoin }"
          role="button"
          :aria-label="resolvedButton"
          :aria-disabled="canJoin ? undefined : 'true'"
          @tap.stop="handleJoin"
        >
          <text class="see-group-buy__button-text">{{ resolvedButton }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeGroupBuy 拼团
 * @description 拼团商品卡片：展示商品图片、标题、拼团价、原价、成团人数、成员头像、还差人数、时间提示与参团按钮，支持进行中/已成团/已失败/已结束状态。
 * @tutorial https://www.seeuui.cn/components/group-buy/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { GroupBuyStatus, SeeGroupBuyEmits, SeeGroupBuyExpose, SeeGroupBuyProps } from './type'

defineOptions({ name: 'SeeGroupBuy' })

const props = withDefaults(defineProps<SeeGroupBuyProps>(), {
  title: '',
  image: '',
  price: 0,
  originPrice: 0,
  currency: '¥',
  decimals: 2,
  groupSize: 2,
  joined: 0,
  avatars: () => [],
  timeText: '',
  status: 'ongoing',
  buttonText: '',
  isShowAvatars: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeGroupBuyEmits>()
const { t } = useI18n()

const STATUSES: GroupBuyStatus[] = ['ongoing', 'success', 'failed', 'ended']
const MAX_AVATAR_SLOTS = 5

const resolvedStatus = computed<GroupBuyStatus>(() => (STATUSES.includes(props.status) ? props.status : 'ongoing'))

const toNumber = (value: unknown) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

const toCount = (value: unknown) => Math.max(0, Math.floor(toNumber(value)))

const formatMoney = (value: unknown) => {
  const digits = Math.min(4, Math.max(0, Math.floor(toNumber(props.decimals))))
  const n = toNumber(value)
  const sign = n < 0 ? '-' : ''
  const fixed = Math.abs(n).toFixed(digits)
  const [int, dec] = fixed.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return sign + props.currency + grouped + (dec ? '.' + dec : '')
}

const formattedPrice = computed(() => formatMoney(props.price))
const formattedOrigin = computed(() => formatMoney(props.originPrice))
const showOrigin = computed(() => toNumber(props.originPrice) > 0)

const size = computed(() => Math.max(1, toCount(props.groupSize)))
const joinedCount = computed(() => Math.min(size.value, toCount(props.joined)))
const remaining = computed(() => (resolvedStatus.value === 'success' ? 0 : size.value - joinedCount.value))

const sizeText = computed(() => t('groupBuy.size').replace('{count}', String(size.value)))

const needText = computed(() => {
  if (resolvedStatus.value === 'success') return t('groupBuy.success')
  if (resolvedStatus.value === 'failed') return t('groupBuy.failed')
  if (resolvedStatus.value === 'ended') return t('groupBuy.ended')
  return t('groupBuy.need').replace('{count}', String(remaining.value))
})

const avatarSlots = computed(() => {
  const list = Array.isArray(props.avatars) ? props.avatars : []
  const slots = Math.min(size.value, MAX_AVATAR_SLOTS)
  const filled = Math.min(joinedCount.value, slots)
  return Array.from({ length: slots }, (_, index) => ({
    filled: index < filled,
    src: index < filled && typeof list[index] === 'string' ? list[index] : ''
  }))
})

const canJoin = computed(() => !props.isDisabled && resolvedStatus.value === 'ongoing')

const resolvedButton = computed(() => {
  if (props.buttonText) return props.buttonText
  const map: Record<GroupBuyStatus, string> = {
    ongoing: 'groupBuy.join',
    success: 'groupBuy.success',
    failed: 'groupBuy.failed',
    ended: 'groupBuy.ended'
  }
  return t(map[resolvedStatus.value])
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('groupBuy.title'), props.title, formattedPrice.value, needText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleJoin = () => {
  if (!canJoin.value) return
  emit('onJoin')
}

defineExpose<SeeGroupBuyExpose>({
  get status() {
    return resolvedStatus.value
  },
  get remaining() {
    return remaining.value
  },
  get formattedPrice() {
    return formattedPrice.value
  }
})
</script>

<style lang="scss" scoped>
.see-group-buy {
  display: flex;
  gap: 20rpx;
  padding: 20rpx;
  border-radius: 20rpx;
  background: #fff;
  box-sizing: border-box;
}

.see-group-buy--disabled {
  opacity: 0.55;
}

.see-group-buy__image {
  flex-shrink: 0;
  width: 200rpx;
  height: 200rpx;
  border-radius: 16rpx;
  background: #f2f3f5;
}

.see-group-buy__image--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
}

.see-group-buy__placeholder-text {
  font-size: 28rpx;
  font-weight: 700;
  color: #ff7d00;
}

.see-group-buy__content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.see-group-buy__header {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.see-group-buy__badge {
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
  font-size: 20rpx;
  color: #fff;
  background: linear-gradient(90deg, #ffb347 0%, #ff7d00 100%);
}

.see-group-buy__time {
  font-size: 22rpx;
  color: #ff7d00;
}

.see-group-buy__title {
  display: block;
  margin-top: 8rpx;
  overflow: hidden;
  font-size: 28rpx;
  font-weight: 600;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-group-buy__members {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-group-buy__avatars {
  display: flex;
  align-items: center;
}

.see-group-buy__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40rpx;
  height: 40rpx;
  margin-right: -8rpx;
  overflow: hidden;
  border: 2rpx solid #fff;
  border-radius: 50%;
  background: #ffd8a8;
  box-sizing: border-box;
}

.see-group-buy__avatar--empty {
  border-style: dashed;
  border-color: #ffb347;
  background: #fff7ec;
}

.see-group-buy__avatar-img {
  width: 100%;
  height: 100%;
}

.see-group-buy__avatar-text {
  font-size: 22rpx;
  color: #ff7d00;
}

.see-group-buy__need {
  font-size: 22rpx;
  color: #ff7d00;
}

.see-group-buy--success .see-group-buy__need {
  color: #00b42a;
}

.see-group-buy--failed .see-group-buy__need,
.see-group-buy--ended .see-group-buy__need {
  color: #909399;
}

.see-group-buy__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: auto;
  padding-top: 12rpx;
}

.see-group-buy__prices {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  min-width: 0;
}

.see-group-buy__price {
  font-size: 36rpx;
  font-weight: 700;
  color: #ff7d00;
}

.see-group-buy__origin {
  font-size: 22rpx;
  color: #909399;
  text-decoration: line-through;
}

.see-group-buy__button {
  flex-shrink: 0;
  padding: 10rpx 26rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ffb347 0%, #ff7d00 100%);
}

.see-group-buy__button--inactive {
  background: #c8c9cc;
}

.see-group-buy__button-text {
  font-size: 26rpx;
  color: #fff;
}
</style>
