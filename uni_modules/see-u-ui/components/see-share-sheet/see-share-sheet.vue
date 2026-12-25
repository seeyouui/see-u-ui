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
          <template v-for="cell in row" :key="cell.index">
            <view
              v-if="cell.option"
              class="see-share-sheet__option"
              :class="{ 'see-share-sheet__option--disabled': cell.option.isDisabled }"
              role="button"
              :aria-label="cell.option.name"
              :aria-disabled="cell.option.isDisabled ? 'true' : 'false'"
              :tabindex="cell.option.isDisabled ? -1 : 0"
              @tap="handleSelect(cell.option, cell.index)"
              @keydown="handleOptionKeydown($event, cell.option, cell.index)"
            >
              <view class="see-share-sheet__icon-wrap">
                <text class="see-share-sheet__icon">{{ cell.option.icon || '🔗' }}</text>
              </view>
              <text class="see-share-sheet__name">{{ cell.option.name }}</text>
              <text v-if="cell.option.description" class="see-share-sheet__option-desc">{{ cell.option.description }}</text>
            </view>
          </template>
        </view>
      </view>

      <view
        v-if="isShowCancelBtn"
        class="see-share-sheet__cancel"
        role="button"
        :aria-label="cancelText"
        tabindex="0"
        @tap="handleCancel"
        @keydown="handleCancelKeydown"
      >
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
import { computed, onBeforeUnmount } from 'vue'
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

let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

interface ShareSheetCell {
  option: ShareSheetOption | null
  index: number
}

const isOptionObject = (v: unknown): v is ShareSheetOption => !!v && typeof v === 'object' && !Array.isArray(v)

// columnNum 为 NaN、无穷大、小于 1 或非数字时回退为默认 4；小数向下取整
const safeColumnNum = computed(() => {
  const n = Number(props.columnNum)
  if (!Number.isFinite(n) || n < 1) return 4
  return Math.floor(n)
})

// options 非数组时按空列表处理；null / 非对象的选项保留原索引但隐藏，
// 多行模式下 null / 非数组的行被忽略，保证 onSelect 的 index 与传入数据一致
const normalizedRows = computed<ShareSheetCell[][]>(() => {
  const raw = props.options as unknown
  if (!Array.isArray(raw) || !raw.length) return []
  if (raw.some((item) => Array.isArray(item))) {
    const rows: ShareSheetCell[][] = []
    let flat = 0
    for (const row of raw) {
      if (!Array.isArray(row)) continue
      const cells: ShareSheetCell[] = []
      for (const item of row) {
        cells.push({ option: isOptionObject(item) ? item : null, index: flat })
        flat += 1
      }
      rows.push(cells)
    }
    return rows
  }
  const cells: ShareSheetCell[] = raw.map((item, index) => ({ option: isOptionObject(item) ? item : null, index }))
  const rows: ShareSheetCell[][] = []
  const n = safeColumnNum.value
  for (let i = 0; i < cells.length; i += n) rows.push(cells.slice(i, i + n))
  return rows
})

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

const handleSelect = async (option: ShareSheetOption | null, index: number) => {
  if (isUnmounted || !option || option.isDisabled) return
  if (option.isNativeShare) {
    try {
      const ok = await tryNativeShare(option)
      if (isUnmounted) return
      if (ok) emit('onShareSuccess', option, index)
      else emit('onShareFail', option, index)
    } catch (error) {
      if (isUnmounted) return
      emit('onShareFail', option, index, error)
    }
  }
  if (isUnmounted) return
  emit('onSelect', option, index)
  emit('update:show', false)
}

const handleCancel = () => {
  if (isUnmounted) return
  emit('onCancel')
  emit('update:show', false)
}

// ==================== 键盘操作（H5） ====================

const isActivationKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'

const handleOptionKeydown = (e: KeyboardEvent, option: ShareSheetOption | null, index: number) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  if (e.repeat) return
  handleSelect(option, index)
  // #endif
}

const handleCancelKeydown = (e: KeyboardEvent) => {
  // #ifdef H5
  if (!isActivationKey(e)) return
  e.preventDefault?.()
  if (e.repeat) return
  handleCancel()
  // #endif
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
