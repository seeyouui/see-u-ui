<template>
  <see-config>
    <view class="container">
      <text class="title">{{ t('contactEdit.demo.basic') }}</text>
      <view class="content">
        <see-contact-edit v-model="basic" @on-save="onSave" @on-validate-error="onError" />
        <text class="result">{{ t('contactEdit.demo.saved') }}{{ lastSaved }}</text>
      </view>
      <text class="title">{{ t('contactEdit.demo.withDelete') }}</text>
      <view class="content">
        <see-contact-edit v-model="withDelete" is-show-delete @on-save="onSave" @on-delete="onDelete" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { ContactEditInfo } from '../../uni_modules/see-u-ui/components/see-contact-edit/type'

const { t } = useI18n()
useNavbarI18n('navbar.seeContactEdit')

const basic = ref<ContactEditInfo>({ name: '张三', tel: '13800138000', isDefault: true })
const withDelete = ref<ContactEditInfo>({ id: 1, name: '李四', tel: '13900139000' })
const lastSaved = ref('')

const onSave = (val: ContactEditInfo) => {
  lastSaved.value = JSON.stringify(val)
}
const onDelete = () => {
  withDelete.value = { name: '', tel: '' }
}
const onError = (msg: string) => {
  console.log(msg)
}
</script>

<style lang="scss" scoped>
.container {
  width: 100vw;
  overflow: hidden;
  padding: 12px;
  box-sizing: border-box;
  .title {
    font-size: 18px;
    color: #999;
  }
  .content {
    margin-top: 12px;
    margin-bottom: 24px;
  }
  .result {
    display: block;
    margin-top: 12px;
    font-size: 13px;
    color: #999;
    word-break: break-all;
  }
}
</style>
