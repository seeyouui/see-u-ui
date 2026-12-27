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

      <text class="title">{{ t('addressList.demo.linked') }}</text>
      <view class="hint">{{ t('addressList.demo.toastSelect') }}{{ selectedLabel }}</view>
    </view>

    <see-popup v-model:show="showEdit" position="bottom" :title="t('addressList.demo.editTitle')" is-show-header is-show-close-btn>
      <view class="edit-wrap">
        <see-address-edit v-model="draft" :is-show-delete="Boolean(draft.id)" @on-save="onSave" @on-delete="onDelete" />
      </view>
    </see-popup>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/addressList'
import type { AddressListItem } from '@/uni_modules/see-u-ui'
import type { AddressEditInfo } from '@/uni_modules/see-u-ui/components/see-address-edit/type'

const { t } = useDemoI18n('navbar.seeAddressList', pageMessages)

const chosenId = ref<string | number>(1)
const showEdit = ref(false)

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

const draft = ref<AddressEditInfo>({
  name: '',
  tel: '',
  addressDetail: '',
  areaText: ''
})

const selectedLabel = computed(() => {
  const item = list.value.find((x) => x.id === chosenId.value)
  return item ? item.name + ' / ' + item.address : '-'
})

const emptyDraft = (): AddressEditInfo => ({
  name: '',
  tel: '',
  addressDetail: '',
  areaText: '',
  isDefault: false
})

const onAdd = () => {
  draft.value = emptyDraft()
  showEdit.value = true
}

const onEdit = (item: AddressListItem) => {
  draft.value = {
    id: item.id,
    name: item.name,
    tel: item.tel,
    addressDetail: item.address,
    areaText: '',
    isDefault: Boolean(item.isDefault)
  }
  showEdit.value = true
}

const onSelect = (item: AddressListItem) => {
  toast.success(t('addressList.demo.toastSelect') + item.name)
}

const onSave = (val: AddressEditInfo) => {
  const address = [val.areaText, val.addressDetail].filter(Boolean).join(' ')
  if (val.id != null) {
    const idx = list.value.findIndex((x) => x.id === val.id)
    if (idx >= 0) {
      list.value[idx] = {
        ...list.value[idx],
        name: val.name || '',
        tel: val.tel || '',
        address: address || list.value[idx].address,
        isDefault: Boolean(val.isDefault)
      }
    }
  } else {
    const id = Date.now()
    list.value.push({
      id,
      name: val.name || '',
      tel: val.tel || '',
      address: address || '-',
      isDefault: Boolean(val.isDefault)
    })
    chosenId.value = id
  }
  showEdit.value = false
  toast.success(t('addressList.demo.toastSaved'))
}

const onDelete = () => {
  if (draft.value.id == null) return
  list.value = list.value.filter((x) => x.id !== draft.value.id)
  if (chosenId.value === draft.value.id) {
    chosenId.value = list.value[0]?.id ?? ''
  }
  showEdit.value = false
}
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
.hint {
  display: block;
  margin: 0 24rpx 24rpx;
  font-size: 26rpx;
  color: var(--see-text-color);
  line-height: 1.5;
}
.edit-wrap {
  padding: 8rpx 0 32rpx;
  max-height: 75vh;
  overflow: auto;
}
</style>
