<template>
  <view ref="rootRef" class="see-contact-list" role="list" :aria-label="resolvedAriaLabel">
    <view v-if="!safeList.length" class="see-contact-list__empty">
      <slot name="empty">
        <text class="see-contact-list__empty-text">暂无联系人</text>
      </slot>
    </view>

    <view
      v-for="(item, index) in safeList"
      :key="item.id"
      class="see-contact-list__item"
      :class="{ 'see-contact-list__item--disabled': item.isDisabled }"
      role="listitem"
      :aria-selected="isChecked(item)"
      :aria-disabled="item.isDisabled ? 'true' : undefined"
      :data-index="index"
      :tabindex="itemTabIndex(index)"
      @tap="handleClickItem(item, index)"
      @keydown="handleItemKeydown($event, item, index)"
    >
      <view class="see-contact-list__radio" :style="radioStyle(item)" aria-hidden="true">
        <view v-if="isChecked(item)" class="see-contact-list__radio-dot" />
      </view>
      <view class="see-contact-list__content">
        <view class="see-contact-list__row">
          <text class="see-contact-list__name">{{ item.name }}</text>
          <text v-if="item.isDefault && defaultTagText" class="see-contact-list__tag">{{ defaultTagText }}</text>
        </view>
        <text class="see-contact-list__tel">{{ item.tel }}</text>
      </view>
      <view
        class="see-contact-list__edit"
        role="button"
        :aria-label="'编辑' + item.name"
        tabindex="0"
        @tap.stop="handleEdit(item, index)"
        @keydown.stop="onButtonKeydown($event, () => handleEdit(item, index))"
      >
        <slot name="edit-icon">
          <text class="see-contact-list__edit-icon">✎</text>
        </slot>
      </view>
    </view>

    <view v-if="isShowAddButton" class="see-contact-list__bottom">
      <view
        class="see-contact-list__add"
        role="button"
        :aria-label="addText"
        tabindex="0"
        @tap="emit('onAdd')"
        @keydown="onButtonKeydown($event, () => emit('onAdd'))"
      >
        <text class="see-contact-list__add-text">{{ addText }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeContactList 联系人列表
 * @description 联系人列表。支持选中、默认标签、编辑与底部新建。
 * @tutorial https://www.seeuui.cn/components/contact-list/
 */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { SeeContactListProps, SeeContactListEmits, ContactListItem } from './type'

defineOptions({ name: 'SeeContactList' })

const props = withDefaults(defineProps<SeeContactListProps>(), {
  modelValue: '',
  list: () => [],
  defaultTagText: '默认',
  addText: '新建联系人',
  isShowAddButton: true,
  checkedColor: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeContactListEmits>()

const rootRef = ref<unknown>(null)
let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

const resolvedAriaLabel = computed(() => props.ariaLabel || '联系人列表')
const activeColor = computed(() => props.checkedColor || 'var(--see-primary, #3c9cff)')

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'

/** list 非数组时按空列表处理；null / 非对象的条目会被忽略 */
const safeList = computed<ContactListItem[]>(() => {
  const raw: unknown = props.list
  if (!Array.isArray(raw)) return []
  return raw.filter((o): o is ContactListItem => isRecord(o))
})

const isChecked = (item: ContactListItem) => String(item.id) === String(props.modelValue)

const radioStyle = (item: ContactListItem) => {
  if (!isChecked(item)) return undefined
  return {
    borderColor: activeColor.value,
    background: activeColor.value
  }
}

const handleClickItem = (item: ContactListItem, index: number) => {
  emit('onClickItem', item, index)
  // 禁用的联系人不改变选中
  if (item.isDisabled) return
  if (String(item.id) === String(props.modelValue)) return
  emit('update:modelValue', item.id)
  emit('onSelect', item, index)
}

const handleEdit = (item: ContactListItem, index: number) => {
  emit('onEdit', item, index)
}

// ==================== 键盘操作（H5） ====================

/** roving tabindex：第一个选中且可用的联系人，否则第一个可用联系人 */
const focusableIndex = computed(() => {
  const list = safeList.value
  const selected = list.findIndex((item) => !item.isDisabled && isChecked(item))
  if (selected !== -1) return selected
  return list.findIndex((item) => !item.isDisabled)
})

const itemTabIndex = (index: number) => {
  if (safeList.value[index]?.isDisabled) return -1
  return index === focusableIndex.value ? 0 : -1
}

const isActivateKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar'

/** 编辑 / 新增按钮：Enter / Space 激活，阻止 Space 滚动页面，忽略长按重复 */
const onButtonKeydown = (e: KeyboardEvent, handler: () => void) => {
  // #ifdef H5
  if (!isActivateKey(e)) return
  e.preventDefault?.()
  e.stopPropagation?.()
  if (e.repeat) return
  handler()
  // #endif
}

const focusItem = (index: number) => {
  nextTick(() => {
    if (isUnmounted) return
    const raw = rootRef.value as { $el?: HTMLElement } | HTMLElement | null
    const root = raw && '$el' in raw ? raw.$el : (raw as HTMLElement | null)
    const items = root && root.querySelectorAll ? Array.from(root.querySelectorAll('.see-contact-list__item[data-index]')) : []
    const target = items.find((n) => n.getAttribute('data-index') === String(index)) as HTMLElement | undefined
    if (target && typeof target.focus === 'function') target.focus()
  })
}

const handleItemKeydown = (e: KeyboardEvent, item: ContactListItem, index: number) => {
  // #ifdef H5
  if (isUnmounted) return
  if (isActivateKey(e)) {
    e.preventDefault?.()
    if (e.repeat) return
    handleClickItem(item, index)
    return
  }
  const list = safeList.value
  const enabled = list.map((_, i) => i).filter((i) => !list[i].isDisabled)
  if (enabled.length === 0) return
  const current = enabled.indexOf(index)
  let target: number | undefined
  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowRight':
      target = enabled[(Math.max(current, 0) + 1) % enabled.length]
      break
    case 'ArrowUp':
    case 'ArrowLeft':
      target = enabled[(Math.max(current, 0) - 1 + enabled.length) % enabled.length]
      break
    case 'Home':
      target = enabled[0]
      break
    case 'End':
      target = enabled[enabled.length - 1]
      break
    default:
      return
  }
  e.preventDefault?.()
  if (target === undefined || target === index) return
  // 方向键只移动焦点，不改变选中项
  focusItem(target)
  // #endif
}
</script>

<style lang="scss" scoped>
.see-contact-list {
  width: 100%;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}

.see-contact-list__empty {
  padding: 80rpx 24rpx;
  text-align: center;
}

.see-contact-list__empty-text {
  font-size: 28rpx;
  color: var(--see-tips-color, #969799);
}

.see-contact-list__item--disabled {
  opacity: 0.55;
}

.see-contact-list__item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  margin-bottom: 16rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-contact-list__radio {
  flex-shrink: 0;
  width: 36rpx;
  height: 36rpx;
  margin-right: 20rpx;
  border-radius: 50%;
  border: 2rpx solid var(--see-border-color, #c8c9cc);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background: transparent;
}

.see-contact-list__radio-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: var(--see-dark-text, #fff);
}

.see-contact-list__content {
  flex: 1;
  min-width: 0;
}

.see-contact-list__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 8rpx;
}

.see-contact-list__name {
  font-size: 30rpx;
  font-weight: 500;
  color: var(--see-text-color, #323233);
  margin-right: 12rpx;
}

.see-contact-list__tag {
  font-size: 20rpx;
  line-height: 1.2;
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
  color: var(--see-primary, #3c9cff);
  background: var(--see-primary-light, #ecf5ff);
}

.see-contact-list__tel {
  display: block;
  font-size: 26rpx;
  color: var(--see-tips-color, #969799);
}

.see-contact-list__edit {
  flex-shrink: 0;
  padding: 12rpx 8rpx 12rpx 20rpx;
}

.see-contact-list__edit-icon {
  font-size: 32rpx;
  color: var(--see-tips-color, #969799);
}

.see-contact-list__bottom {
  position: sticky;
  bottom: 0;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-bottom-bar-shadow, 0 -4rpx 16rpx rgba(0, 0, 0, 0.06));
}

.see-contact-list__add {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80rpx;
  border-radius: 999rpx;
  background: var(--see-primary, #3c9cff);
}

.see-contact-list__add-text {
  font-size: 28rpx;
  font-weight: 500;
  color: var(--see-dark-text, #fff);
}
</style>
