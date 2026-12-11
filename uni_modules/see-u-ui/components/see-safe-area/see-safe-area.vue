<template>
  <view
    class="see-safe-area"
    :class="[positionClass, customClass, { 'see-safe-area--disabled': !isEnabled }]"
    :style="rootStyle"
    :aria-label="ariaLabel || undefined"
    @tap="onTap"
  >
    <slot />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeSafeArea 安全区
 * @description 按边缘填充 env(safe-area-inset-*)，兼容 constant() 旧语法，可叠加 offset
 * @tutorial https://www.seeuui.cn/components/safe-area/
 */
import { computed } from 'vue'
import type { SeeSafeAreaProps, SeeSafeAreaEmits } from './type'

defineOptions({ name: 'SeeSafeArea' })

const props = withDefaults(defineProps<SeeSafeAreaProps>(), {
  position: 'bottom',
  isEnabled: true,
  offset: '',
  customClass: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeSafeAreaEmits>()

const positionClass = computed(() => {
  if (!props.isEnabled) return ''
  return 'see-safe-area--' + props.position
})

const rootStyle = computed(() => {
  if (!props.isEnabled || !props.offset) return undefined
  // offset 叠加到已启用边缘；用 CSS 变量供样式读取
  return {
    '--see-safe-area-offset': props.offset
  } as Record<string, string>
})

const onTap = () => emit('onClick')
</script>

<style lang="scss" scoped>
.see-safe-area {
  box-sizing: border-box;
}

.see-safe-area--disabled {
  /* no insets */
}

@mixin inset-top {
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top);
  padding-top: calc(env(safe-area-inset-top) + var(--see-safe-area-offset, 0px));
}
@mixin inset-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
  padding-bottom: calc(env(safe-area-inset-bottom) + var(--see-safe-area-offset, 0px));
}
@mixin inset-left {
  padding-left: constant(safe-area-inset-left);
  padding-left: env(safe-area-inset-left);
  padding-left: calc(env(safe-area-inset-left) + var(--see-safe-area-offset, 0px));
}
@mixin inset-right {
  padding-right: constant(safe-area-inset-right);
  padding-right: env(safe-area-inset-right);
  padding-right: calc(env(safe-area-inset-right) + var(--see-safe-area-offset, 0px));
}

.see-safe-area--top {
  @include inset-top;
}
.see-safe-area--bottom {
  @include inset-bottom;
}
.see-safe-area--left {
  @include inset-left;
}
.see-safe-area--right {
  @include inset-right;
}
.see-safe-area--top-bottom {
  @include inset-top;
  @include inset-bottom;
}
.see-safe-area--all {
  @include inset-top;
  @include inset-bottom;
  @include inset-left;
  @include inset-right;
}
</style>
