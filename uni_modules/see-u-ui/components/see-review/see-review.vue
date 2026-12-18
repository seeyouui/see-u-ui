<template>
  <view class="see-review" role="group" :aria-label="resolvedAria" @tap="handleClick">
    <view class="see-review__header">
      <image v-if="avatar && !isAnonymous" class="see-review__avatar" :src="avatar" mode="aspectFill" />
      <view v-else class="see-review__avatar see-review__avatar--placeholder" aria-hidden="true">
        <text class="see-review__avatar-text">{{ displayName.slice(0, 1) }}</text>
      </view>
      <view class="see-review__user">
        <text class="see-review__name">{{ displayName }}</text>
        <view v-if="isRate" class="see-review__stars" :aria-label="t('review.rateAria', { rate: stars })">
          <text v-for="i in 5" :key="i" class="see-review__star" :class="{ 'see-review__star--on': i <= stars }" aria-hidden="true">&#9733;</text>
        </view>
      </view>
      <text v-if="time" class="see-review__time">{{ time }}</text>
    </view>

    <text v-if="spec" class="see-review__spec">{{ t('review.spec') }}: {{ spec }}</text>
    <text class="see-review__content">{{ content || t('review.empty') }}</text>

    <view v-if="images.length" class="see-review__images">
      <image
        v-for="(src, i) in images"
        :key="i"
        class="see-review__image"
        :src="src"
        mode="aspectFill"
        role="button"
        :aria-label="t('review.imageAria', { index: i + 1 })"
        @tap.stop="handleImage(i, src)"
      />
    </view>

    <view v-if="reply" class="see-review__reply">
      <text class="see-review__reply-text">{{ t('review.reply') }}: {{ reply }}</text>
    </view>

    <view v-if="isLikeable" class="see-review__footer">
      <view
        class="see-review__like"
        :class="{ 'see-review__like--on': isLiked }"
        role="button"
        :aria-pressed="isLiked ? 'true' : 'false'"
        :aria-label="t('review.like')"
        @tap.stop="handleLike"
      >
        <text class="see-review__like-icon" aria-hidden="true">&#128077;</text>
        <text class="see-review__like-text">{{ t('review.like') }}{{ likeCount > 0 ? ' ' + likeCount : '' }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeReview 商品评价
 * @description 商品评价卡片：头像、昵称（支持匿名）、星级、时间、已购规格、评价内容、图片列表、商家回复与点赞。
 * @tutorial https://www.seeuui.cn/components/review/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeeReviewEmits, SeeReviewExpose, SeeReviewProps } from './type'

defineOptions({ name: 'SeeReview' })

const props = withDefaults(defineProps<SeeReviewProps>(), {
  nickname: '',
  avatar: '',
  isAnonymous: false,
  rate: 5,
  isRate: true,
  time: '',
  spec: '',
  content: '',
  images: () => [],
  reply: '',
  isLikeable: true,
  isLiked: false,
  likeCount: 0,
  ariaLabel: ''
})

const emit = defineEmits<SeeReviewEmits>()
const { t } = useI18n()

const displayName = computed(() => (props.isAnonymous || !props.nickname ? t('review.anonymous') : props.nickname))

const stars = computed(() => {
  const n = Number(props.rate)
  if (!Number.isFinite(n)) return 0
  return Math.min(5, Math.max(0, Math.round(n)))
})

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [displayName.value, props.isRate ? t('review.rateAria', { rate: stars.value }) : '', props.content].filter(Boolean).join(' ')
})

const handleClick = () => emit('onClick')

const handleImage = (index: number, src: string) => emit('onImageClick', index, src)

const handleLike = () => emit('onLike', !props.isLiked)

defineExpose<SeeReviewExpose>({
  get displayName() {
    return displayName.value
  },
  get stars() {
    return stars.value
  }
})
</script>

<style lang="scss" scoped>
.see-review {
  padding: 24rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-review__header {
  display: flex;
  align-items: center;
}

.see-review__avatar {
  flex-shrink: 0;
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-review__avatar--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-review__avatar-text {
  font-size: 26rpx;
  color: var(--see-tips-color, #969799);
}

.see-review__user {
  flex: 1;
  min-width: 0;
  margin-left: 16rpx;
}

.see-review__name {
  display: block;
  font-size: 26rpx;
  color: var(--see-text-color, #323233);
}

.see-review__stars {
  display: flex;
  margin-top: 2rpx;
}

.see-review__star {
  font-size: 22rpx;
  line-height: 1;
  color: var(--see-border-color, #dcdee0);
}

.see-review__star--on {
  color: var(--see-warning, #ff9900);
}

.see-review__time {
  flex-shrink: 0;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-review__spec {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
}

.see-review__content {
  display: block;
  margin-top: 12rpx;
  font-size: 28rpx;
  line-height: 1.6;
  color: var(--see-text-color, #323233);
}

.see-review__images {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 16rpx;
}

.see-review__image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-review__reply {
  margin-top: 16rpx;
  padding: 16rpx;
  border-radius: 12rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-review__reply-text {
  font-size: 24rpx;
  line-height: 1.5;
  color: var(--see-content-color, #646566);
}

.see-review__footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 16rpx;
}

.see-review__like {
  display: flex;
  align-items: center;
  gap: 6rpx;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
}

.see-review__like-icon {
  font-size: 24rpx;
  opacity: 0.6;
}

.see-review__like-text {
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-review__like--on .see-review__like-icon {
  opacity: 1;
}

.see-review__like--on .see-review__like-text {
  color: var(--see-primary, #3c9cff);
}
</style>
