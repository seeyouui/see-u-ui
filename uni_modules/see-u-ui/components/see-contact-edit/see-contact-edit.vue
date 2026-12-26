<template>
  <view class="see-contact-edit" role="form" :aria-label="resolvedAriaLabel">
    <view class="see-contact-edit__fields">
      <view class="see-contact-edit__cell">
        <text class="see-contact-edit__label">{{ tNameLabel }}</text>
        <input
          class="see-contact-edit__input"
          type="text"
          :value="inner.name"
          :placeholder="resolvedNamePlaceholder"
          :maxlength="30"
          @input="onFieldInput('name', $event)"
        />
      </view>
      <view class="see-contact-edit__cell">
        <text class="see-contact-edit__label">{{ tTelLabel }}</text>
        <input
          class="see-contact-edit__input"
          type="number"
          :value="inner.tel"
          :placeholder="resolvedTelPlaceholder"
          :maxlength="20"
          @input="onFieldInput('tel', $event)"
        />
      </view>
      <view v-if="props.isShowSetDefault" class="see-contact-edit__cell see-contact-edit__cell--switch">
        <text class="see-contact-edit__label see-contact-edit__label--grow">{{ resolvedDefaultSwitchLabel }}</text>
        <see-switch :model-value="isDefaultChecked" @update:model-value="onDefaultChange" />
      </view>
    </view>
    <view class="see-contact-edit__actions">
      <view
        class="see-contact-edit__btn see-contact-edit__btn--save"
        :class="{ 'is-disabled': props.isDisableSave }"
        role="button"
        :aria-disabled="props.isDisableSave ? 'true' : undefined"
        :tabindex="props.isDisableSave ? -1 : 0"
        @tap="handleSave"
        @keydown="onButtonKeydown($event, handleSave)"
      >
        <text class="see-contact-edit__btn-text">{{ resolvedSaveText }}</text>
      </view>
      <view
        v-if="props.isShowDelete"
        class="see-contact-edit__btn see-contact-edit__btn--delete"
        role="button"
        tabindex="0"
        @tap="handleDelete"
        @keydown="onButtonKeydown($event, handleDelete)"
      >
        <text class="see-contact-edit__btn-text see-contact-edit__btn-text--delete">{{ resolvedDeleteText }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeContactEdit 联系人编辑
 * @description 联系人编辑表单：姓名、电话与默认联系人。
 * @tutorial https://www.seeuui.cn/components/contact-edit/
 */
import { computed, reactive, watch } from 'vue'
import { useI18n } from '../../locale'
import SeeSwitch from '../see-switch/see-switch.vue'
import type { ContactEditInfo, SeeContactEditProps, SeeContactEditEmits } from './type'

defineOptions({ name: 'SeeContactEdit' })

const { t } = useI18n()

const props = withDefaults(defineProps<SeeContactEditProps>(), {
  modelValue: () => ({}),
  isShowSetDefault: true,
  isShowDelete: false,
  saveButtonText: '',
  deleteButtonText: '',
  namePlaceholder: '',
  telPlaceholder: '',
  defaultSwitchLabel: '',
  isDisableSave: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeContactEditEmits>()

const emptyInfo = (): ContactEditInfo => ({
  name: '',
  tel: '',
  isDefault: false
})

const inner = reactive<ContactEditInfo>(emptyInfo())

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 文本字段统一转为字符串；数字（如数字类型的电话）会被转换，null / 对象转为空串 */
function toText(v: unknown): string {
  if (typeof v === 'string') return v
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : ''
  return ''
}

function syncFromModel(val?: ContactEditInfo) {
  // modelValue 为 null 或非对象时按空联系人处理
  const src: Record<string, unknown> = isRecord(val) ? val : {}
  Object.assign(inner, emptyInfo(), {
    id: typeof src.id === 'string' || typeof src.id === 'number' ? src.id : undefined,
    name: toText(src.name),
    tel: toText(src.tel),
    isDefault: !!src.isDefault
  })
}

watch(
  () => props.modelValue,
  (val) => {
    syncFromModel(val)
  },
  { immediate: true, deep: true }
)

const isDefaultChecked = computed(() => !!inner.isDefault)
const resolvedAriaLabel = computed(() => props.ariaLabel || t('contactEdit.ariaLabel') || '联系人编辑')
const resolvedNamePlaceholder = computed(() => props.namePlaceholder || t('contactEdit.namePlaceholder'))
const resolvedTelPlaceholder = computed(() => props.telPlaceholder || t('contactEdit.telPlaceholder'))
const resolvedDefaultSwitchLabel = computed(() => props.defaultSwitchLabel || t('contactEdit.defaultSwitchLabel'))
const resolvedSaveText = computed(() => props.saveButtonText || t('contactEdit.saveButtonText'))
const resolvedDeleteText = computed(() => props.deleteButtonText || t('contactEdit.deleteButtonText'))
const tNameLabel = computed(() => t('contactEdit.nameLabel'))
const tTelLabel = computed(() => t('contactEdit.telLabel'))

function snapshot(): ContactEditInfo {
  return {
    id: inner.id,
    name: inner.name || '',
    tel: inner.tel || '',
    isDefault: !!inner.isDefault
  }
}

function emitChange() {
  const value = snapshot()
  emit('update:modelValue', value)
  emit('onChange', value)
}

function onFieldInput(key: 'name' | 'tel', event: Event) {
  const target = event.target as HTMLInputElement | null
  const raw = (event as unknown as { detail?: { value?: string } }).detail?.value
  const value = raw != null ? String(raw) : target?.value != null ? String(target.value) : ''
  inner[key] = value
  emitChange()
}

function onDefaultChange(checked: boolean | string | number) {
  inner.isDefault = !!checked
  emitChange()
}

function validate(): string | null {
  const name = toText(inner.name).trim()
  // 电话中的空格（如 138 0013 8000）在校验时忽略
  const tel = toText(inner.tel).replace(/\s+/g, '')
  if (!name) return t('contactEdit.errorName')
  if (!tel) return t('contactEdit.errorTel')
  if (!/^1\d{10}$/.test(tel) && !/^\+?\d{6,20}$/.test(tel)) {
    return t('contactEdit.errorTelFormat')
  }
  return null
}

function handleSave() {
  if (props.isDisableSave) return
  const err = validate()
  if (err) {
    emit('onValidateError', err)
    return
  }
  const value = snapshot()
  emit('update:modelValue', value)
  emit('onSave', value)
}

function handleDelete() {
  emit('onDelete', snapshot())
}

// ==================== 键盘操作（H5） ====================

/** 保存 / 删除：Enter / Space 激活，阻止 Space 滚动页面，忽略长按重复 */
function onButtonKeydown(e: KeyboardEvent, handler: () => void) {
  // #ifdef H5
  if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handler()
  // #endif
}

defineExpose({
  validate,
  getValues: snapshot
})
</script>

<style lang="scss" scoped>
.see-contact-edit {
  width: 100%;
  box-sizing: border-box;
}

.see-contact-edit__fields {
  background: var(--see-bg-color, #fff);
  border-radius: 16rpx;
  overflow: hidden;
}

.see-contact-edit__cell {
  display: flex;
  align-items: center;
  min-height: 96rpx;
  padding: 20rpx 28rpx;
  box-sizing: border-box;
  border-bottom: 1px solid var(--see-border-four-color, #ebedf0);

  &:last-child {
    border-bottom: none;
  }
}

.see-contact-edit__cell--switch {
  justify-content: space-between;
}

.see-contact-edit__label {
  flex-shrink: 0;
  width: 120rpx;
  font-size: 28rpx;
  color: var(--see-main-color, #323233);
}

.see-contact-edit__label--grow {
  width: auto;
  flex: 1;
  padding-right: 24rpx;
}

.see-contact-edit__input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: var(--see-main-color, #323233);
  background: transparent;
}

.see-contact-edit__actions {
  margin-top: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 0 8rpx;
}

.see-contact-edit__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 44rpx;
  box-sizing: border-box;
}

.see-contact-edit__btn--save {
  background: var(--see-primary, #3c9cff);

  &.is-disabled {
    opacity: 0.5;
  }

  &:active:not(.is-disabled) {
    opacity: 0.85;
  }
}

.see-contact-edit__btn--delete {
  background: var(--see-bg-color, #fff);
  border: 1px solid var(--see-border-color, #dcdee0);

  &:active {
    background: var(--see-bg-color-secondary, #f7f8fa);
  }
}

.see-contact-edit__btn-text {
  font-size: 30rpx;
  font-weight: 500;
  color: var(--see-dark-text, #fff);
}

.see-contact-edit__btn-text--delete {
  color: var(--see-error, #f56c6c);
  font-weight: 400;
}
</style>
