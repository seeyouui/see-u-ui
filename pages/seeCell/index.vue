<template>
  <see-config>
    <view class="demo-cell">
      <see-cell-group :title="t('cell.demo.basic')">
        <see-cell :title="t('cell.demo.title')" :value="t('cell.demo.content')" />
        <see-cell :title="t('cell.demo.title')" :value="t('cell.demo.withArrow')" is-link />
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.withIcon')" is-inset>
        <see-cell :title="t('cell.demo.settings')" icon="⚙️" :value="t('cell.demo.enter')" is-link />
        <see-cell :title="t('cell.demo.message')" icon="🔔" value="99+" />
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.withLabel')">
        <see-cell :title="t('cell.demo.title')" :label="t('cell.demo.labelText')" :value="t('cell.demo.content')" />
        <see-cell :title="t('cell.demo.title')" :label="t('cell.demo.longLabel')" is-link />
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.required')" is-inset>
        <see-cell :title="t('cell.demo.username')" :value="t('cell.demo.placeholder')" is-required />
        <see-cell :title="t('cell.demo.phone')" :value="t('cell.demo.placeholder')" is-required is-link />
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.navigate')">
        <see-cell :title="t('cell.demo.profile')" is-link to="/pages/index/index" />
        <see-cell :title="t('cell.demo.systemSettings')" icon="⚙️" is-link to="/pages/index/index" />
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.customSlot')" is-inset>
        <see-cell :title="t('cell.demo.avatar')">
          <template #right>
            <view class="demo-cell__avatar" />
          </template>
        </see-cell>
        <see-cell>
          <template #title>
            <text class="demo-cell__custom-title">{{ t('cell.demo.customTitle') }}</text>
          </template>
          <template #value>
            <text class="demo-cell__custom-value">{{ t('cell.demo.customValue') }}</text>
          </template>
        </see-cell>
        <see-cell :title="t('cell.demo.customIcon')">
          <template #icon>
            <view class="demo-cell__icon-box" />
          </template>
        </see-cell>
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.noBorder')" :border="false">
        <see-cell :title="t('cell.demo.noBottomBorder')" :value="t('cell.demo.content')" :border="false" />
        <see-cell :title="t('cell.demo.noBottomBorder')" :value="t('cell.demo.content')" :border="false" />
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.centerAlign')" is-inset>
        <see-cell :title="t('cell.demo.centerDisplay')" :value="t('cell.demo.content')" is-center />
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.clickEffect')">
        <see-cell :title="t('cell.demo.bgFeedback')" :value="t('cell.demo.clickMe')" click-effect="background" @on-click="onCellClick" />
        <see-cell :title="t('cell.demo.opacityFeedback')" :value="t('cell.demo.clickMe')" click-effect="opacity" @on-click="onCellClick" />
        <see-cell :title="t('cell.demo.noFeedback')" :value="t('cell.demo.clickMe')" click-effect="none" @on-click="onCellClick" />
      </see-cell-group>

      <see-cell-group :title="t('cell.demo.customHeight')" is-inset>
        <see-cell :title="t('cell.demo.title')" :value="t('cell.demo.customHeightVal')" height="120rpx" />
        <see-cell :title="t('cell.demo.titleWidth')" :value="t('cell.demo.content')" title-width="200rpx" />
      </see-cell-group>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/cell'
const { t } = useDemoI18n('navbar.seeCell', pageMessages)

const onCellClick = () => {
  uni.showToast({ title: t('cell.demo.clicked'), icon: 'none' })
}
</script>

<style lang="scss" scoped>
.demo-cell {
  min-height: 100vh;
  padding: 8rpx 0 48rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);

  &__avatar {
    width: 60rpx;
    height: 60rpx;
    background: #eee;
    border-radius: 50%;
  }

  &__icon-box {
    width: 40rpx;
    height: 40rpx;
    background: var(--see-primary);
    border-radius: 8rpx;
  }

  &__custom-title {
    color: var(--see-success);
    font-weight: bold;
  }

  &__custom-value {
    color: var(--see-error);
  }
}
</style>
