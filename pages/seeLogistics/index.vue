<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('logistics.demo.transit') }}</text>
      <see-logistics
        status="transit"
        latest-text="包裹已到达上海转运中心"
        latest-time="12-18 10:20"
        company="顺丰速运"
        tracking-no="SF1234567890"
        @on-click="clicks++"
        @on-copy="copied = $event"
      />

      <text class="title">{{ t('logistics.demo.signed') }}</text>
      <see-logistics
        status="signed"
        latest-text="已签收，感谢使用"
        latest-time="12-18 15:02"
        company="顺丰速运"
        tracking-no="SF1234567890"
        @on-click="clicks++"
      />

      <text class="title">{{ t('logistics.demo.exception') }}</text>
      <see-logistics status="exception" latest-text="地址不详，派送失败" latest-time="12-18 16:40" @on-click="clicks++" />

      <text class="hint">{{ t('logistics.demo.clicked') }}: {{ clicks }} · {{ t('logistics.demo.copied') }}: {{ copied || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeLogistics')

const clicks = ref(0)
const copied = ref('')
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
