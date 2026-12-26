<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('contactCard.demo.add') }}</text>
      <see-contact-card type="add" :add-text="t('contactCard.demo.add')" @on-click="openAdd" />

      <text class="title">{{ t('contactCard.demo.edit') }}</text>
      <see-contact-card type="edit" :name="contact.name" :tel="contact.tel" @on-click="openEdit" />

      <text class="title">{{ t('contactCard.demo.readonly') }}</text>
      <see-contact-card type="edit" name="李四" tel="13100000000" :editable="false" />

      <text class="title">{{ t('contactCard.demo.linked') }}</text>
      <see-contact-card type="edit" :name="contact.name" :tel="contact.tel" @on-click="openEdit" />
    </view>

    <see-popup v-model:show="showEdit" position="bottom" :title="t('contactCard.demo.editTitle')" is-show-header is-show-close-btn>
      <view class="edit-wrap">
        <see-contact-edit v-model="draft" @on-save="onSave" />
      </view>
    </see-popup>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'
import type { ContactEditInfo } from '@/uni_modules/see-u-ui/components/see-contact-edit/type'

const { t } = useI18n()
useNavbarI18n('navbar.seeContactCard')

const showEdit = ref(false)
const contact = ref<ContactEditInfo>({ name: '张三', tel: '13000000000', isDefault: true })
const draft = ref<ContactEditInfo>({ ...contact.value })

const openAdd = () => {
  draft.value = { name: '', tel: '', isDefault: false }
  showEdit.value = true
}

const openEdit = () => {
  draft.value = { ...contact.value }
  showEdit.value = true
}

const onSave = (val: ContactEditInfo) => {
  contact.value = { ...val }
  showEdit.value = false
  toast.success(t('contactCard.demo.toastSaved'))
}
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
.edit-wrap {
  padding: 8rpx 0 32rpx;
  max-height: 70vh;
  overflow: auto;
}
</style>
