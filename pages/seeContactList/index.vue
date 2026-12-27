<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('contactList.demo.basic') }}</text>
      <see-contact-list
        v-model="chosenId"
        :list="list"
        :add-text="t('contactList.demo.add')"
        :default-tag-text="t('contactList.demo.defaultTag')"
        @on-add="onAdd"
        @on-edit="onEdit"
        @on-select="onSelect"
      />
    </view>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/contactList'
import type { ContactListItem } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seeContactList', pageMessages)

const chosenId = ref<string | number>(1)

const list = ref<ContactListItem[]>([
  { id: 1, name: '张三', tel: '13000000000', isDefault: true },
  { id: 2, name: '李四', tel: '13100000000' },
  { id: 3, name: '王五', tel: '13200000000' }
])

const onAdd = () => toast.show({ message: t('contactList.demo.toastAdd') })
const onEdit = (item: ContactListItem) => toast.show({ message: t('contactList.demo.toastEdit') + item.name })
const onSelect = (item: ContactListItem) => toast.success(t('contactList.demo.toastSelect') + item.name)
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0 160rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 8rpx 24rpx 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
</style>
