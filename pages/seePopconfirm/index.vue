<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('popconfirm.demo.basic') }}</text>
      <view class="row">
        <see-popconfirm v-model:show="showBasic" :content="t('popconfirm.demo.basicContent')" @on-confirm="onConfirm" @on-cancel="onCancel">
          <see-button :title="t('popconfirm.demo.deleteBtn')" type="error" />
        </see-popconfirm>
      </view>

      <text class="title">{{ t('popconfirm.demo.danger') }}</text>
      <view class="row">
        <see-popconfirm
          v-model:show="showDanger"
          :title="t('popconfirm.demo.dangerTitle')"
          :content="t('popconfirm.demo.dangerContent')"
          confirm-type="danger"
          :confirm-text="t('popconfirm.demo.dangerConfirm')"
          @on-confirm="onConfirm"
        >
          <see-button :title="t('popconfirm.demo.deleteBtn')" type="error" size="small" />
        </see-popconfirm>
      </view>

      <text class="title">{{ t('popconfirm.demo.position') }}</text>
      <view class="row row--wrap">
        <see-popconfirm v-model:show="showTop" position="top" :content="t('popconfirm.demo.posContent')" @on-confirm="onConfirm">
          <see-button :title="t('popconfirm.demo.top')" type="primary" size="small" />
        </see-popconfirm>
        <see-popconfirm v-model:show="showBottom" position="bottom" :content="t('popconfirm.demo.posContent')" @on-confirm="onConfirm">
          <see-button :title="t('popconfirm.demo.bottom')" type="primary" size="small" />
        </see-popconfirm>
        <see-popconfirm v-model:show="showLeft" position="left" :content="t('popconfirm.demo.posContent')" @on-confirm="onConfirm">
          <see-button :title="t('popconfirm.demo.left')" type="primary" size="small" />
        </see-popconfirm>
        <see-popconfirm v-model:show="showRight" position="right" :content="t('popconfirm.demo.posContent')" @on-confirm="onConfirm">
          <see-button :title="t('popconfirm.demo.right')" type="primary" size="small" />
        </see-popconfirm>
      </view>

      <text class="title">{{ t('popconfirm.demo.noIcon') }}</text>
      <view class="row">
        <see-popconfirm v-model:show="showNoIcon" :is-show-icon="false" :content="t('popconfirm.demo.noIconContent')" @on-confirm="onConfirm">
          <see-button :title="t('popconfirm.demo.submitBtn')" type="primary" />
        </see-popconfirm>
      </view>

      <text class="title">{{ t('popconfirm.demo.slot') }}</text>
      <view class="row">
        <see-popconfirm v-model:show="showSlot" confirm-type="warning" @on-confirm="onConfirm">
          <see-button :title="t('popconfirm.demo.submitBtn')" type="warning" size="small" />
          <template #content>
            <text class="slot-text">{{ t('popconfirm.demo.slotContent') }}</text>
          </template>
        </see-popconfirm>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/popconfirm'

const { t } = useDemoI18n('navbar.seePopconfirm', pageMessages)

const showBasic = ref(false)
const showDanger = ref(false)
const showTop = ref(false)
const showBottom = ref(false)
const showLeft = ref(false)
const showRight = ref(false)
const showNoIcon = ref(false)
const showSlot = ref(false)

const onConfirm = () => {
  uni.showToast({ title: t('popconfirm.demo.toastConfirm'), icon: 'none' })
}

const onCancel = () => {
  uni.showToast({ title: t('popconfirm.demo.toastCancel'), icon: 'none' })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 24rpx 80rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 8rpx 0 16rpx;
}
.row--wrap {
  flex-wrap: wrap;
}
.slot-text {
  font-size: 28rpx;
  color: var(--see-content-color);
  line-height: 1.5;
}
</style>
