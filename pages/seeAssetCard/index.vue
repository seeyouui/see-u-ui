<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('assetCard.demo.basic') }}</text>
      <see-asset-card
        name="MacBook Pro 14"
        asset-code="ZC202612250001"
        category="电子设备"
        model="M4 Pro / 24GB"
        custodian="张三"
        department="研发部"
        location="总部大楼 3F-A12"
        purchase-date="2026-03-18"
        :value="16999"
        status="inUse"
        @on-return="onStatus('return', $event)"
        @on-repair="onStatus('repair', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('assetCard.demo.idle') }}</text>
      <see-asset-card
        name="便携投影仪"
        asset-code="ZC202612250002"
        category="会议设备"
        model="XGIMI H6"
        department="行政部"
        location="仓库 B-02"
        purchase-date="2025-11-02"
        :value="3999"
        status="idle"
        @on-borrow="last = 'borrow'"
        @on-claim="last = 'claim'"
      />

      <text class="title">{{ t('assetCard.demo.lentOut') }}</text>
      <see-asset-card
        name="单反相机"
        asset-code="ZC202612250003"
        category="影像设备"
        model="Sony A7 IV"
        custodian="李四"
        department="市场部"
        location="市场部 工位 12"
        purchase-date="2025-06-20"
        value="18,499"
        status="lentOut"
        @on-return="onStatus('return', $event)"
        @on-repair="onStatus('repair', $event)"
      />

      <text class="title">{{ t('assetCard.demo.states') }}</text>
      <see-asset-card
        name="激光打印机"
        asset-code="ZC202612250004"
        category="办公设备"
        custodian="王五"
        department="行政部"
        location="维修间"
        :value="2599.5"
        status="maintenance"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-asset-card
        name="台式电脑"
        asset-code="ZC202612250005"
        category="电子设备"
        department="财务部"
        location="报废库"
        purchase-date="2019-01-10"
        value="¥4,200.00"
        status="scrapped"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('assetCard.demo.disabled') }}</text>
      <see-asset-card name="便携投影仪" asset-code="ZC202612250006" category="会议设备" location="仓库 B-02" status="idle" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeAssetCard')

const last = ref('')

const onStatus = (action: string, status: string) => {
  last.value = action + ' ' + status
}

const onCopy = (code: string) => {
  last.value = 'copy ' + code
}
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
