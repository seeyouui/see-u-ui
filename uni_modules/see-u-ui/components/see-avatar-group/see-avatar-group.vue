<template>
  <view class="see-avatar-group" :class="customClass" role="group" :aria-label="ariaLabel">
    <slot>
      <view
        v-for="(item, index) in visibleAvatars"
        :key="'a-' + index"
        class="see-avatar-group__item"
        :style="itemStyle(index)"
        @tap.stop="onItemClick(index, item)"
      >
        <see-avatar
          :src="item.src"
          :text="item.text"
          :icon="item.icon"
          :size="size"
          :shape="shape"
          :bg-color="item.bgColor"
          :color="item.color"
          :aria-label="item.text || item.src || 'avatar'"
        />
      </view>
      <view
        v-if="overflowBadge"
        class="see-avatar-group__item see-avatar-group__overflow"
        :style="itemStyle(visibleAvatars.length)"
        @tap.stop="onItemClick(-1, null)"
      >
        <see-avatar
          :text="overflowBadge.text"
          :size="size"
          :shape="shape"
          :bg-color="overflowBgColor"
          :color="overflowTextColor"
          aria-label="more avatars"
        >
          <text class="see-avatar__text" :style="overflowBadge.style">{{ overflowBadge.text }}</text>
        </see-avatar>
      </view>
    </slot>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAvatarGroup 头像组
 * @description 叠放多个头像，超出 max 显示 +N
 * @tutorial https://www.seeuui.cn/components/avatar-group/
 * @property {Array} avatars 头像列表
 * @property {Number} max 最多展示个数
 * @property {String|Number} size 尺寸
 * @property {String} shape 形状
 * @property {Number|String} spacing 重叠间距
 * @event {Function} onClick 点击头像或溢出徽标
 */
import { computed } from 'vue'
import SeeAvatar from '../see-avatar/see-avatar.vue'
import type { AvatarGroupItem, SeeAvatarGroupEmits, SeeAvatarGroupProps } from './type'

defineOptions({ name: 'SeeAvatarGroup' })

const props = withDefaults(defineProps<SeeAvatarGroupProps>(), {
  avatars: () => [],
  max: 5,
  size: 'normal',
  shape: 'circle',
  spacing: -16,
  borderColor: 'var(--see-bg-color, #fff)',
  borderWidth: '4rpx',
  overflowBgColor: 'var(--see-tips-color, #969799)',
  overflowTextColor: 'var(--see-dark-text, #fff)',
  customClass: ''
})

const emit = defineEmits<SeeAvatarGroupEmits>()

const list = computed(() => props.avatars || [])

const visibleAvatars = computed(() => {
  const max = Math.max(1, props.max || 1)
  return list.value.length > max ? list.value.slice(0, max - 1) : list.value
})

const overflowBadge = computed(() => {
  const hidden = list.value.length - visibleAvatars.value.length
  if (!hidden) return null
  // 数字徽标不走姓名缩写，多位数字按头像尺寸等比缩小。
  const text = '+' + hidden
  return { text, style: { fontSize: Math.min(1, 3 / text.length) + 'em' } }
})

const spacingValue = computed(() => {
  if (typeof props.spacing === 'number') return props.spacing + 'rpx'
  return String(props.spacing)
})

const itemStyle = (index: number) => ({
  marginLeft: index === 0 ? '0' : spacingValue.value,
  zIndex: index + 1,
  border: props.borderWidth + ' solid ' + props.borderColor,
  borderRadius: props.shape === 'circle' ? '50%' : props.shape === 'round' ? '12rpx' : '0',
  boxSizing: 'content-box' as const
})

const ariaLabel = computed(() => '头像组，共' + list.value.length + '人')

const onItemClick = (index: number, item: AvatarGroupItem | null) => {
  emit('onClick', index, item)
}
</script>

<style lang="scss" scoped>
.see-avatar-group {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
}

.see-avatar-group__item {
  display: inline-flex;
  position: relative;
  overflow: hidden;
}

.see-avatar__text {
  line-height: 1;
  font-weight: 600;
}
</style>
