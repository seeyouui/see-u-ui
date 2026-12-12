<template>
  <view
    class="see-barcode"
    :class="{ 'see-barcode--bordered': isBordered }"
    :style="rootStyle"
    role="img"
    :aria-label="resolvedAriaLabel"
    @tap="onTap"
  >
    <image v-if="dataUrl" class="see-barcode__image" :src="dataUrl" mode="widthFix" :style="imageStyle" />
    <text v-if="isShowText && value" class="see-barcode__text">{{ value }}</text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeBarcode 条形码
 * @description 依赖无关 Code128B 条形码，SVG data-url 跨端渲染
 * @tutorial https://www.seeuui.cn/components/barcode/
 */
import { computed, watch } from 'vue'
import type { SeeBarcodeEmits, SeeBarcodeProps } from './type'
import { barsToSvg, encodeCode128B, svgToDataUrl } from '../../utils/shared/barcode'

defineOptions({ name: 'SeeBarcode' })

const props = withDefaults(defineProps<SeeBarcodeProps>(), {
  value: '',
  format: 'code128',
  width: 240,
  height: 80,
  color: '#000000',
  backgroundColor: '#ffffff',
  quietZone: 10,
  isShowText: true,
  isBordered: false,
  ariaLabel: '条形码'
})

const emit = defineEmits<SeeBarcodeEmits>()

const widthCss = computed(() => (typeof props.width === 'number' ? props.width + 'px' : props.width))
const heightPx = computed(() => (typeof props.height === 'number' ? props.height : parseInt(String(props.height), 10) || 80))
const widthPx = computed(() => (typeof props.width === 'number' ? props.width : parseInt(String(props.width), 10) || 240))

const rootStyle = computed(() => ({
  width: widthCss.value,
  background: props.backgroundColor
}))

const imageStyle = computed(() => ({
  width: widthCss.value
}))

const resolvedAriaLabel = computed(() => props.ariaLabel || '条形码')

const dataUrl = computed(() => {
  try {
    if (!props.value) return ''
    const widths = encodeCode128B(props.value)
    const svg = barsToSvg(widths, {
      width: widthPx.value,
      height: heightPx.value,
      color: props.color,
      backgroundColor: props.backgroundColor,
      quietZone: props.quietZone
    })
    return svgToDataUrl(svg)
  } catch (e) {
    return ''
  }
})

watch(
  () => props.value,
  (val) => {
    try {
      if (val) encodeCode128B(val)
    } catch (e) {
      emit('onError', e instanceof Error ? e : new Error(String(e)))
    }
  }
)

const onTap = () => emit('onClick')
</script>

<style lang="scss" scoped>
.see-barcode {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  overflow: hidden;
}

.see-barcode--bordered {
  border: 1px solid var(--see-border-color, #ebedf0);
  border-radius: 8rpx;
  padding: 12rpx;
}

.see-barcode__image {
  display: block;
  width: 100%;
}

.see-barcode__text {
  margin-top: 8rpx;
  font-size: 24rpx;
  line-height: 1.2;
  color: var(--see-content-color, #606266);
  letter-spacing: 2rpx;
  text-align: center;
  word-break: break-all;
}
</style>
