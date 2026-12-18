<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('review.demo.basic') }}</text>
      <see-review
        nickname="小明"
        :rate="4"
        time="2026-12-18"
        spec="白色 / 标准版"
        content="音质不错，佩戴舒适，续航也够用。"
        :like-count="likes"
        :is-liked="liked"
        @on-like="onLike"
      />

      <text class="title">{{ t('review.demo.images') }}</text>
      <see-review
        nickname="小红"
        :rate="5"
        time="2026-12-17"
        content="物流很快，包装完好。"
        :images="images"
        reply="感谢您的支持，欢迎再次光临！"
        @on-image-click="lastImage = $event"
      />
      <text class="hint">{{ t('review.demo.lastImage') }}: {{ lastImage < 0 ? '-' : lastImage + 1 }}</text>

      <text class="title">{{ t('review.demo.anonymous') }}</text>
      <see-review is-anonymous :rate="3" time="2026-12-16" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeReview')

const likes = ref(12)
const liked = ref(false)
const lastImage = ref(-1)
const images = ['https://www.seeuui.cn/logo.png', 'https://www.seeuui.cn/logo.png', 'https://www.seeuui.cn/logo.png']

const onLike = (next: boolean) => {
  liked.value = next
  likes.value += next ? 1 : -1
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 24rpx 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.hint {
  display: block;
  margin: 12rpx 24rpx 0;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
