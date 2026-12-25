<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('clinicCard.demo.basic') }}</text>
      <see-clinic-card
        hospital="市第一人民医院"
        department="心血管内科"
        doctor-name="王医生"
        doctor-title="主任医师"
        queue-no="A012"
        patient-name="张三"
        appointment-time="2026-12-26 09:30"
        room="门诊楼 3F 305"
        :fee="25"
        status="booked"
        @on-cancel="onStatus('cancel', $event)"
        @on-check-in="onStatus('checkIn', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('clinicCard.demo.waiting') }}</text>
      <see-clinic-card
        hospital="市第一人民医院"
        department="呼吸内科"
        doctor-name="李医生"
        doctor-title="副主任医师"
        queue-no="B007"
        patient-name="张三"
        appointment-time="2026-12-25 10:00"
        room="门诊楼 2F 210"
        fee="12.5"
        status="waiting"
        @on-view-queue="onStatus('viewQueue', $event)"
      />
      <view class="gap" />
      <see-clinic-card
        hospital="市第一人民医院"
        department="呼吸内科"
        doctor-name="李医生"
        doctor-title="副主任医师"
        queue-no="B007"
        patient-name="张三"
        room="门诊楼 2F 210"
        status="inProgress"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('clinicCard.demo.states') }}</text>
      <see-clinic-card
        hospital="市中医院"
        department="针灸科"
        doctor-name="赵医生"
        doctor-title="主治医师"
        queue-no="C021"
        patient-name="张三"
        appointment-time="2026-12-20 14:00"
        fee="医保结算"
        status="completed"
        @on-rebook="onStatus('rebook', $event)"
        @on-report="onStatus('report', $event)"
      />
      <view class="gap" />
      <see-clinic-card
        hospital="市中医院"
        department="骨科"
        doctor-name="孙医生"
        queue-no="D003"
        patient-name="张三"
        appointment-time="2026-12-22 15:30"
        :fee="15"
        status="canceled"
        @on-detail="onStatus('detail', $event)"
        @on-rebook="onStatus('rebook', $event)"
      />
      <view class="gap" />
      <see-clinic-card
        hospital="市第一人民医院"
        department="眼科"
        doctor-name="周医生"
        doctor-title="主任医师"
        queue-no="E015"
        patient-name="张三"
        appointment-time="2026-12-23 08:30"
        :fee="20"
        status="missed"
        @on-detail="onStatus('detail', $event)"
        @on-rebook="onStatus('rebook', $event)"
      />

      <text class="title">{{ t('clinicCard.demo.disabled') }}</text>
      <see-clinic-card
        hospital="市第一人民医院"
        department="心血管内科"
        doctor-name="王医生"
        queue-no="A012"
        patient-name="张三"
        :fee="25"
        status="booked"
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
useNavbarI18n('navbar.seeClinicCard')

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
