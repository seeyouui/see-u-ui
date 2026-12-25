<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('prescriptionCard.demo.basic') }}</text>
      <see-prescription-card
        title="上呼吸道感染"
        department="呼吸内科"
        prescription-no="RX20261225001"
        patient-name="张三"
        doctor-name="李医生"
        issue-date="2026-12-25"
        expiry-date="2026-12-28"
        medication-summary="阿莫西林胶囊 等"
        :item-count="3"
        :amount="86.5"
        status="approved"
        @on-dispense="onStatus('dispense', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('prescriptionCard.demo.pending') }}</text>
      <see-prescription-card
        title="慢性胃炎"
        department="消化内科"
        prescription-no="RX20261225002"
        patient-name="张三"
        doctor-name="赵医生"
        issue-date="2026-12-25"
        medication-summary="奥美拉唑肠溶胶囊"
        item-count="2"
        amount="45"
        status="pending"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-prescription-card
        title="过敏性鼻炎"
        department="耳鼻喉科"
        prescription-no="RX20261224005"
        patient-name="张三"
        doctor-name="孙医生"
        issue-date="2026-12-24"
        medication-summary="氯雷他定片"
        :item-count="1"
        amount="医保结算"
        status="rejected"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('prescriptionCard.demo.states') }}</text>
      <see-prescription-card
        title="高血压复诊"
        department="心血管内科"
        prescription-no="RX20261220008"
        patient-name="张三"
        doctor-name="王医生"
        issue-date="2026-12-20"
        expiry-date="2026-12-23"
        medication-summary="硝苯地平缓释片"
        :item-count="1"
        :amount="32"
        status="dispensed"
        @on-reorder="onStatus('reorder', $event)"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-prescription-card
        title="急性支气管炎"
        department="呼吸内科"
        prescription-no="RX20261210003"
        patient-name="张三"
        doctor-name="李医生"
        issue-date="2026-12-10"
        expiry-date="2026-12-13"
        medication-summary="头孢克肟分散片 等"
        :item-count="2.8"
        :amount="58"
        status="expired"
        @on-reorder="onStatus('reorder', $event)"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('prescriptionCard.demo.disabled') }}</text>
      <see-prescription-card
        title="上呼吸道感染"
        department="呼吸内科"
        prescription-no="RX20261225001"
        patient-name="张三"
        :item-count="3"
        :amount="86.5"
        status="approved"
        is-disabled
      />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seePrescriptionCard')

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
