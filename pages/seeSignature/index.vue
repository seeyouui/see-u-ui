<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('signature.demo.basic') }}</text>
      <view class="demo-card">
        <see-signature ref="signRef" :placeholder="t('signature.demo.hint')" @on-change="onChange" />
        <view class="actions">
          <see-button :title="t('signature.demo.clear')" @click="onClear" />
          <see-button type="primary" :title="t('signature.demo.export')" @click="onExport" />
        </view>
        <text class="hint">{{ status }}</text>
      </view>
    </view>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/signature'

const { t } = useDemoI18n('navbar.seeSignature', pageMessages)

const signRef = ref<{ clear: () => void; isEmpty: () => boolean; toDataURL: () => Promise<string> } | null>(null)
const status = ref('')

const onChange = (has: boolean) => {
  status.value = has ? '' : t('signature.demo.empty')
}

const onClear = () => signRef.value?.clear()

const onExport = async () => {
  if (signRef.value?.isEmpty()) {
    toast.info(t('signature.demo.empty'))
    return
  }
  const url = await signRef.value?.toDataURL()
  if (url) toast.success(t('signature.demo.saved'))
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.actions {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}
.hint {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  color: var(--see-tips-color);
}
</style>
