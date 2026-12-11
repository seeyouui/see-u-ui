<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('contactCard.demo.add') }}</text>
      <see-contact-card type="add" :add-text="t('contactCard.demo.add')" @on-click="onAdd" />

      <text class="title">{{ t('contactCard.demo.edit') }}</text>
      <see-contact-card type="edit" name="张三" tel="13000000000" @on-click="onEdit" />

      <text class="title">{{ t('contactCard.demo.readonly') }}</text>
      <see-contact-card type="edit" name="李四" tel="13100000000" :editable="false" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeContactCard')

const onAdd = () => toast.show({ message: t('contactCard.demo.toastAdd') })
const onEdit = () => toast.show({ message: t('contactCard.demo.toastEdit') })
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0 80rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 24rpx 24rpx 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
</style>
