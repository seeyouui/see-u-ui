<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('contactEdit.demo.basic') }}</text>
      <view class="content">
        <see-contact-edit v-model="basic" @on-save="onSave" @on-validate-error="onError" />
        <text class="result">{{ t('contactEdit.demo.saved') }}{{ lastSaved }}</text>
      </view>
      <text class="title">{{ t('contactEdit.demo.withDelete') }}</text>
      <view class="content">
        <see-contact-edit v-model="withDelete" is-show-delete @on-save="onSave" @on-delete="onDelete" @on-validate-error="onError" />
      </view>
    </view>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/contactEdit'
import type { ContactEditInfo } from '@/uni_modules/see-u-ui/components/see-contact-edit/type'

const { t } = useDemoI18n('navbar.seeContactEdit', pageMessages)

const basic = ref<ContactEditInfo>({ name: '张三', tel: '13800138000', isDefault: true })
const withDelete = ref<ContactEditInfo>({ id: 1, name: '李四', tel: '13900139000' })
const lastSaved = ref('')

const onSave = (val: ContactEditInfo) => {
  lastSaved.value = JSON.stringify(val)
  toast.success(t('contactEdit.demo.toastSaved'))
}
const onDelete = () => {
  withDelete.value = { name: '', tel: '' }
  toast.show({ message: t('contactEdit.demo.toastDeleted') })
}
const onError = (msg: string) => {
  toast.show({ message: t('contactEdit.demo.toastError') + msg })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 12rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.content {
  margin-bottom: 32rpx;
  overflow: hidden;
  border-radius: 16rpx;
  background: var(--see-bg-color-secondary, #fff);
}
.result {
  display: block;
  padding: 16rpx 24rpx 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
  word-break: break-all;
}
</style>
