<template>
  <see-config>
    <view class="demo-city-locate">
      <view class="demo-city-locate__toolbar">
        <text class="demo-city-locate__title">{{ t('cityLocate.demo.modes') }}</text>
        <view class="demo-city-locate__chips">
          <view
            v-for="mode in modes"
            :key="mode.id"
            class="demo-city-locate__chip"
            :class="{ 'demo-city-locate__chip--active': activeMode === mode.id }"
            @tap="activeMode = mode.id"
          >
            <text class="demo-city-locate__chip-text">{{ mode.label }}</text>
          </view>
        </view>
        <text class="demo-city-locate__hint">{{ currentHint }}</text>
      </view>

      <see-city-locate
        :is-show-search="currentConfig.isShowSearch"
        :is-show-location="currentConfig.isShowLocation"
        :is-show-history="currentConfig.isShowHistory"
        :hot-cities="currentConfig.hotCities"
        :search-placeholder="t('cityLocate.demo.searchCity')"
        @on-select="onSelect"
        @on-locate="onLocate"
        @on-locate-error="onLocateError"
      />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/cityLocate'
import SeeCityLocate from '@/uni_modules/see-u-ui/components/see-city-locate/see-city-locate.vue'
import type { CityInfo } from '@/uni_modules/see-u-ui/components/see-city-locate/type'

const { t } = useDemoI18n('navbar.seeCityLocate', pageMessages)

type ModeId = 'full' | 'noSearch' | 'noLocate' | 'noHistory' | 'customHot'

const activeMode = ref<ModeId>('full')

const customHotCities: CityInfo[] = [
  { id: 'beijing', name: '北京', nameEn: 'Beijing', pinyin: 'beijing', firstLetter: 'B', level: 'city', hot: true },
  { id: 'shanghai', name: '上海', nameEn: 'Shanghai', pinyin: 'shanghai', firstLetter: 'S', level: 'city', hot: true },
  { id: 'guangzhou', name: '广州', nameEn: 'Guangzhou', pinyin: 'guangzhou', firstLetter: 'G', level: 'city', hot: true },
  { id: 'shenzhen', name: '深圳', nameEn: 'Shenzhen', pinyin: 'shenzhen', firstLetter: 'S', level: 'city', hot: true }
]

const modes = computed(() => [
  { id: 'full' as const, label: t('cityLocate.demo.modeFull') },
  { id: 'noSearch' as const, label: t('cityLocate.demo.modeNoSearch') },
  { id: 'noLocate' as const, label: t('cityLocate.demo.modeNoLocate') },
  { id: 'noHistory' as const, label: t('cityLocate.demo.modeNoHistory') },
  { id: 'customHot' as const, label: t('cityLocate.demo.modeCustomHot') }
])

const currentConfig = computed(() => {
  switch (activeMode.value) {
    case 'noSearch':
      return { isShowSearch: false, isShowLocation: true, isShowHistory: true, hotCities: undefined as CityInfo[] | undefined }
    case 'noLocate':
      return { isShowSearch: true, isShowLocation: false, isShowHistory: true, hotCities: undefined }
    case 'noHistory':
      return { isShowSearch: true, isShowLocation: true, isShowHistory: false, hotCities: undefined }
    case 'customHot':
      return { isShowSearch: true, isShowLocation: true, isShowHistory: true, hotCities: customHotCities }
    default:
      return { isShowSearch: true, isShowLocation: true, isShowHistory: true, hotCities: undefined }
  }
})

const currentHint = computed(() => {
  switch (activeMode.value) {
    case 'noSearch':
      return t('cityLocate.demo.hintNoSearch')
    case 'noLocate':
      return t('cityLocate.demo.hintNoLocate')
    case 'noHistory':
      return t('cityLocate.demo.hintNoHistory')
    case 'customHot':
      return t('cityLocate.demo.hintCustomHot')
    default:
      return t('cityLocate.demo.hintFull')
  }
})

const onSelect = (city: CityInfo) => {
  uni.showToast({ title: t('cityLocate.demo.selected', { name: city.name }), icon: 'none' })
}

const onLocate = (city: CityInfo) => {
  uni.showToast({ title: t('cityLocate.demo.located', { name: city.name }), icon: 'none' })
}

const onLocateError = (error: string) => {
  uni.showToast({ title: t('cityLocate.demo.locateError', { error }), icon: 'none' })
}
</script>

<style lang="scss" scoped>
.demo-city-locate {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--see-bg-color);
}

.demo-city-locate__toolbar {
  padding: 20rpx 24rpx 12rpx;
  background: var(--see-bg-color);
  border-bottom: 1px solid var(--see-border-color);
}

.demo-city-locate__title {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: var(--see-tips-color);
}

.demo-city-locate__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.demo-city-locate__chip {
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  background: var(--see-bg-color-grey, #f5f5f5);
  border: 1px solid var(--see-border-color);
}

.demo-city-locate__chip--active {
  background: var(--see-primary, #3c9cff);
  border-color: var(--see-primary, #3c9cff);
}

.demo-city-locate__chip-text {
  font-size: 24rpx;
  color: var(--see-main-color);
}

.demo-city-locate__chip--active .demo-city-locate__chip-text {
  color: var(--see-dark-text, #fff);
}

.demo-city-locate__hint {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: var(--see-tips-color);
}
</style>
