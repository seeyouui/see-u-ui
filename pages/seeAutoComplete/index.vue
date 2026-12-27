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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/autoComplete'
import type { AutoCompleteOption } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seeAutoComplete', pageMessages)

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
@import '../_demo.scss';

@include demo-form-page;
</style>
