<template>
  <view class="demo-pagination">
    <!-- 1. number 模式 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.number') }}</text>
      <see-pagination v-model="page1" :total="200" :page-size="10" mode="number" />
    </view>

    <!-- 2. button 模式 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.button') }}</text>
      <see-pagination v-model="page2" :total="100" :page-size="10" mode="button" />
    </view>

    <!-- 3. simple 模式 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.simple') }}</text>
      <see-pagination v-model="page3" :total="100" :page-size="10" mode="simple" />
    </view>

    <!-- 4. 显示总数 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.showTotal') }}</text>
      <see-pagination v-model="page4" :total="150" :page-size="10" :is-show-total="true" />
    </view>

    <!-- 5. 自定义文字 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.customText') }}</text>
      <see-pagination
        v-model="page5"
        :total="100"
        :page-size="10"
        :prev-text="t('pagination.demo.prevText')"
        :next-text="t('pagination.demo.nextText')"
      />
    </view>

    <!-- 6. 少量页码 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.fewPages') }}</text>
      <see-pagination v-model="page6" :total="30" :page-size="10" />
    </view>

    <!-- 7. 限制可见页码 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.maxPages') }}</text>
      <see-pagination v-model="page7" :total="500" :page-size="10" :max-pages="5" />
    </view>

    <!-- 8. 禁用 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.disabled') }}</text>
      <see-pagination v-model="page8" :total="100" :page-size="10" :is-disabled="true" />
    </view>

    <!-- 9. 每页条数 -->
    <view class="demo-section">
      <text class="demo-section__title">{{ t('pagination.demo.sizeChanger') }}</text>
      <see-pagination
        v-model="page9"
        :total="200"
        :page-size="pageSize"
        :is-show-size-changer="true"
        :page-size-options="[10, 20, 50]"
        @on-change="onPageChange"
      />
    </view>

    <!-- 底部占位 -->
    <view style="height: 100rpx" />
  </view>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/pagination'
import SeePagination from '@/uni_modules/see-u-ui/components/see-pagination/see-pagination.vue'

const { t } = useDemoI18n('navbar.seePagination', pageMessages)

const page1 = ref(1)
const page2 = ref(1)
const page3 = ref(1)
const page4 = ref(1)
const page5 = ref(1)
const page6 = ref(1)
const page7 = ref(1)
const page8 = ref(1)
const page9 = ref(1)
const pageSize = ref(10)

const onPageChange = (page: number, size: number) => {
  page9.value = page
  pageSize.value = size
}
</script>

<style lang="scss" scoped>
.demo-pagination {
  padding: 0 32rpx 40rpx;
  background: var(--see-bg-color);
  min-height: 100vh;
}

.demo-section {
  margin-bottom: 32rpx;

  &__title {
    display: block;
    padding: 24rpx 0;
    font-size: 28rpx;
    color: var(--see-tips-color);
    font-weight: 500;
  }
}
</style>
