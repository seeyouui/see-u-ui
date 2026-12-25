<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('groupBuy.demo.basic') }}</text>
      <see-group-buy
        title="每日坚果礼盒 30 包"
        :price="59"
        :origin-price="99"
        :group-size="3"
        :joined="2"
        time-text="剩余 02:10:00"
        @on-join="last = 'join'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('groupBuy.demo.avatars') }}</text>
      <see-group-buy title="纯棉四件套" :price="129" :origin-price="259" :group-size="5" :joined="3" :avatars="avatars" time-text="剩余 05:30:00" />

      <text class="title">{{ t('groupBuy.demo.states') }}</text>
      <see-group-buy title="保温杯 500ml" status="success" :price="19.9" :origin-price="59" :group-size="2" :joined="2" />
      <view class="gap" />
      <see-group-buy title="蓝牙音箱" status="failed" :price="89" :group-size="3" :joined="1" />
      <view class="gap" />
      <see-group-buy title="充电宝 20000mAh" status="ended" :price="79" :group-size="4" :joined="2" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeGroupBuy')

const last = ref('')
const avatars = ['/static/logo.png', '/static/logo.png', '/static/logo.png']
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
