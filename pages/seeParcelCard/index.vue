<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('parcelCard.demo.basic') }}</text>
      <see-parcel-card
        courier="顺丰速运"
        tracking-no="SF1234567890123"
        pickup-code="8-2-1605"
        location="1 号楼大厅 A 柜 12 格"
        recipient="张三"
        arrival-time="2026-12-25 10:20"
        overdue-time="2026-12-27 10:20"
        status="arrived"
        @on-show-code="onStatus('showCode', $event)"
        @on-pickup="onStatus('pickup', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('parcelCard.demo.inTransit') }}</text>
      <see-parcel-card courier="中通快递" tracking-no="ZT9876543210987" recipient="李四" status="inTransit" @on-track="onStatus('track', $event)" />

      <text class="title">{{ t('parcelCard.demo.overdue') }}</text>
      <see-parcel-card
        courier="圆通速递"
        tracking-no="YT5566778899001"
        pickup-code="3-5-0812"
        location="菜鸟驿站 · 南门店 3 号架"
        recipient="王五"
        arrival-time="2026-12-21 18:05"
        overdue-time="2026-12-23 18:05"
        status="overdue"
        @on-show-code="onStatus('showCode', $event)"
        @on-pickup="onStatus('pickup', $event)"
      />

      <text class="title">{{ t('parcelCard.demo.states') }}</text>
      <see-parcel-card
        courier="京东物流"
        tracking-no="JD0011223344556"
        location="2 号楼快递柜 B 柜 03 格"
        recipient="赵六"
        arrival-time="2026-12-24 09:30"
        status="pickedUp"
        @on-detail="onStatus('detail', $event)"
      />
      <view class="gap" />
      <see-parcel-card courier="韵达快递" tracking-no="YD6677889900112" recipient="孙七" status="returned" @on-detail="onStatus('detail', $event)" />

      <text class="title">{{ t('parcelCard.demo.disabled') }}</text>
      <see-parcel-card
        courier="顺丰速运"
        tracking-no="SF1234567890124"
        pickup-code="8-2-1606"
        location="1 号楼大厅 A 柜 13 格"
        status="arrived"
        is-disabled
      />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/parcelCard'

const { t } = useDemoI18n('navbar.seeParcelCard', pageMessages)

const last = ref('')

const onStatus = (action: string, status: string) => {
  last.value = action + ' ' + status
}

const onCopy = (no: string) => {
  last.value = 'copy ' + no
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list;
</style>
