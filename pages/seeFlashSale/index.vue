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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/flashSale'

const { t } = useDemoI18n('navbar.seeFlashSale', pageMessages)

const last = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
