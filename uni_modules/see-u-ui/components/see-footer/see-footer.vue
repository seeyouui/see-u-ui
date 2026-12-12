<template>
  <view
    class="see-footer"
    :class="{ 'see-footer--fixed': isFixed, 'see-footer--safe-area': isSafeArea }"
    :style="rootStyle"
    role="contentinfo"
    :aria-label="resolvedAria"
  >
    <slot name="top" />

    <view v-if="links.length || $slots.links" class="see-footer__links">
      <slot name="links">
        <template v-for="(link, index) in links" :key="link.text + '-' + index">
          <text v-if="index > 0" class="see-footer__separator" aria-hidden="true">{{ separator }}</text>
          <text
            class="see-footer__link"
            :class="{ 'see-footer__link--disabled': link.isDisabled }"
            role="link"
            :aria-disabled="link.isDisabled ? 'true' : 'false'"
            @tap="handleLink(link, index)"
          >
            {{ link.text }}
          </text>
        </template>
      </slot>
    </view>

    <view v-if="copyright || $slots.default" class="see-footer__copyright">
      <slot>
        <text class="see-footer__copyright-text">{{ copyright }}</text>
      </slot>
    </view>

    <view v-if="extra || $slots.extra" class="see-footer__extra">
      <slot name="extra">
        <text class="see-footer__extra-text">{{ extra }}</text>
      </slot>
    </view>

    <slot name="bottom" />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeFooter 页脚
 * @description 页面底部：链接列表、版权、补充说明；可固定底部并适配安全区
 * @tutorial https://www.seeuui.cn/components/footer/
 */
import { computed } from 'vue'
import type { FooterLink, SeeFooterEmits, SeeFooterProps } from './type'

defineOptions({ name: 'SeeFooter' })

const props = withDefaults(defineProps<SeeFooterProps>(), {
  links: () => [],
  copyright: '',
  extra: '',
  separator: '|',
  isFixed: false,
  isSafeArea: true,
  background: 'transparent',
  textColor: 'var(--see-tips-color)',
  ariaLabel: ''
})

const emit = defineEmits<SeeFooterEmits>()

const resolvedAria = computed(() => props.ariaLabel || '页脚')

const rootStyle = computed(() => ({
  background: props.background,
  color: props.textColor
}))

const openUrl = (url: string) => {
  if (!url) return
  if (/^https?:\/\//i.test(url)) {
    // #ifdef APP-PLUS
    plus.runtime.openURL(url)
    // #endif
    // #ifdef H5
    window.open(url, '_blank')
    // #endif
    // #ifdef MP
    uni.setClipboardData({ data: url })
    // #endif
    return
  }
  uni.navigateTo({ url })
}

const handleLink = (link: FooterLink, index: number) => {
  if (link.isDisabled) return
  emit('onClickLink', link, index)
  if (link.url) openUrl(link.url)
}
</script>

<style lang="scss" scoped>
.see-footer {
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx 24rpx;
  text-align: center;

  &--fixed {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10;
  }

  &--safe-area {
    padding-bottom: calc(32rpx + constant(safe-area-inset-bottom));
    padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  }

  &__links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8rpx 0;
    margin-bottom: 16rpx;
  }

  &__link {
    padding: 0 12rpx;
    font-size: 24rpx;
    line-height: 1.6;
    color: var(--see-primary);

    &--disabled {
      opacity: 0.45;
      pointer-events: none;
    }
  }

  &__separator {
    font-size: 22rpx;
    color: var(--see-border-color);
  }

  &__copyright,
  &__extra {
    margin-top: 8rpx;
  }

  &__copyright-text,
  &__extra-text {
    font-size: 22rpx;
    line-height: 1.6;
    color: inherit;
  }
}
</style>
