<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('submitBar.demo.basic') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('submitBar.demo.hint') }}</text>
      </view>
      <view class="spacer" />
    </view>

    <see-submit-bar :price="price" :tip="tip" :button-text="t('submitBar.demo.submit')" @on-submit="onSubmit" />
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/submitBar'

const { t } = useDemoI18n('navbar.seeSubmitBar', pageMessages)

const price = ref(128.5)
const tip = ref('')

const onSubmit = () => {
  tip.value = ''
  toast.success(t('submitBar.demo.toast'))
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-bottom-bar;
</style>
