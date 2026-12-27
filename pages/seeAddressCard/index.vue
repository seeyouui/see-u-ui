<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('addressCard.demo.basic') }}</text>
      <see-address-card
        :name="t('addressCard.demo.name')"
        phone="138****0000"
        :address="t('addressCard.demo.address')"
        is-default
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('addressCard.demo.edit') }}</text>
      <see-address-card
        :name="t('addressCard.demo.name')"
        phone="138****0000"
        :address="t('addressCard.demo.address')"
        :tag="t('addressCard.demo.tag')"
        is-editable
        :is-arrow="false"
        @on-edit="last = 'edit'"
      />

      <text class="title">{{ t('addressCard.demo.empty') }}</text>
      <see-address-card @on-click="last = 'select'" />

      <text class="hint">{{ t('addressCard.demo.last') }}: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/addressCard'

const { t } = useDemoI18n('navbar.seeAddressCard', pageMessages)

const last = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-card-list($with-gap: false);
</style>
