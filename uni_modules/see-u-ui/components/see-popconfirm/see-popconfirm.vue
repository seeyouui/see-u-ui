<template>
  <see-popover
    :show="show"
    trigger="manual"
    :position="position"
    :title="title"
    :width="width"
    :max-width="maxWidth"
    :offset="offset"
    :z-index="zIndex"
    :is-show-arrow="isShowArrow"
    :is-disabled="isDisabled"
    :is-close-on-click-outside="true"
    :is-close-on-click-content="false"
    @update:show="handleUpdateShow"
    @on-open="emit('onOpen')"
    @on-close="emit('onClose')"
  >
    <view class="see-popconfirm__trigger" :class="{ 'see-popconfirm__trigger--disabled': isDisabled }" @click.stop="handleTriggerClick">
      <slot />
    </view>

    <template #content>
      <view class="see-popconfirm" role="alertdialog" :aria-label="title || content || undefined">
        <view class="see-popconfirm__message">
          <text v-if="isShowIcon" class="see-popconfirm__icon" aria-hidden="true">!</text>
          <view class="see-popconfirm__text">
            <slot name="content">
              <text>{{ content }}</text>
            </slot>
          </view>
        </view>
      </view>
    </template>

    <template #footer>
      <view class="see-popconfirm__actions">
        <view
          v-if="isShowCancelBtn"
          class="see-popconfirm__btn see-popconfirm__btn--cancel"
          role="button"
          :aria-label="resolvedCancelText"
          @click.stop="handleCancel"
        >
          <text class="see-popconfirm__btn-text see-popconfirm__btn-text--cancel">{{ resolvedCancelText }}</text>
        </view>
        <view
          class="see-popconfirm__btn see-popconfirm__btn--confirm"
          :class="confirmBtnClass"
          role="button"
          :aria-label="resolvedConfirmText"
          :aria-disabled="isConfirmDisabled || isConfirmLoading ? 'true' : 'false'"
          :aria-busy="isConfirmLoading ? 'true' : 'false'"
          @click.stop="handleConfirm"
        >
          <view v-if="isConfirmLoading" class="see-popconfirm__loading">
            <view class="see-popconfirm__loading-ring" />
          </view>
          <text class="see-popconfirm__btn-text see-popconfirm__btn-text--confirm">{{ resolvedConfirmText }}</text>
        </view>
      </view>
    </template>
  </see-popover>
</template>

<script lang="ts" setup>
/**
 * SeePopconfirm 气泡确认框
 * @description 轻量气泡式二次确认，点击触发器弹出确认/取消操作，适合删除等高危轻操作
 * @tutorial https://www.seeuui.cn/components/popconfirm/
 * @property {Boolean} show 是否显示（v-model）
 * @property {String} title 标题
 * @property {String} content 确认文案
 * @property {String} position 弹出位置
 * @property {String} confirmText 确认按钮文字
 * @property {String} cancelText 取消按钮文字
 * @property {Boolean} isShowCancelBtn 是否显示取消按钮
 * @property {String} confirmType 确认按钮类型
 * @property {Boolean} isConfirmLoading 确认按钮加载中
 * @property {Boolean} isConfirmDisabled 确认按钮禁用
 * @property {Boolean} isShowIcon 是否显示警示图标
 * @property {Boolean} isDisabled 是否禁用
 * @property {Boolean} isShowArrow 是否显示箭头
 * @property {Number} offset 偏移距离
 * @property {Number} zIndex z-index
 * @property {String} width 气泡宽度
 * @property {String} maxWidth 最大宽度
 * @property {Function} beforeClose 关闭前钩子
 * @event {Function} onConfirm 点击确认
 * @event {Function} onCancel 点击取消
 * @event {Function} onOpen 打开时触发
 * @event {Function} onClose 关闭时触发
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { SeePopconfirmProps, SeePopconfirmEmits } from './type'
import SeePopover from '../see-popover/see-popover.vue'

defineOptions({ name: 'SeePopconfirm' })

const { t } = useI18n()

const props = withDefaults(defineProps<SeePopconfirmProps>(), {
  show: false,
  title: '',
  content: '',
  position: 'top',
  confirmText: '',
  cancelText: '',
  isShowCancelBtn: true,
  confirmType: 'primary',
  isConfirmLoading: false,
  isConfirmDisabled: false,
  isShowIcon: true,
  isDisabled: false,
  isShowArrow: true,
  offset: 12,
  zIndex: 2000,
  width: 'auto',
  maxWidth: '560rpx',
  beforeClose: null
})

const emit = defineEmits<SeePopconfirmEmits>()

const resolvedConfirmText = computed(() => props.confirmText || t('popconfirm.confirm'))
const resolvedCancelText = computed(() => props.cancelText || t('popconfirm.cancel'))

const confirmBtnClass = computed(() => [
  'see-popconfirm__btn--' + props.confirmType,
  {
    'see-popconfirm__btn--loading': props.isConfirmLoading,
    'see-popconfirm__btn--disabled': props.isConfirmDisabled
  }
])

const handleTriggerClick = () => {
  if (props.isDisabled) return
  emit('update:show', !props.show)
}

const handleUpdateShow = (value: boolean) => {
  emit('update:show', value)
}

const handleConfirm = async () => {
  if (props.isConfirmLoading || props.isConfirmDisabled) return
  if (props.beforeClose) {
    const canClose = await props.beforeClose('confirm')
    if (canClose === false) return
  }
  emit('onConfirm')
  emit('update:show', false)
}

const handleCancel = async () => {
  if (props.beforeClose) {
    const canClose = await props.beforeClose('cancel')
    if (canClose === false) return
  }
  emit('onCancel')
  emit('update:show', false)
}

defineExpose({
  open: () => {
    if (props.isDisabled) return
    emit('update:show', true)
  },
  close: () => emit('update:show', false)
})
</script>

<style lang="scss" scoped>
.see-popconfirm {
  &__trigger {
    display: inline-block;

    &--disabled {
      opacity: 0.5;
      pointer-events: none;
    }
  }

  &__message {
    display: flex;
    align-items: flex-start;
    gap: 12rpx;
    min-width: 200rpx;
  }

  &__icon {
    flex-shrink: 0;
    width: 36rpx;
    height: 36rpx;
    margin-top: 2rpx;
    border-radius: 50%;
    background: var(--see-warning, #e6a23c);
    color: #fff;
    font-size: 24rpx;
    font-weight: 700;
    line-height: 36rpx;
    text-align: center;
  }

  &__text {
    flex: 1;
    min-width: 0;
    font-size: 28rpx;
    line-height: 1.5;
    color: var(--see-content-color, #606266);
    word-break: break-word;
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 16rpx;
  }

  &__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 96rpx;
    padding: 8rpx 20rpx;
    border-radius: 8rpx;
    box-sizing: border-box;

    &--cancel {
      background: var(--see-fill-color-light, #f5f7fa);
    }

    &--confirm {
      background: var(--see-primary, #2979ff);

      &.see-popconfirm__btn--danger {
        background: var(--see-error, #f56c6c);
      }

      &.see-popconfirm__btn--warning {
        background: var(--see-warning, #e6a23c);
      }

      &.see-popconfirm__btn--loading,
      &.see-popconfirm__btn--disabled {
        opacity: 0.6;
        pointer-events: none;
      }
    }
  }

  &__btn-text {
    font-size: 24rpx;
    line-height: 1.2;

    &--cancel {
      color: var(--see-content-color, #606266);
    }

    &--confirm {
      color: #fff;
      font-weight: 500;
    }
  }

  &__loading {
    margin-right: 8rpx;
  }

  &__loading-ring {
    width: 24rpx;
    height: 24rpx;
    border: 3rpx solid rgba(255, 255, 255, 0.45);
    border-top-color: #fff;
    border-radius: 50%;
    animation: see-popconfirm-spin 0.8s linear infinite;
  }
}

@keyframes see-popconfirm-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
