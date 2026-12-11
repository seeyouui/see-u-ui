<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('productCard.demo.basic') }}</text>
      <view class="demo-card">
        <see-product-card
          title="SeeYouUI 周边 T 恤"
          desc="纯棉 / 多色可选"
          thumb="https://www.seeuui.cn/logo.png"
          :price="89"
          :origin-price="129"
          :num="2"
          :tags="['包邮', '热销']"
          @on-click="onClick"
        />
        <see-product-card
          class="mt"
          title="组件库贴纸套装"
          desc="防水耐晒"
          thumb="https://www.seeuui.cn/favicon.ico"
          :price="19.9"
          :origin-price="29.9"
          num="x1"
          :tags="['新品']"
          @on-click="onClick"
        >
          <template #footer>
            <text class="footer">自定义底部插槽</text>
          </template>
        </see-product-card>
        <text v-if="clicked" class="hint">{{ t('productCard.demo.clicked') }}</text>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeProductCard')

const clicked = ref(false)
const onClick = () => {
  clicked.value = true
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-card {
  overflow: hidden;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.mt {
  border-top: 1rpx solid var(--see-border-color, #ebedf0);
}
.footer {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: var(--see-tips-color);
}
.hint {
  display: block;
  padding: 16rpx 24rpx 24rpx;
  font-size: 26rpx;
  color: var(--see-text-color);
}
</style>
