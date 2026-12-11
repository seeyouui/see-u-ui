<template>
  <view class="see-album" role="list" :aria-label="resolvedAriaLabel">
    <view class="see-album__grid" :class="{ 'see-album--single': isSingle }" :style="gridStyle">
      <view
        v-for="(url, index) in displayUrls"
        :key="url + '-' + index"
        class="see-album__item"
        role="listitem"
        :style="itemStyle"
        @tap="onItemTap(index, url)"
      >
        <image class="see-album__image" :src="url" :mode="fit" :lazy-load="true" />
        <view v-if="showMoreBadge && index === displayUrls.length - 1" class="see-album__more" aria-hidden="true">
          <text class="see-album__more-text">+{{ overflowCount }}</text>
        </view>
      </view>
    </view>

    <see-image-preview v-model:show="previewShow" :images="safeUrls" :start-position="previewIndex" @on-close="onPreviewClose" />
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAlbum 相册
 * @description 图片宫格相册，支持单图/多图、最大展示数与 ImagePreview 预览
 * @tutorial https://www.seeuui.cn/components/album/
 * @property {Array} urls 图片列表
 * @property {Number} column 每行列数
 * @property {Number} maxCount 最多展示张数
 * @property {String} singleSize 单图尺寸
 * @property {String} multipleSize 多图尺寸
 * @property {String} space 间距
 * @property {String} fit 裁剪模式
 * @property {Boolean} isPreview 是否预览
 * @property {String} radius 圆角
 * @property {String} ariaLabel 无障碍
 * @event {Function} onClick 点击图片
 * @event {Function} onPreviewOpen 打开预览
 * @event {Function} onPreviewClose 关闭预览
 */
import { computed, ref } from 'vue'
import SeeImagePreview from '../see-image-preview/see-image-preview.vue'
import type { SeeAlbumEmits, SeeAlbumProps } from './type'

defineOptions({ name: 'SeeAlbum' })

const props = withDefaults(defineProps<SeeAlbumProps>(), {
  urls: () => [],
  column: 3,
  maxCount: 0,
  singleSize: '360rpx',
  multipleSize: '',
  space: '8rpx',
  fit: 'aspectFill',
  isPreview: true,
  radius: '8rpx',
  ariaLabel: ''
})

const emit = defineEmits<SeeAlbumEmits>()

const previewShow = ref(false)
const previewIndex = ref(0)

const safeUrls = computed(() => (props.urls || []).filter((u) => !!u))
const isSingle = computed(() => safeUrls.value.length === 1)

const col = computed(() => Math.min(5, Math.max(1, props.column || 3)))

const displayUrls = computed(() => {
  const list = safeUrls.value
  if (!props.maxCount || props.maxCount <= 0 || list.length <= props.maxCount) return list
  return list.slice(0, props.maxCount)
})

const overflowCount = computed(() => Math.max(0, safeUrls.value.length - displayUrls.value.length))
const showMoreBadge = computed(() => overflowCount.value > 0)

const gridStyle = computed(() => {
  if (isSingle.value) {
    return {
      gridTemplateColumns: props.singleSize,
      gap: props.space,
      width: props.singleSize
    }
  }
  return {
    gridTemplateColumns: `repeat(${col.value}, 1fr)`,
    gap: props.space
  }
})

const itemStyle = computed(() => {
  const size = isSingle.value ? props.singleSize : props.multipleSize
  return {
    borderRadius: props.radius,
    width: size || undefined,
    height: size || undefined,
    aspectRatio: size ? undefined : '1 / 1'
  } as Record<string, string | undefined>
})

const resolvedAriaLabel = computed(() => props.ariaLabel || `相册，共 ${safeUrls.value.length} 张`)

const onItemTap = (index: number, url: string) => {
  emit('onClick', { index, url })
  if (!props.isPreview) return
  previewIndex.value = index
  previewShow.value = true
  emit('onPreviewOpen', index)
}

const onPreviewClose = () => {
  emit('onPreviewClose')
}
</script>

<style lang="scss" scoped>
.see-album {
  width: 100%;
}

.see-album__grid {
  display: grid;
  width: 100%;
}

.see-album--single {
  width: auto;
}

.see-album__item {
  position: relative;
  overflow: hidden;
  background: var(--see-bg-color-secondary, #f5f6f7);
  box-sizing: border-box;
}

.see-album__image {
  width: 100%;
  height: 100%;
  display: block;
}

.see-album__more {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.45);
}

.see-album__more-text {
  font-size: 36rpx;
  font-weight: 600;
  color: #fff;
}
</style>
