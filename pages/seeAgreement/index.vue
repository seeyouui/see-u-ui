<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('agreement.demo.basic') }}</text>
      <see-agreement v-model="agreed" :links="links" @on-link-click="lastLink = $event.text" />

      <text class="title">{{ t('agreement.demo.shake') }}</text>
      <see-agreement ref="agreeRef" v-model="agreed2" :links="links" />
      <see-button size="small" @click="onSubmit">{{ t('agreement.demo.submit') }}</see-button>

      <text class="hint">{{ t('agreement.demo.state') }}: {{ agreed }} / {{ agreed2 }} · {{ t('agreement.demo.link') }}: {{ lastLink || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/agreement'

const { t } = useDemoI18n('navbar.seeAgreement', pageMessages)

const agreed = ref(false)
const agreed2 = ref(false)
const lastLink = ref('')
const agreeRef = ref<{ shake: () => void } | null>(null)

const links = computed(() => [{ text: t('agreement.demo.terms') }, { text: t('agreement.demo.privacy') }])

const onSubmit = () => {
  if (!agreed2.value) agreeRef.value?.shake()
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page(12rpx);
@include demo-hint;
</style>
