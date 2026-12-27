<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('fab.demo.basic') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('fab.demo.basicHint') }}</text>
      </view>

      <text class="title">{{ t('fab.demo.text') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('fab.demo.feedback') }} — {{ t('fab.demo.textHint') }}</text>
      </view>

      <text class="title">{{ t('fab.demo.type') }} / {{ t('fab.demo.position') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('fab.demo.typeHint') }}</text>
      </view>

      <text class="title">{{ t('fab.demo.size') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('fab.demo.sizeHint') }}</text>
      </view>

      <text class="title">{{ t('fab.demo.drag') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('fab.demo.dragHint') }}</text>
        <text v-if="dragInfo" class="hint">{{ dragInfo }}</text>
      </view>

      <view class="spacer" />
    </view>

    <see-fab icon="+" @on-click="onClick" />
    <see-fab icon="✎" :text="t('fab.demo.feedback')" type="success" :bottom="160" @on-click="onClick" />
    <see-fab position="left-bottom" icon="✓" type="success" @on-click="onClick" />
    <see-fab position="left-top" icon="★" size="small" shape="square" type="warning" @on-click="onClick" />
    <see-fab position="right-top" icon="✕" type="error" :is-disabled="true" />
    <see-fab icon="✥" type="info" :is-draggable="true" :bottom="240" :right="20" @on-drag-end="onDragEnd" @on-click="onClick" />
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/fab'

const { t } = useDemoI18n('navbar.seeFab', pageMessages)

const dragInfo = ref('')

const onDragEnd = (offset: { left: number; top: number; right: number; bottom: number }) => {
  dragInfo.value = 'L' + offset.left + ' T' + offset.top + ' R' + offset.right + ' B' + offset.bottom
}

const onClick = () => {
  toast.success(t('fab.demo.toast'))
}
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
@include demo-card;
.hint {
  display: block;
  font-size: 26rpx;
  color: var(--see-text-color);
  line-height: 1.5;
}
.spacer {
  height: 320rpx;
}
</style>
