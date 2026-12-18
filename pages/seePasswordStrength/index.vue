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
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { PasswordStrengthLevel } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seePasswordStrength')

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
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 24rpx;
  border: 1px solid var(--see-border-four-color);
  border-radius: 16rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.hint {
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
