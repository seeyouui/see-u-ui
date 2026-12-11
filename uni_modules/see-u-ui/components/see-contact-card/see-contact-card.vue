<template>
  <view
    class="see-contact-card"
    :class="{ 'see-contact-card--editable': editable }"
    role="button"
    :aria-label="resolvedAriaLabel"
    :aria-disabled="editable ? undefined : 'true'"
    @tap="handleClick"
  >
    <view class="see-contact-card__icon" aria-hidden="true">
      <slot name="icon">
        <view class="see-contact-card__icon-inner">
          <text class="see-contact-card__icon-text">{{ type === 'add' ? '+' : '☎' }}</text>
        </view>
      </slot>
    </view>

    <view class="see-contact-card__content">
      <template v-if="type === 'add'">
        <text class="see-contact-card__add-text">{{ addText }}</text>
      </template>
      <template v-else>
        <view class="see-contact-card__row">
          <text class="see-contact-card__name">{{ name }}</text>
          <text class="see-contact-card__tel">{{ tel }}</text>
        </view>
        <slot />
      </template>
    </view>

    <view v-if="editable" class="see-contact-card__arrow" aria-hidden="true">
      <slot name="extra">
        <text class="see-contact-card__arrow-text">›</text>
      </slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeContactCard 联系人卡片
 * @description 订单页联系人卡片。支持添加态与编辑态，展示姓名与电话。
 * @tutorial https://www.seeuui.cn/components/contact-card/
 */
import { computed } from 'vue'
import type { SeeContactCardProps, SeeContactCardEmits } from './type'

defineOptions({ name: 'SeeContactCard' })

const props = withDefaults(defineProps<SeeContactCardProps>(), {
  type: 'add',
  name: '',
  tel: '',
  addText: '添加联系人',
  editable: true,
  ariaLabel: ''
})

const emit = defineEmits<SeeContactCardEmits>()

const resolvedAriaLabel = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  if (props.type === 'add') return props.addText
  return [props.name, props.tel].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (!props.editable) return
  emit('onClick')
}
</script>

<style lang="scss" scoped>
.see-contact-card {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-contact-card--editable:active {
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-contact-card__icon {
  flex-shrink: 0;
  margin-right: 20rpx;
}

.see-contact-card__icon-inner {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: var(--see-primary, #3c9cff);
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-contact-card__icon-text {
  font-size: 32rpx;
  line-height: 1;
  color: var(--see-dark-text, #fff);
}

.see-contact-card__content {
  flex: 1;
  min-width: 0;
}

.see-contact-card__add-text {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-contact-card__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.see-contact-card__name {
  font-size: 28rpx;
  font-weight: 500;
  color: var(--see-text-color, #323233);
  margin-right: 16rpx;
}

.see-contact-card__tel {
  font-size: 28rpx;
  color: var(--see-text-color, #323233);
}

.see-contact-card__arrow {
  flex-shrink: 0;
  padding-left: 12rpx;
}

.see-contact-card__arrow-text {
  font-size: 36rpx;
  line-height: 1;
  color: var(--see-tips-color, #969799);
}
</style>
