<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('addressList.demo.basic') }}</text>
      <see-address-list
        v-model="chosenId"
        :list="list"
        :disabled-list="disabledList"
        :add-button-text="t('addressList.demo.add')"
        :disabled-text="t('addressList.demo.disabledText')"
        :default-tag-text="t('addressList.demo.defaultTag')"
        @on-add="onAdd"
        @on-edit="onEdit"
        @on-select="onSelect"
      />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'
import type { AddressListItem } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeAddressList')

const chosenId = ref<string | number>(1)

const list = ref<AddressListItem[]>([
  {
    id: 1,
    name: '张三',
    tel: '13000000000',
    address: '浙江省杭州市西湖区文三路 138 号',
    isDefault: true
  },
  {
    id: 2,
    name: '李四',
    tel: '13100000000',
    address: '浙江省杭州市余杭区文一西路 969 号'
  }
])

const disabledList = ref<AddressListItem[]>([
  {
    id: 3,
    name: '王五',
    tel: '13200000000',
    address: '北京市朝阳区望京街 10 号',
    isDisabled: true
  }
])

const onAdd = () => toast.show({ message: t('addressList.demo.toastAdd') })
const onEdit = (item: AddressListItem) => toast.show({ message: t('addressList.demo.toastEdit') + item.name })
const onSelect = (item: AddressListItem) => toast.success(t('addressList.demo.toastSelect') + item.name)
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
