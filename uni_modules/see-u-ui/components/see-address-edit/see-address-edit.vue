<template>
  <view class="see-address-edit" role="form" :aria-label="resolvedAriaLabel">
    <view class="see-address-edit__fields">
      <view class="see-address-edit__cell">
        <text class="see-address-edit__label">{{ tNameLabel }}</text>
        <input
          class="see-address-edit__input"
          type="text"
          :value="inner.name"
          :placeholder="resolvedNamePlaceholder"
          :maxlength="30"
          @input="onFieldInput('name', $event)"
        />
      </view>

      <view class="see-address-edit__cell">
        <text class="see-address-edit__label">{{ tTelLabel }}</text>
        <input
          class="see-address-edit__input"
          type="number"
          :value="inner.tel"
          :placeholder="resolvedTelPlaceholder"
          :maxlength="20"
          @input="onFieldInput('tel', $event)"
        />
      </view>

      <view
        v-if="props.isShowArea"
        class="see-address-edit__cell see-address-edit__cell--clickable"
        role="button"
        :aria-label="resolvedAreaPlaceholder"
        @tap="handleClickArea"
      >
        <text class="see-address-edit__label">{{ tAreaLabel }}</text>
        <text class="see-address-edit__value" :class="{ 'is-placeholder': !areaDisplay }">
          {{ areaDisplay || resolvedAreaPlaceholder }}
        </text>
        <text class="see-address-edit__arrow" aria-hidden="true">›</text>
      </view>

      <view v-if="props.isShowDetail" class="see-address-edit__cell see-address-edit__cell--top">
        <text class="see-address-edit__label">{{ tDetailLabel }}</text>
        <textarea
          class="see-address-edit__textarea"
          :value="inner.addressDetail"
          :placeholder="resolvedDetailPlaceholder"
          :maxlength="200"
          auto-height
          @input="onFieldInput('addressDetail', $event)"
        />
      </view>

      <view v-if="props.isShowPostal" class="see-address-edit__cell">
        <text class="see-address-edit__label">{{ tPostalLabel }}</text>
        <input
          class="see-address-edit__input"
          type="number"
          :value="inner.postalCode"
          :placeholder="resolvedPostalPlaceholder"
          :maxlength="10"
          @input="onFieldInput('postalCode', $event)"
        />
      </view>

      <view v-if="props.isShowSetDefault" class="see-address-edit__cell see-address-edit__cell--switch">
        <text class="see-address-edit__label see-address-edit__label--grow">{{ resolvedDefaultSwitchLabel }}</text>
        <see-switch :model-value="!!inner.isDefault" @update:model-value="onDefaultChange" />
      </view>
    </view>

    <view class="see-address-edit__actions">
      <view
        class="see-address-edit__btn see-address-edit__btn--save"
        :class="{ 'is-disabled': props.isDisableSave }"
        role="button"
        :aria-disabled="props.isDisableSave ? 'true' : undefined"
        @tap="handleSave"
      >
        <text class="see-address-edit__btn-text">{{ resolvedSaveText }}</text>
      </view>
      <view v-if="props.isShowDelete" class="see-address-edit__btn see-address-edit__btn--delete" role="button" @tap="handleDelete">
        <text class="see-address-edit__btn-text see-address-edit__btn-text--delete">{{ resolvedDeleteText }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAddressEdit 地址编辑
 * @description 收货地址编辑表单：姓名、电话、地区、详细地址、邮编与默认地址。
 * @tutorial https://www.seeuui.cn/components/address-edit/
 */
import { computed, reactive, watch } from 'vue'
import { useI18n } from '../../locale'
import SeeSwitch from '../see-switch/see-switch.vue'
import type { AddressEditInfo, SeeAddressEditProps, SeeAddressEditEmits } from './type'

defineOptions({ name: 'SeeAddressEdit' })

const { t } = useI18n()

const props = withDefaults(defineProps<SeeAddressEditProps>(), {
  modelValue: () => ({}),
  isShowArea: true,
  isShowDetail: true,
  isShowPostal: false,
  isShowSetDefault: true,
  isShowDelete: false,
  saveButtonText: '',
  deleteButtonText: '',
  namePlaceholder: '',
  telPlaceholder: '',
  areaPlaceholder: '',
  detailPlaceholder: '',
  postalPlaceholder: '',
  defaultSwitchLabel: '',
  isDisableSave: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeAddressEditEmits>()

const emptyInfo = (): AddressEditInfo => ({
  name: '',
  tel: '',
  areaCode: [],
  province: '',
  city: '',
  county: '',
  areaText: '',
  addressDetail: '',
  postalCode: '',
  isDefault: false
})

const inner = reactive<AddressEditInfo>(emptyInfo())

function syncFromModel(val?: AddressEditInfo) {
  const src = val || {}
  Object.assign(inner, emptyInfo(), {
    id: src.id,
    name: src.name ?? '',
    tel: src.tel ?? '',
    areaCode: Array.isArray(src.areaCode) ? [...src.areaCode] : [],
    province: src.province ?? '',
    city: src.city ?? '',
    county: src.county ?? '',
    areaText: src.areaText ?? '',
    addressDetail: src.addressDetail ?? '',
    postalCode: src.postalCode ?? '',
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

const areaDisplay = computed(() => {
  if (inner.areaText) return inner.areaText
  const parts = [inner.province, inner.city, inner.county].filter(Boolean)
  return parts.join(' ')
})

const resolvedAriaLabel = computed(() => props.ariaLabel || t('addressEdit.ariaLabel') || '地址编辑')
const resolvedNamePlaceholder = computed(() => props.namePlaceholder || t('addressEdit.namePlaceholder'))
const resolvedTelPlaceholder = computed(() => props.telPlaceholder || t('addressEdit.telPlaceholder'))
const resolvedAreaPlaceholder = computed(() => props.areaPlaceholder || t('addressEdit.areaPlaceholder'))
const resolvedDetailPlaceholder = computed(() => props.detailPlaceholder || t('addressEdit.detailPlaceholder'))
const resolvedPostalPlaceholder = computed(() => props.postalPlaceholder || t('addressEdit.postalPlaceholder'))
const resolvedDefaultSwitchLabel = computed(() => props.defaultSwitchLabel || t('addressEdit.defaultSwitchLabel'))
const resolvedSaveText = computed(() => props.saveButtonText || t('addressEdit.saveButtonText'))
const resolvedDeleteText = computed(() => props.deleteButtonText || t('addressEdit.deleteButtonText'))
const tNameLabel = computed(() => t('addressEdit.nameLabel'))
const tTelLabel = computed(() => t('addressEdit.telLabel'))
const tAreaLabel = computed(() => t('addressEdit.areaLabel'))
const tDetailLabel = computed(() => t('addressEdit.detailLabel'))
const tPostalLabel = computed(() => t('addressEdit.postalLabel'))

function snapshot(): AddressEditInfo {
  return {
    id: inner.id,
    name: inner.name || '',
    tel: inner.tel || '',
    areaCode: Array.isArray(inner.areaCode) ? [...inner.areaCode] : [],
    province: inner.province || '',
    city: inner.city || '',
    county: inner.county || '',
    areaText: inner.areaText || areaDisplay.value,
    addressDetail: inner.addressDetail || '',
    postalCode: inner.postalCode || '',
    isDefault: !!inner.isDefault
  }
}

function emitChange() {
  const value = snapshot()
  emit('update:modelValue', value)
  emit('onChange', value)
}

function onFieldInput(key: 'name' | 'tel' | 'addressDetail' | 'postalCode', event: Event) {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement | null
  const raw = (event as unknown as { detail?: { value?: string } }).detail?.value
  const value = raw != null ? String(raw) : target?.value != null ? String(target.value) : ''
  inner[key] = value
  emitChange()
}

function onDefaultChange(checked: boolean) {
  inner.isDefault = !!checked
  emitChange()
}

function handleClickArea() {
  emit('onClickArea', snapshot())
}

function validate(): string | null {
  const name = (inner.name || '').trim()
  const tel = (inner.tel || '').trim()
  if (!name) return t('addressEdit.errorName')
  if (!tel) return t('addressEdit.errorTel')
  if (!/^1\d{10}$/.test(tel) && !/^\+?\d{6,20}$/.test(tel)) {
    return t('addressEdit.errorTelFormat')
  }
  if (props.isShowArea && !areaDisplay.value) {
    return t('addressEdit.errorArea')
  }
  if (props.isShowDetail && !(inner.addressDetail || '').trim()) {
    return t('addressEdit.errorDetail')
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

defineExpose({
  /** 手动校验，返回错误文案或 null */
  validate,
  /** 当前快照 */
  getValues: snapshot
})
</script>

<style lang="scss" scoped>
.see-address-edit {
  width: 100%;
  box-sizing: border-box;
}

.see-address-edit__fields {
  background: var(--see-bg-color, #fff);
  border-radius: 16rpx;
  overflow: hidden;
}

.see-address-edit__cell {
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

.see-address-edit__cell--top {
  align-items: flex-start;
}

.see-address-edit__cell--clickable:active {
  background: var(--see-bg-color-secondary, #f7f8fa);
}

.see-address-edit__cell--switch {
  justify-content: space-between;
}

.see-address-edit__label {
  flex-shrink: 0;
  width: 160rpx;
  font-size: 28rpx;
  color: var(--see-main-color, #323233);
}

.see-address-edit__label--grow {
  width: auto;
  flex: 1;
  padding-right: 24rpx;
}

.see-address-edit__input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: var(--see-main-color, #323233);
  background: transparent;
}

.see-address-edit__textarea {
  flex: 1;
  min-width: 0;
  min-height: 80rpx;
  font-size: 28rpx;
  color: var(--see-main-color, #323233);
  line-height: 1.5;
  background: transparent;
}

.see-address-edit__value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: var(--see-main-color, #323233);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &.is-placeholder {
    color: var(--see-tips-color, #969799);
  }
}

.see-address-edit__arrow {
  flex-shrink: 0;
  margin-left: 8rpx;
  font-size: 36rpx;
  line-height: 1;
  color: var(--see-tips-color, #969799);
}

.see-address-edit__actions {
  margin-top: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 0 8rpx;
}

.see-address-edit__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 44rpx;
  box-sizing: border-box;
}

.see-address-edit__btn--save {
  background: var(--see-primary, #3c9cff);

  &.is-disabled {
    opacity: 0.5;
  }

  &:active:not(.is-disabled) {
    opacity: 0.85;
  }
}

.see-address-edit__btn--delete {
  background: var(--see-bg-color, #fff);
  border: 1px solid var(--see-border-color, #dcdee0);

  &:active {
    background: var(--see-bg-color-secondary, #f7f8fa);
  }
}

.see-address-edit__btn-text {
  font-size: 30rpx;
  font-weight: 500;
  color: var(--see-dark-text, #fff);
}

.see-address-edit__btn-text--delete {
  color: var(--see-error, #f56c6c);
  font-weight: 400;
}
</style>
