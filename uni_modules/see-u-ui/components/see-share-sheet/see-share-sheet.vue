<template>
  <see-popup
    :show="show"
    position="bottom"
    :z-index="zIndex"
    :duration="duration"
    :is-close-on-click-overlay="isCloseOnClickOverlay"
    :is-round="isRound"
    :is-safe-area="isSafeArea"
    :is-overlay="true"
    @on-open="emit('onOpen')"
    @on-close="handleClose"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
    <view class="see-share-sheet" role="dialog" :aria-label="title || '分享面板'">
      <view v-if="title || description" class="see-share-sheet__header">
        <text v-if="title" class="see-share-sheet__title">{{ title }}</text>
        <text v-if="description" class="see-share-sheet__description">{{ description }}</text>
      </view>

      <view class="see-share-sheet__body">
        <view v-for="(row, rowIndex) in normalizedRows" :key="rowIndex" class="see-share-sheet__row">
          <view
            v-for="(option, index) in row"
            :key="option.value ?? option.name + '-' + index"
            class="see-share-sheet__option"
            :class="{ 'see-share-sheet__option--disabled': option.isDisabled }"
            role="button"
            :aria-label="option.name"
            :aria-disabled="option.isDisabled ? 'true' : 'false'"
            @tap="handleSelect(option, flatIndex(rowIndex, index))"
          >
            <view class="see-share-sheet__icon-wrap">
              <text class="see-share-sheet__icon">{{ option.icon || '🔗' }}</text>
            </view>
            <text class="see-share-sheet__name">{{ option.name }}</text>
            <text v-if="option.description" class="see-share-sheet__option-desc">{{ option.description }}</text>
          </view>
        </view>
      </view>

      <view v-if="isShowCancelBtn" class="see-share-sheet__cancel" role="button" :aria-label="cancelText" @tap="handleCancel">
        <text class="see-share-sheet__cancel-text">{{ cancelText }}</text>
      </view>
    </view>
  </see-popup>
</template>

<script lang="ts" setup>
/**
 * SeeShareSheet 分享面板
 * @description 底部弹出的分享面板，以宫格展示分享渠道；支持一维/多行选项
 * @tutorial https://www.seeuui.cn/components/share-sheet/
 * @property {Boolean} show 是否显示
 * @property {String} title 标题
 * @property {String} description 描述
 * @property {Array} options 选项（一维或二维）
 * @property {String} cancelText 取消按钮文字
 * @property {Boolean} isShowCancelBtn 是否显示取消按钮
 * @property {Number} columnNum 每行个数
 * @property {Object} share 默认原生分享内容
 * @event {Function} onSelect 选择选项
 * @event {Function} onShareSuccess 原生分享成功
 * @event {Function} onShareFail 原生分享失败
 * @event {Function} onCancel 取消
 */
import { computed } from 'vue'
import SeePopup from '../see-popup/see-popup.vue'
import type { SeeShareSheetProps, SeeShareSheetEmits, ShareSheetOption } from './type'

defineOptions({ name: 'SeeShareSheet' })

const props = withDefaults(defineProps<SeeShareSheetProps>(), {
  show: false,
  title: '',
  description: '',
  options: () => [],
  cancelText: '取消',
  isShowCancelBtn: true,
  columnNum: 4,
  zIndex: 1001,
  duration: 300,
  isCloseOnClickOverlay: true,
  isRound: true,
  isSafeArea: true,
  share: undefined
})

const emit = defineEmits<SeeShareSheetEmits>()

const isMatrix = (opts: ShareSheetOption[] | ShareSheetOption[][]): opts is ShareSheetOption[][] => Array.isArray(opts[0])

const chunk = (list: ShareSheetOption[], size: number) => {
  const rows: ShareSheetOption[][] = []
  const n = Math.max(1, size)
  for (let i = 0; i < list.length; i += n) rows.push(list.slice(i, i + n))
  return rows
}

const normalizedRows = computed(() => {
  const opts = props.options || []
  if (!opts.length) return [] as ShareSheetOption[][]
  if (isMatrix(opts)) return opts
  return chunk(opts, props.columnNum)
})

const flatIndex = (rowIndex: number, index: number) => {
  if (isMatrix(props.options || [])) {
    let n = 0
    for (let r = 0; r < rowIndex; r++) n += (props.options as ShareSheetOption[][])[r].length
    return n + index
  }
  return rowIndex * props.columnNum + index
}

const resolveSharePayload = (option: ShareSheetOption) => {
  const base = props.share || {}
  const over = option.share || {}
  return {
    title: over.title || base.title || props.title || option.name,
    url: over.url || base.url || '',
    summary: over.summary || base.summary || props.description || '',
    imageUrl: over.imageUrl || base.imageUrl || '',
    provider: over.provider || base.provider || '',
    type: over.type ?? base.type,
    href: over.href || base.href || ''
  }
}

const tryNativeShare = async (option: ShareSheetOption): Promise<boolean> => {
  const payload = resolveSharePayload(option)
  // H5 Web Share API
  try {
    const nav = typeof navigator !== 'undefined' ? navigator : null
    if (
      nav &&
      typeof (nav as Navigator & { share?: (data: { title?: string; text?: string; url?: string }) => Promise<void> }).share === 'function'
    ) {
      await (nav as Navigator & { share: (d: { title?: string; text?: string; url?: string }) => Promise<void> }).share({
        title: payload.title,
        text: payload.summary,
        url: payload.url || undefined
      })
      return true
    }
  } catch (err) {
    // user cancel or unsupported — fall through
    if (err && typeof err === 'object' && (err as { name?: string }).name === 'AbortError') {
      return false
    }
  }
  // App uni.share
  try {
    const uniApi = typeof uni !== 'undefined' ? uni : null
    if (uniApi && typeof (uniApi as { share?: (opts: Record<string, unknown>) => void }).share === 'function' && payload.provider) {
      await new Promise<void>((resolve, reject) => {
        ;(uniApi as { share: (opts: Record<string, unknown>) => void }).share({
          provider: payload.provider,
          type: payload.type ?? 0,
          title: payload.title,
          summary: payload.summary,
          href: payload.href || payload.url,
          imageUrl: payload.imageUrl,
          success: () => resolve(),
          fail: (e: unknown) => reject(e)
        })
      })
      return true
    }
  } catch {
    return false
  }
  return false
}

const handleSelect = async (option: ShareSheetOption, index: number) => {
  if (option.isDisabled) return
  if (option.isNativeShare) {
    try {
      const ok = await tryNativeShare(option)
      if (ok) emit('onShareSuccess', option, index)
      else emit('onShareFail', option, index)
    } catch (error) {
      emit('onShareFail', option, index, error)
    }
  }
  emit('onSelect', option, index)
  emit('update:show', false)
}

const handleCancel = () => {
  emit('onCancel')
  emit('update:show', false)
}

const handleClose = () => {
  emit('onClose')
}
</script>

<style lang="scss" scoped>
.see-share-sheet {
  background: var(--see-bg-color, #fff);
}

.see-share-sheet__header {
  padding: 28rpx 32rpx 8rpx;
  text-align: center;
}

.see-share-sheet__title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-text-color, #323233);
}

.see-share-sheet__description {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: var(--see-tips-color, #969799);
}

.see-share-sheet__body {
  padding: 16rpx 12rpx 8rpx;
}

.see-share-sheet__row {
  display: flex;
  flex-wrap: nowrap;
  padding: 12rpx 0;
}

.see-share-sheet__option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12rpx 8rpx;
  min-width: 0;
}

.see-share-sheet__option--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.see-share-sheet__icon-wrap {
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  background: var(--see-fill-color-light, #f2f3f5);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12rpx;
}

.see-share-sheet__icon {
  font-size: 44rpx;
  line-height: 1;
}

.see-share-sheet__name {
  font-size: 24rpx;
  color: var(--see-text-color, #323233);
  text-align: center;
}

.see-share-sheet__option-desc {
  margin-top: 4rpx;
  font-size: 20rpx;
  color: var(--see-tips-color, #969799);
}

.see-share-sheet__cancel {
  margin-top: 8rpx;
  border-top: 16rpx solid var(--see-fill-color-light, #f2f3f5);
  height: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.see-share-sheet__cancel-text {
  font-size: 32rpx;
  color: var(--see-text-color, #323233);
}
</style>
