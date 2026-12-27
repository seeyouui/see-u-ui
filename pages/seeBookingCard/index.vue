<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('bookingCard.demo.basic') }}</text>
      <see-booking-card
        title="精致洗剪吹"
        subtitle="静安旗舰店"
        date-text="2026-12-26"
        time-text="14:00-15:00"
        location="上海市静安区南京西路 100 号"
        contact="张三 138****0000"
        :people="2"
        booking-no="BK20261226001"
        status="confirmed"
        @on-cancel="last = 'cancel'"
        @on-detail="last = 'detail'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('bookingCard.demo.pending') }}</text>
      <see-booking-card
        title="羽毛球场地 3 号场"
        date-text="2026-12-27"
        time-text="19:00-20:00"
        location="市民体育中心 2 楼"
        :people="4"
        status="pending"
      />

      <text class="title">{{ t('bookingCard.demo.states') }}</text>
      <see-booking-card title="肩颈按摩 60 分钟" date-text="2026-12-20" time-text="10:00-11:00" status="completed" />
      <view class="gap" />
      <see-booking-card title="口腔检查" date-text="2026-12-18" time-text="09:30-10:00" status="cancelled" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/bookingCard'

const { t } = useDemoI18n('navbar.seeBookingCard', pageMessages)

const last = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
