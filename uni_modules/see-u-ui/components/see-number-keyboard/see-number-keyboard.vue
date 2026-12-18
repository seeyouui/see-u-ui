<template>
  <see-popup
    :show="show"
    position="bottom"
    :is-round="true"
    :is-safe-area="isSafeArea"
    :is-close-on-click-overlay="isCloseOnClickOverlay"
    @update:show="onPopupShow"
    @on-open="emit('onOpen')"
    @on-close="emit('onClosed')"
  >
    <view class="see-number-keyboard" role="group" :aria-label="resolvedAria">
      <view v-if="title || isShowClose" class="see-number-keyboard__header">
        <text class="see-number-keyboard__title">{{ title }}</text>
        <text v-if="isShowClose" class="see-number-keyboard__close" role="button" :aria-label="resolvedCloseText" @tap="close">
          {{ resolvedCloseText }}
        </text>
      </view>

      <view class="see-number-keyboard__body">
        <view v-for="(row, rIdx) in keyRows" :key="'row-' + rIdx" class="see-number-keyboard__row">
          <view
            v-for="(key, kIdx) in row"
            :key="key + '-' + kIdx"
            class="see-number-keyboard__key"
            :class="{
              'see-number-keyboard__key--wide': key === '0' && mode === 'number',
              'see-number-keyboard__key--action': key === 'delete' || key === 'close' || key === 'extra',
              'see-number-keyboard__key--delete': key === 'delete',
              'see-number-keyboard__key--extra': key === 'extra'
            }"
            role="button"
            :aria-label="ariaForKey(key)"
            @tap="handleKey(key)"
          >
            <text class="see-number-keyboard__key-text">{{ labelForKey(key) }}</text>
          </view>
        </view>
      </view>
    </view>
  </see-popup>
</template>

<script lang="ts" setup>
/**
 * SeeNumberKeyboard 数字键盘
 * @description 底部弹出数字键盘，支持 number/decimal/idcard/custom 模式、随机排序、安全区与遮罩关闭
 * @tutorial https://www.seeuui.cn/components/number-keyboard/
 */
import { computed, ref, watch } from 'vue'
import SeePopup from '../see-popup/see-popup.vue'
import { useI18n } from '../../locale'
import type { SeeNumberKeyboardEmits, SeeNumberKeyboardExpose, SeeNumberKeyboardProps } from './type'

defineOptions({ name: 'SeeNumberKeyboard' })

const props = withDefaults(defineProps<SeeNumberKeyboardProps>(), {
  show: false,
  mode: 'number',
  extraKey: '',
  extraKeyValue: '',
  isShowClose: true,
  isShowDelete: true,
  isRandom: false,
  title: '',
  deleteText: '',
  closeText: '',
  isCloseOnClickOverlay: true,
  isSafeArea: true,
  maxLength: 0,
  modelValue: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeNumberKeyboardEmits>()
const { t } = useI18n()

const randomSeed = ref(0)

watch(
  () => props.show,
  (val) => {
    if (val && props.isRandom) {
      randomSeed.value += 1
    }
  }
)

const digits = computed(() => {
  const base = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
  if (!props.isRandom) return base
  // shuffle using seed for stable re-render within one open
  const arr = [...base]
  let seed = randomSeed.value + 17
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280
    const j = seed % (i + 1)
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
})

const extraValue = computed(() => props.extraKeyValue || props.extraKey || '')

const keyRows = computed(() => {
  const d = digits.value
  const rows: string[][] = [
    [d[0], d[1], d[2]],
    [d[3], d[4], d[5]],
    [d[6], d[7], d[8]]
  ]

  if (props.mode === 'number') {
    const last: string[] = [d[9]]
    if (props.isShowDelete) last.push('delete')
    rows.push(last)
  } else if (props.mode === 'decimal') {
    rows.push(['.', d[9], props.isShowDelete ? 'delete' : ''].filter(Boolean))
  } else if (props.mode === 'idcard') {
    rows.push(['X', d[9], props.isShowDelete ? 'delete' : ''].filter(Boolean))
  } else {
    // custom
    const last: string[] = []
    if (props.extraKey) last.push('extra')
    last.push(d[9])
    if (props.isShowDelete) last.push('delete')
    rows.push(last)
  }
  return rows
})

const resolvedCloseText = computed(() => props.closeText || t('numberKeyboard.close'))
const resolvedDeleteText = computed(() => props.deleteText || t('numberKeyboard.delete'))
const resolvedAria = computed(() => props.ariaLabel || props.title || t('numberKeyboard.aria'))

const labelForKey = (key: string) => {
  if (key === 'delete') return resolvedDeleteText.value
  if (key === 'extra') return props.extraKey
  return key
}

const ariaForKey = (key: string) => {
  if (key === 'delete') return resolvedDeleteText.value
  if (key === 'extra') return props.extraKey || extraValue.value
  return key
}

const canAppend = () => {
  if (props.maxLength <= 0) return true
  return (props.modelValue || '').length < props.maxLength
}

const handleKey = (key: string) => {
  if (key === 'delete') {
    emit('onDelete')
    if (props.modelValue) {
      emit('update:modelValue', props.modelValue.slice(0, -1))
    }
    return
  }

  const value = key === 'extra' ? extraValue.value : key
  if (!value) return
  if (!canAppend()) return
  emit('onInput', value)
  emit('update:modelValue', (props.modelValue || '') + value)
}

const open = () => {
  emit('update:show', true)
}

const close = () => {
  emit('update:show', false)
  emit('onClose')
}

const onPopupShow = (val: boolean) => {
  emit('update:show', val)
  if (!val) emit('onClose')
}

defineExpose<SeeNumberKeyboardExpose>({
  open,
  close
})
</script>

<style lang="scss" scoped>
.see-number-keyboard {
  width: 100%;
  background-color: var(--see-bg-color-secondary, #f2f3f5);
  padding-bottom: 8rpx;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx 28rpx 8rpx;
  }

  &__title {
    font-size: 28rpx;
    color: var(--see-tips-color, #909399);
  }

  &__close {
    font-size: 28rpx;
    color: var(--see-primary, #3c9cff);
    cursor: pointer;
  }

  &__body {
    padding: 8rpx 12rpx 16rpx;
  }

  &__row {
    display: flex;
    gap: 12rpx;
    margin-bottom: 12rpx;
  }

  &__key {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 92rpx;
    border-radius: 12rpx;
    background-color: var(--see-bg-color, #ffffff);
    box-shadow: 0 1px 0 rgba(0, 0, 0, 0.04);
    cursor: pointer;
    user-select: none;

    &--wide {
      flex: 2.05;
    }

    &--action {
      background-color: var(--see-border-four-color, #ebedf0);
    }

    &--delete {
      color: var(--see-content-color, #606266);
    }

    &--extra {
      color: var(--see-primary, #3c9cff);
      font-weight: 500;
    }

    &:active {
      opacity: 0.75;
    }
  }

  &__key-text {
    font-size: 36rpx;
    color: var(--see-main-color, #303133);
  }
}
</style>
