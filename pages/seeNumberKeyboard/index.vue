<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('numberKeyboard.demo.basic') }}</text>
      <view class="card">
        <text class="hint">{{ t('numberKeyboard.demo.value') }}: {{ value1 || '-' }}</text>
        <see-button size="small" @click="show1 = true">Open</see-button>
      </view>

      <text class="title">{{ t('numberKeyboard.demo.decimal') }}</text>
      <view class="card">
        <text class="hint">{{ t('numberKeyboard.demo.value') }}: {{ value2 || '-' }}</text>
        <see-button size="small" @click="show2 = true">Open</see-button>
      </view>

      <text class="title">{{ t('numberKeyboard.demo.idcard') }}</text>
      <view class="card">
        <text class="hint">{{ t('numberKeyboard.demo.value') }}: {{ value3 || '-' }}</text>
        <see-button size="small" @click="show3 = true">Open</see-button>
      </view>

      <text class="title">{{ t('numberKeyboard.demo.custom') }}</text>
      <view class="card">
        <text class="hint">{{ t('numberKeyboard.demo.value') }}: {{ value4 || '-' }}</text>
        <see-button size="small" @click="show4 = true">Open</see-button>
      </view>

      <see-number-keyboard v-model:show="show1" v-model="value1" title="输入金额" :max-length="12" />
      <see-number-keyboard v-model:show="show2" v-model="value2" mode="decimal" is-random />
      <see-number-keyboard v-model:show="show3" v-model="value3" mode="idcard" :max-length="18" />
      <see-number-keyboard v-model:show="show4" v-model="value4" mode="custom" extra-key="." extra-key-value="." title="自定义键盘" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/numberKeyboard'

const { t } = useDemoI18n('navbar.seeNumberKeyboard', pageMessages)

const show1 = ref(false)
const show2 = ref(false)
const show3 = ref(false)
const show4 = ref(false)
const value1 = ref('')
const value2 = ref('')
const value3 = ref('')
const value4 = ref('')
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-form-page;
</style>
