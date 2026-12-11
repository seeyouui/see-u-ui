<template>
  <view class="see-product-card" :class="{ 'see-product-card--clickable': isClickable }" role="article" :aria-label="ariaLabel" @tap="onClick">
    <view class="see-product-card__thumb-wrap" @tap.stop="onClickThumb">
      <slot name="thumb">
        <image
          v-if="thumb"
          class="see-product-card__thumb"
          :src="thumb"
          mode="aspectFill"
          :lazy-load="isLazyLoad"
          :style="{ borderRadius: thumbRadius }"
        />
        <view v-else class="see-product-card__thumb see-product-card__thumb--placeholder" :style="{ borderRadius: thumbRadius }" />
      </slot>
    </view>

    <view class="see-product-card__content">
      <view class="see-product-card__header">
        <slot name="title">
          <text v-if="title" class="see-product-card__title">{{ title }}</text>
        </slot>
        <slot name="desc">
          <text v-if="desc" class="see-product-card__desc">{{ desc }}</text>
        </slot>
        <view v-if="tags.length || $slots.tags" class="see-product-card__tags">
          <slot name="tags">
            <text v-for="tag in tags" :key="tag" class="see-product-card__tag">{{ tag }}</text>
          </slot>
        </view>
      </view>

      <view class="see-product-card__bottom">
        <view class="see-product-card__price-wrap">
          <slot name="price">
            <text v-if="price !== '' && price !== undefined && price !== null" class="see-product-card__price">
              <text class="see-product-card__currency">{{ currency }}</text>
              {{ price }}
            </text>
            <text v-if="originPrice !== '' && originPrice !== undefined && originPrice !== null" class="see-product-card__origin">
              {{ currency }}{{ originPrice }}
            </text>
          </slot>
        </view>
        <view class="see-product-card__num-wrap">
          <slot name="num">
            <text v-if="num !== '' && num !== undefined && num !== null" class="see-product-card__num">
              {{ typeof num === 'number' ? 'x' + num : num }}
            </text>
          </slot>
        </view>
      </view>

      <slot name="footer" />
    </view>

    <slot name="bottom" />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeProductCard 商品卡片
 * @description 商品信息卡片：缩略图、标题、描述、标签、价格/原价与数量
 * @tutorial https://www.seeuui.cn/components/product-card/
 * @property {String} title 标题
 * @property {String} desc 描述
 * @property {String} thumb 缩略图
 * @property {String|Number} price 价格
 * @property {String|Number} originPrice 原价
 * @property {String|Number} num 数量
 * @property {String} currency 货币符号
 * @property {Array} tags 标签
 * @event {Function} onClick 点击卡片
 * @event {Function} onClickThumb 点击缩略图
 */
import { computed } from 'vue'
import type { SeeProductCardProps, SeeProductCardEmits } from './type'

defineOptions({ name: 'SeeProductCard' })

const props = withDefaults(defineProps<SeeProductCardProps>(), {
  title: '',
  desc: '',
  thumb: '',
  price: '',
  originPrice: '',
  num: '',
  currency: '¥',
  tags: () => [],
  isLazyLoad: true,
  thumbRadius: '12rpx',
  isClickable: true
})

const emit = defineEmits<SeeProductCardEmits>()

const ariaLabel = computed(() => {
  const parts = [props.title, props.desc]
  if (props.price !== '' && props.price !== undefined && props.price !== null) {
    parts.push(`${props.currency}${props.price}`)
  }
  return parts.filter(Boolean).join('，') || '商品卡片'
})

const onClick = () => {
  if (!props.isClickable) return
  emit('onClick')
}

const onClickThumb = () => {
  emit('onClickThumb')
  if (props.isClickable) emit('onClick')
}
</script>

<style lang="scss" scoped>
.see-product-card {
  display: flex;
  flex-direction: row;
  padding: 24rpx;
  box-sizing: border-box;
  background: var(--see-bg-color, #fff);
  position: relative;
}

.see-product-card--clickable:active {
  opacity: 0.85;
}

.see-product-card__thumb-wrap {
  flex-shrink: 0;
  margin-right: 20rpx;
}

.see-product-card__thumb {
  width: 176rpx;
  height: 176rpx;
  background: var(--see-fill-color-light, #f2f3f5);
  display: block;
}

.see-product-card__thumb--placeholder {
  box-sizing: border-box;
}

.see-product-card__content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.see-product-card__title {
  display: block;
  font-size: 28rpx;
  font-weight: 560;
  color: var(--see-text-color, #323233);
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-product-card__desc {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-product-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 12rpx;
}

.see-product-card__tag {
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  font-size: 20rpx;
  color: var(--see-primary, #2979ff);
  background: var(--see-primary-light-9, rgba(41, 121, 255, 0.08));
  line-height: 1.4;
}

.see-product-card__bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 16rpx;
}

.see-product-card__price-wrap {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8rpx;
  min-width: 0;
}

.see-product-card__price {
  font-size: 32rpx;
  font-weight: 650;
  color: var(--see-error, #ee0a24);
  line-height: 1.2;
}

.see-product-card__currency {
  font-size: 24rpx;
  margin-right: 2rpx;
}

.see-product-card__origin {
  font-size: 22rpx;
  color: var(--see-tips-color, #969799);
  text-decoration: line-through;
  line-height: 1.2;
}

.see-product-card__num {
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}
</style>
