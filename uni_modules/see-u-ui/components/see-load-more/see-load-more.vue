<template>
  <view
    class="see-load-more"
    :class="[
      `see-load-more--${status}`,
      {
        'see-load-more--clickable': canClick,
        'see-load-more--line': isLine && !isDot
      }
    ]"
    :style="rootStyle"
    :role="canClick ? 'button' : 'status'"
    :aria-label="resolvedAriaLabel"
    :aria-busy="status === 'loading' ? 'true' : undefined"
    :aria-disabled="!canClick ? 'true' : undefined"
    @tap="onTap"
  >
    <view v-if="isLine && !isDot" class="see-load-more__line" aria-hidden="true" />
    <view class="see-load-more__content">
      <slot name="icon">
        <see-loading-icon
          v-if="status === 'loading' && isShowIcon"
          class="see-load-more__icon"
          :type="loadingIconType"
          :size="iconSize"
          :color="color"
        />
        <view v-else-if="status === 'finished' && isDot" class="see-load-more__dot" aria-hidden="true" />
      </slot>
      <slot>
        <text v-if="!(status === 'finished' && isDot)" class="see-load-more__text" :style="textStyle">
          {{ displayText }}
        </text>
      </slot>
    </view>
    <view v-if="isLine && !isDot" class="see-load-more__line" aria-hidden="true" />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeLoadMore 加载更多
 * @description 列表底部加载状态条，支持 more / loading / finished / error 四态
 * @tutorial https://www.seeuui.cn/components/load-more/
 * @property {String} status 状态 more|loading|finished|error
 * @property {String} moreText 加载更多文案
 * @property {String} loadingText 加载中文案
 * @property {String} finishedText 没有更多文案
 * @property {String} errorText 失败文案
 * @property {String} color 文字/图标颜色
 * @property {String} fontSize 字号
 * @property {String} iconSize 图标尺寸
 * @property {String} loadingIconType 加载图标类型
 * @property {Boolean} isShowIcon 是否显示加载图标
 * @property {Boolean} isDot 完成态点状装饰
 * @property {Boolean} isLine 左右分割线
 * @property {String} height 高度
 * @property {String} marginTop 上边距
 * @property {String} marginBottom 下边距
 * @property {Boolean} isClickable more/error 是否可点
 * @property {String} ariaLabel 无障碍标签
 * @event {Function} onLoad 点击加载更多或失败重试
 * @event {Function} onClick 任意点击
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import SeeLoadingIcon from '../see-loading-icon/see-loading-icon.vue'
import type { LoadMoreStatus, SeeLoadMoreEmits, SeeLoadMoreProps } from './type'

defineOptions({ name: 'SeeLoadMore' })

const props = withDefaults(defineProps<SeeLoadMoreProps>(), {
  status: 'more',
  moreText: '',
  loadingText: '',
  finishedText: '',
  errorText: '',
  color: 'var(--see-tips-color, #909399)',
  fontSize: '24rpx',
  iconSize: '32rpx',
  loadingIconType: 'spinner',
  isShowIcon: true,
  isDot: false,
  isLine: false,
  height: '80rpx',
  marginTop: '0',
  marginBottom: '0',
  isClickable: true,
  ariaLabel: ''
})

const emit = defineEmits<SeeLoadMoreEmits>()
const { t } = useI18n()

const status = computed(() => props.status || 'more')

const canClick = computed(() => props.isClickable && (status.value === 'more' || status.value === 'error'))

const displayText = computed(() => {
  switch (status.value) {
    case 'loading':
      return props.loadingText || t('loadMore.loading')
    case 'finished':
      return props.finishedText || t('loadMore.finished')
    case 'error':
      return props.errorText || t('loadMore.error')
    case 'more':
    default:
      return props.moreText || t('loadMore.more')
  }
})

const resolvedAriaLabel = computed(() => props.ariaLabel || displayText.value)

const rootStyle = computed(() => ({
  height: props.height,
  marginTop: props.marginTop,
  marginBottom: props.marginBottom,
  color: props.color
}))

const textStyle = computed(() => ({
  color: props.color,
  fontSize: props.fontSize
}))

const onTap = () => {
  emit('onClick', status.value)
  if (!canClick.value) return
  emit('onLoad')
}
</script>

<style lang="scss" scoped>
.see-load-more {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 100%;
  box-sizing: border-box;
  padding: 0 32rpx;
  color: var(--see-tips-color, #909399);

  &--clickable {
    cursor: pointer;
  }

  &--loading {
    cursor: default;
  }

  &--finished {
    cursor: default;
  }

  &__content {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    max-width: 70%;
    flex-shrink: 0;
  }

  &__icon {
    flex-shrink: 0;
  }

  &__text {
    font-size: 24rpx;
    line-height: 1.4;
    text-align: center;
  }

  &__dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.45;
  }

  &__line {
    flex: 1;
    height: 1px;
    margin: 0 24rpx;
    background: var(--see-border-color, #ebedf0);
    opacity: 0.9;
  }
}
</style>
