<template>
  <see-config>
    <text class="title">{{ t('waterfall.demo.basic2col') }}</text>
    <view class="demo-content">
      <see-waterfall :list="basicList" @on-click="onClick" />
    </view>

    <text class="title">{{ t('waterfall.demo.threeColumns') }}</text>
    <view class="demo-content">
      <see-waterfall :list="basicList" :columns="3" gap="12rpx" />
    </view>

    <text class="title">{{ t('waterfall.demo.shortest') }}</text>
    <view class="demo-content">
      <see-waterfall :list="shortestList" distribute="shortest" :estimate-height="180" @on-click="onClick" />
    </view>

    <text class="title">{{ t('waterfall.demo.customSlot') }}</text>
    <view class="demo-content">
      <see-waterfall :list="basicList">
        <template #item="{ item }">
          <view class="custom-item">
            <image v-if="item.image" :src="item.image" class="custom-item__image" mode="widthFix" />
            <view class="custom-item__info">
              <text class="custom-item__title">{{ item.title }}</text>
              <text class="custom-item__desc">{{ t('waterfall.demo.customDesc') }}</text>
            </view>
          </view>
        </template>
      </see-waterfall>
    </view>

    <text class="title">{{ t('waterfall.demo.loadMore') }}</text>
    <view class="demo-content">
      <see-waterfall :list="moreList" has-more @on-load-more="onLoadMore" @on-click="onClick" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { WaterfallItem } from '@/uni_modules/see-u-ui/components/see-waterfall/type'

const { t } = useI18n()
useNavbarI18n('navbar.seeWaterfall')

const basicList: WaterfallItem[] = [
  { id: 1, title: t('waterfall.demo.item1'), image: 'https://picsum.photos/300/200?random=1', height: 200 },
  { id: 2, title: t('waterfall.demo.item2'), image: 'https://picsum.photos/300/300?random=2', height: 300 },
  { id: 3, title: t('waterfall.demo.item3'), image: 'https://picsum.photos/300/250?random=3', height: 250 },
  { id: 4, title: t('waterfall.demo.item4'), image: 'https://picsum.photos/300/350?random=4', height: 350 },
  { id: 5, title: t('waterfall.demo.item5'), image: 'https://picsum.photos/300/280?random=5', height: 280 },
  { id: 6, title: t('waterfall.demo.item6'), image: 'https://picsum.photos/300/320?random=6', height: 320 }
]

const shortestList: WaterfallItem[] = basicList.map((item) => ({ ...item }))

const moreList = ref<WaterfallItem[]>([...basicList])

function onClick(item: WaterfallItem, index: number) {
  uni.showToast({ title: String(index) + ': ' + String(item.title || item.id), icon: 'none' })
}

function onLoadMore() {
  const start = moreList.value.length
  const next: WaterfallItem[] = Array.from({ length: 4 }, (_, i) => {
    const id = start + i + 1
    const height = 180 + ((id * 37) % 160)
    return {
      id,
      title: t('waterfall.demo.itemMore', { n: id }),
      image: 'https://picsum.photos/300/' + height + '?random=' + id,
      height
    }
  })
  moreList.value = moreList.value.concat(next)
}
</script>

<style lang="scss" scoped>
.title {
  display: block;
  padding: 20rpx 30rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-content {
  padding: 0 30rpx 30rpx;
}

.custom-item {
  display: flex;
  flex-direction: column;
  border-radius: 12rpx;
  overflow: hidden;
  background-color: var(--see-bg-color);

  &__image {
    width: 100%;
    display: block;
  }

  &__info {
    padding: 16rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--see-main-color);
  }

  &__desc {
    font-size: 22rpx;
    color: var(--see-tips-color);
    margin-top: 8rpx;
  }
}
</style>
