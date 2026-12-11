<template>
  <see-config>
    <view class="container">
      <text class="title">{{ t('addressEdit.demo.basic') }}</text>
      <view class="content">
        <see-address-edit v-model="basic" @on-save="onSave" @on-click-area="() => openArea('basic')" @on-validate-error="onError" />
        <text class="result">{{ t('addressEdit.demo.saved') }}{{ lastSaved }}</text>
      </view>

      <text class="title">{{ t('addressEdit.demo.withDelete') }}</text>
      <view class="content">
        <see-address-edit v-model="withDelete" is-show-delete @on-save="onSave" @on-delete="onDelete" @on-click-area="() => openArea('withDelete')" />
      </view>

      <text class="title">{{ t('addressEdit.demo.withPostal') }}</text>
      <view class="content">
        <see-address-edit v-model="withPostal" is-show-postal @on-save="onSave" @on-click-area="() => openArea('withPostal')" />
      </view>

      <see-area v-model:show="areaShow" v-model="areaCodes" :options="areaOptions" @on-confirm="onAreaConfirm" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { AddressEditInfo } from '../../uni_modules/see-u-ui/components/see-address-edit/type'
import type { AreaResult } from '../../uni_modules/see-u-ui/components/see-area/type'

const { t } = useI18n()
useNavbarI18n('navbar.seeAddressEdit')

const basic = ref<AddressEditInfo>({
  name: '张三',
  tel: '13800138000',
  province: '浙江省',
  city: '杭州市',
  county: '西湖区',
  areaText: '浙江省 杭州市 西湖区',
  addressDetail: '文三路 100 号',
  isDefault: true
})

const withDelete = ref<AddressEditInfo>({
  id: 1,
  name: '李四',
  tel: '13900139000',
  areaText: '江苏省 南京市 玄武区',
  province: '江苏省',
  city: '南京市',
  county: '玄武区',
  addressDetail: '中山路 1 号'
})

const withPostal = ref<AddressEditInfo>({
  name: '',
  tel: '',
  addressDetail: '',
  postalCode: ''
})

const lastSaved = ref('')
const areaShow = ref(false)
const areaCodes = ref<(string | number)[]>([])
const editing = ref<'basic' | 'withDelete' | 'withPostal'>('basic')

const areaOptions = [
  {
    text: '浙江省',
    value: 'zj',
    children: [
      {
        text: '杭州市',
        value: 'hz',
        children: [
          { text: '西湖区', value: 'xh' },
          { text: '余杭区', value: 'yh' }
        ]
      }
    ]
  },
  {
    text: '江苏省',
    value: 'js',
    children: [
      {
        text: '南京市',
        value: 'nj',
        children: [{ text: '玄武区', value: 'xw' }]
      }
    ]
  }
]

const onSave = (val: AddressEditInfo) => {
  lastSaved.value = JSON.stringify(val)
}

const onDelete = (val: AddressEditInfo) => {
  console.log('delete', val)
  withDelete.value = { name: '', tel: '', addressDetail: '' }
}

const onError = (msg: string) => {
  console.log('validate', msg)
}

const openArea = (key: 'basic' | 'withDelete' | 'withPostal') => {
  editing.value = key
  areaShow.value = true
}

const onAreaConfirm = (result: AreaResult) => {
  const patch: Partial<AddressEditInfo> = {
    areaCode: result.codes,
    areaText: result.address,
    province: result.texts[0] || '',
    city: result.texts[1] || '',
    county: result.texts[2] || ''
  }
  if (editing.value === 'basic') basic.value = { ...basic.value, ...patch }
  else if (editing.value === 'withDelete') withDelete.value = { ...withDelete.value, ...patch }
  else withPostal.value = { ...withPostal.value, ...patch }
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
