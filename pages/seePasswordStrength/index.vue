<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('passwordStrength.demo.basic') }}</text>
      <view class="card">
        <see-input v-model="pwd1" type="password" placeholder="输入密码" is-clearable />
        <see-password-strength :password="pwd1" @on-change="onChange" />
        <text class="hint">{{ t('passwordStrength.demo.level') }}: {{ level1 }} / score {{ score1 }}</text>
      </view>

      <text class="title">{{ t('passwordStrength.demo.custom') }}</text>
      <view class="card">
        <see-input v-model="pwd2" type="password" placeholder="自定义等级文案" />
        <see-password-strength :password="pwd2" :labels="['较差', '一般', '不错', '优秀']" :bar-height="6" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/passwordStrength'
import type { PasswordStrengthLevel } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seePasswordStrength', pageMessages)

const pwd1 = ref('')
const pwd2 = ref('Abc123!')
const level1 = ref<PasswordStrengthLevel>(0)
const score1 = ref(0)

const onChange = (level: PasswordStrengthLevel, score: number) => {
  level1.value = level
  score1.value = score
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-form-page;
</style>
