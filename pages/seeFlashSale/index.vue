<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('flashSale.demo.basic') }}</text>
      <see-flash-sale
        title="无线蓝牙耳机 主动降噪"
        :price="99"
        :origin-price="299"
        :sold="68"
        :total="100"
        time-text="距结束 01:23:45"
        @on-buy="last = 'buy'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('flashSale.demo.upcoming') }}</text>
      <see-flash-sale title="智能手表 运动版" status="upcoming" :price="499" :origin-price="899" :total="50" time-text="距开始 02:00:00" />

      <text class="title">{{ t('flashSale.demo.states') }}</text>
      <see-flash-sale title="保温杯 500ml" status="soldout" :price="19.9" :origin-price="59" :sold="100" :total="100" />
      <view class="gap" />
      <see-flash-sale title="充电宝 20000mAh" status="ended" :price="79" :sold="40" :total="80" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeFlashSale')

const last = ref('')
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.gap {
  height: 16rpx;
}
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
