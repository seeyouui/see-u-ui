<template>
  <view class="see-result" :class="'see-result--' + status" role="status" :aria-label="resolvedAria">
    <view class="see-result__icon-wrap" :style="iconWrapStyle">
      <slot name="icon">
        <image v-if="image" class="see-result__image" :src="image" mode="aspectFit" :style="iconWrapStyle" />
        <view v-else class="see-result__badge" :style="badgeStyle">
          <text class="see-result__emoji">{{ displayIcon }}</text>
        </view>
      </slot>
    </view>

    <text v-if="displayTitle" class="see-result__title">{{ displayTitle }}</text>
    <text v-if="displayDescription" class="see-result__desc">{{ displayDescription }}</text>

    <view v-if="$slots.default" class="see-result__content">
      <slot />
    </view>

    <view v-if="primaryText || secondaryText || $slots.extra" class="see-result__extra">
      <slot name="extra">
        <view v-if="primaryText" class="see-result__btn see-result__btn--primary" role="button" :aria-label="primaryText" @tap="onPrimary">
          <text class="see-result__btn-text see-result__btn-text--primary">{{ primaryText }}</text>
        </view>
        <view v-if="secondaryText" class="see-result__btn see-result__btn--secondary" role="button" :aria-label="secondaryText" @tap="onSecondary">
          <text class="see-result__btn-text">{{ secondaryText }}</text>
        </view>
      </slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeResult 结果页
 * @description 操作结果反馈：状态图标、标题、描述与主/次操作，适合支付、提交、审核结果
 * @tutorial https://www.seeuui.cn/components/result/
 */
import { computed } from 'vue'
import type { SeeResultProps, SeeResultEmits, ResultStatus } from './type'

defineOptions({ name: 'SeeResult' })

const props = withDefaults(defineProps<SeeResultProps>(), {
  status: 'info',
  title: '',
  description: '',
  icon: '',
  image: '',
  iconSize: '200rpx',
  primaryText: '',
  secondaryText: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeResultEmits>()

const presets: Record<ResultStatus, { icon: string; title: string; color: string; bg: string }> = {
  success: { icon: '✓', title: '操作成功', color: '#07c160', bg: 'rgba(7, 193, 96, 0.12)' },
  error: { icon: '✕', title: '操作失败', color: '#ee0a24', bg: 'rgba(238, 10, 36, 0.12)' },
  info: { icon: 'i', title: '提示', color: '#3c9cff', bg: 'rgba(60, 156, 255, 0.12)' },
  warning: { icon: '!', title: '注意', color: '#ff976a', bg: 'rgba(255, 151, 106, 0.12)' },
  waiting: { icon: '…', title: '等待中', color: '#969799', bg: 'rgba(150, 151, 153, 0.14)' }
}

const preset = computed(() => presets[props.status] || presets.info)

const displayIcon = computed(() => props.icon || preset.value.icon)
const displayTitle = computed(() => props.title || preset.value.title)
const displayDescription = computed(() => props.description)
const resolvedAria = computed(() => props.ariaLabel || displayTitle.value)

const iconWrapStyle = computed(() => ({
  width: props.iconSize,
  height: props.iconSize
}))

const badgeStyle = computed(() => ({
  width: props.iconSize,
  height: props.iconSize,
  background: preset.value.bg,
  color: preset.value.color
}))

const onPrimary = () => emit('onPrimary')
const onSecondary = () => emit('onSecondary')
</script>

<style lang="scss" scoped>
.see-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  padding: 80rpx 48rpx 64rpx;
}

.see-result__icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 36rpx;
}

.see-result__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.see-result__emoji {
  font-size: 72rpx;
  font-weight: 600;
  line-height: 1;
}

.see-result__image {
  display: block;
}

.see-result__title {
  font-size: 36rpx;
  font-weight: 600;
  color: var(--see-main-color, #323233);
  text-align: center;
  margin-bottom: 16rpx;
}

.see-result__desc {
  font-size: 28rpx;
  color: var(--see-tips-color, #969799);
  text-align: center;
  line-height: 1.5;
  max-width: 560rpx;
}

.see-result__content {
  width: 100%;
  margin-top: 32rpx;
}

.see-result__extra {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 24rpx;
  width: 100%;
  max-width: 480rpx;
  margin-top: 48rpx;
}

.see-result__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 80rpx;
  padding: 16rpx 32rpx;
  border-radius: 44rpx;
  box-sizing: border-box;
}

.see-result__btn--primary {
  background: var(--see-primary, #3c9cff);
}

.see-result__btn--secondary {
  background: transparent;
  border: 1px solid var(--see-border-color, #ebedf0);
}

.see-result__btn-text {
  font-size: 30rpx;
  color: var(--see-main-color, #323233);
}

.see-result__btn-text--primary {
  color: var(--see-dark-text, #ffffff);
  font-weight: 500;
}

.see-result--success .see-result__btn--primary {
  background: var(--see-success, #07c160);
}
.see-result--error .see-result__btn--primary {
  background: var(--see-error, #ee0a24);
}
.see-result--warning .see-result__btn--primary {
  background: var(--see-warning, #ff976a);
}
</style>
