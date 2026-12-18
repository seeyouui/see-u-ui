<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('autoComplete.demo.basic') }}</text>
      <view class="card">
        <see-auto-complete v-model="val1" :options="staticOptions" is-clearable @on-select="onSelect" />
        <text class="hint">{{ t('autoComplete.demo.selected') }}: {{ val1 || '-' }}</text>
      </view>

      <text class="title">{{ t('autoComplete.demo.async') }}</text>
      <view class="card">
        <see-auto-complete v-model="val2" :fetch-suggestions="fetchRemote" :debounce="200" is-clearable />
      </view>

      <text class="title">{{ t('autoComplete.demo.disabled') }}</text>
      <view class="card">
        <see-auto-complete model-value="Readonly" is-readonly />
        <see-auto-complete model-value="Disabled" is-disabled />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { AutoCompleteOption } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeAutoComplete')

const val1 = ref('')
const val2 = ref('')

const staticOptions: AutoCompleteOption[] = [
  { value: 'Vue 3', description: 'Progressive JavaScript Framework' },
  { value: 'TypeScript', description: 'Typed JavaScript at Any Scale' },
  { value: 'uni-app', description: 'Cross-platform Vue Framework' },
  { value: 'Vite', description: 'Next Generation Frontend Tooling' }
]

const fetchRemote = (query: string) =>
  new Promise<AutoCompleteOption[]>((resolve) => {
    setTimeout(() => {
      const q = query.trim().toLowerCase()
      resolve(staticOptions.filter((item) => item.value.toLowerCase().includes(q)))
    }, 120)
  })

const onSelect = (opt: AutoCompleteOption) => {
  val1.value = opt.value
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
