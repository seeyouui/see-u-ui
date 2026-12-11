<template>
  <view class="see-qrcode" :class="{ 'see-qrcode--bordered': isBordered }" :style="rootStyle" role="img" :aria-label="resolvedAriaLabel" @tap="onTap">
    <image v-if="dataUrl" class="see-qrcode__image" :src="dataUrl" mode="aspectFit" :style="imageStyle" />
    <view v-if="icon" class="see-qrcode__icon-wrap" :style="iconWrapStyle">
      <image class="see-qrcode__icon" :src="icon" mode="aspectFit" :style="iconStyle" />
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeQrcode 二维码
 * @description 依赖无关二维码：字节模式编码，L/M/Q/H 纠错，SVG data-url 跨端渲染
 * @tutorial https://www.seeuui.cn/components/qrcode/
 */
import { computed } from 'vue'
import type { SeeQrcodeProps, SeeQrcodeEmits } from './type'
import { encodeQrMatrix, matrixToSvg, svgToDataUrl } from '../../utils/shared/qrcode'

defineOptions({ name: 'SeeQrcode' })

const props = withDefaults(defineProps<SeeQrcodeProps>(), {
  value: '',
  size: 160,
  color: '#000000',
  backgroundColor: '#ffffff',
  errorLevel: 'M',
  margin: 2,
  isBordered: false,
  icon: '',
  iconSize: 40,
  ariaLabel: '二维码'
})

const emit = defineEmits<SeeQrcodeEmits>()

const sizeCss = computed(() => {
  const s = props.size
  return typeof s === 'number' ? s + 'px' : s
})

const iconSizeCss = computed(() => {
  const s = props.iconSize
  return typeof s === 'number' ? s + 'px' : s
})

const rootStyle = computed(() => ({
  width: sizeCss.value,
  height: sizeCss.value,
  background: props.backgroundColor
}))

const imageStyle = computed(() => ({
  width: sizeCss.value,
  height: sizeCss.value
}))

const iconWrapStyle = computed(() => ({
  width: iconSizeCss.value,
  height: iconSizeCss.value,
  background: props.backgroundColor
}))

const iconStyle = computed(() => ({
  width: iconSizeCss.value,
  height: iconSizeCss.value
}))

const resolvedAriaLabel = computed(() => props.ariaLabel || '二维码')

const dataUrl = computed(() => {
  try {
    const matrix = encodeQrMatrix(props.value || '', props.errorLevel)
    const px = typeof props.size === 'number' ? props.size : parseInt(String(props.size), 10) || 160
    const svg = matrixToSvg(matrix, {
      size: px,
      color: props.color,
      backgroundColor: props.backgroundColor,
      margin: props.margin
    })
    return svgToDataUrl(svg)
  } catch {
    return ''
  }
})

const onTap = () => emit('onClick')
</script>

<style lang="scss" scoped>
.see-qrcode {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  overflow: hidden;
}

.see-qrcode--bordered {
  border: 1px solid var(--see-border-color, #ebedf0);
  border-radius: 8rpx;
  padding: 8rpx;
}

.see-qrcode__image {
  display: block;
  width: 100%;
  height: 100%;
}

.see-qrcode__icon-wrap {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  border-radius: 8rpx;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 4rpx var(--see-bg-color, #fff);
}

.see-qrcode__icon {
  display: block;
}
</style>
