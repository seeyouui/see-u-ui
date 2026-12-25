<template>
  <view class="see-pagination" :class="{ 'see-pagination--disabled': isDisabled }">
    <!-- 总数 -->
    <text v-if="isShowTotal" class="see-pagination__total">{{ t('pagination.total', { total: safeTotal }) }}</text>

    <!-- button 模式 -->
    <template v-if="mode === 'button'">
      <view
        class="see-pagination__btn"
        :class="{ 'see-pagination__btn--disabled': isPrevDisabled }"
        role="button"
        :aria-disabled="isPrevDisabled ? 'true' : 'false'"
        :tabindex="isPrevDisabled ? -1 : 0"
        @tap="handlePrev"
        @keydown="handleKeydown($event, handlePrev)"
      >
        <text class="see-pagination__btn-text">{{ prevText }}</text>
      </view>
      <text class="see-pagination__current">{{ currentPage }}</text>
      <text class="see-pagination__separator">/</text>
      <text class="see-pagination__total-pages">{{ totalPages }}</text>
      <view
        class="see-pagination__btn"
        :class="{ 'see-pagination__btn--disabled': isNextDisabled }"
        role="button"
        :aria-disabled="isNextDisabled ? 'true' : 'false'"
        :tabindex="isNextDisabled ? -1 : 0"
        @tap="handleNext"
        @keydown="handleKeydown($event, handleNext)"
      >
        <text class="see-pagination__btn-text">{{ nextText }}</text>
      </view>
    </template>

    <!-- simple 模式 -->
    <template v-if="mode === 'simple'">
      <view
        class="see-pagination__btn"
        :class="{ 'see-pagination__btn--disabled': isPrevDisabled }"
        role="button"
        :aria-disabled="isPrevDisabled ? 'true' : 'false'"
        :tabindex="isPrevDisabled ? -1 : 0"
        @tap="handlePrev"
        @keydown="handleKeydown($event, handlePrev)"
      >
        <text class="see-pagination__btn-text">{{ prevText }}</text>
      </view>
      <text class="see-pagination__simple-text">{{ currentPage }} / {{ totalPages }}</text>
      <view
        class="see-pagination__btn"
        :class="{ 'see-pagination__btn--disabled': isNextDisabled }"
        role="button"
        :aria-disabled="isNextDisabled ? 'true' : 'false'"
        :tabindex="isNextDisabled ? -1 : 0"
        @tap="handleNext"
        @keydown="handleKeydown($event, handleNext)"
      >
        <text class="see-pagination__btn-text">{{ nextText }}</text>
      </view>
    </template>

    <!-- number 模式 -->
    <template v-if="currentMode === 'number'">
      <view
        class="see-pagination__btn"
        :class="{ 'see-pagination__btn--disabled': isPrevDisabled }"
        role="button"
        :aria-disabled="isPrevDisabled ? 'true' : 'false'"
        :tabindex="isPrevDisabled ? -1 : 0"
        @tap="handlePrev"
        @keydown="handleKeydown($event, handlePrev)"
      >
        <text class="see-pagination__btn-text">{{ prevText }}</text>
      </view>

      <view class="see-pagination__pages">
        <view
          v-for="(page, index) in displayPages"
          :key="index"
          class="see-pagination__page"
          :class="{
            'see-pagination__page--active': page === currentPage,
            'see-pagination__page--ellipsis': page === '...'
          }"
          :role="page === '...' ? undefined : 'button'"
          :aria-current="page === currentPage ? 'page' : undefined"
          :aria-disabled="page !== '...' && isDisabled ? 'true' : undefined"
          :tabindex="page === '...' ? undefined : isDisabled ? -1 : 0"
          @tap="handlePageClick(page)"
          @keydown="handlePageKeydown($event, page)"
        >
          <text class="see-pagination__page-text">{{ page }}</text>
        </view>
      </view>

      <view
        class="see-pagination__btn"
        :class="{ 'see-pagination__btn--disabled': isNextDisabled }"
        role="button"
        :aria-disabled="isNextDisabled ? 'true' : 'false'"
        :tabindex="isNextDisabled ? -1 : 0"
        @tap="handleNext"
        @keydown="handleKeydown($event, handleNext)"
      >
        <text class="see-pagination__btn-text">{{ nextText }}</text>
      </view>
    </template>

    <!-- 每页条数选择器 -->
    <view v-if="isShowSizeChanger" class="see-pagination__size-changer" role="group" :aria-label="t('pagination.demo.perPage', { pageSize })">
      <view
        v-for="size in sizeOptions"
        :key="size"
        class="see-pagination__size-option"
        :class="{ 'see-pagination__size-option--active': size === safePageSize }"
        role="button"
        :aria-pressed="size === safePageSize ? 'true' : 'false'"
        :aria-disabled="isDisabled ? 'true' : 'false'"
        :tabindex="isDisabled ? -1 : 0"
        @tap="handleSizeChange(size)"
        @keydown="handleSizeKeydown($event, size)"
      >
        <text class="see-pagination__size-text">{{ size }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount } from 'vue'
import { useI18n } from '../../locale'
import type { SeePaginationProps, SeePaginationEmits } from './type'

defineOptions({ name: 'SeePagination' })

const { t } = useI18n()

/** ---------- props ---------- */
const props = withDefaults(defineProps<SeePaginationProps>(), {
  modelValue: 1,
  total: 0,
  pageSize: 10,
  mode: 'number',
  maxPages: 7,
  isShowTotal: false,
  isShowSizeChanger: false,
  pageSizeOptions: () => [10, 20, 50, 100],
  prevText: '‹',
  nextText: '›',
  isDisabled: false
})

/** ---------- emits ---------- */
const emit = defineEmits<SeePaginationEmits>()

/** ---------- computed ---------- */
let isUnmounted = false
onBeforeUnmount(() => {
  isUnmounted = true
})

const toNumber = (val: unknown) => {
  const n = typeof val === 'string' && val.trim() !== '' ? Number(val) : val
  return typeof n === 'number' && Number.isFinite(n) ? n : NaN
}

// 非法的 total（NaN / 负数 / 非数字）按 0 处理，非法的 pageSize（0 / 负数 / NaN）回退为默认值 10
const safeTotal = computed(() => {
  const n = toNumber(props.total)
  return Number.isFinite(n) && n > 0 ? n : 0
})

const safePageSize = computed(() => {
  const n = toNumber(props.pageSize)
  return Number.isFinite(n) && n >= 1 ? n : 10
})

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(safeTotal.value / safePageSize.value))
})

// 当前页收敛到 [1, totalPages]，非法值（NaN / 0 / 负数）按第 1 页处理
const currentPage = computed(() => {
  const n = toNumber(props.modelValue)
  if (!Number.isFinite(n)) return 1
  return Math.min(totalPages.value, Math.max(1, Math.floor(n)))
})

const safeMaxPages = computed(() => {
  const n = toNumber(props.maxPages)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 7
})

const currentMode = computed(() => (props.mode === 'button' || props.mode === 'simple' ? props.mode : 'number'))

const sizeOptions = computed(() =>
  Array.isArray(props.pageSizeOptions) ? props.pageSizeOptions.filter((size) => Number.isFinite(toNumber(size)) && toNumber(size) >= 1) : []
)

const isPrevDisabled = computed(() => props.isDisabled || currentPage.value <= 1)
const isNextDisabled = computed(() => props.isDisabled || currentPage.value >= totalPages.value)

const displayPages = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  const max = safeMaxPages.value

  if (total <= max) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: (number | string)[] = []
  const half = Math.floor(max / 2)
  let start = Math.max(1, current - half)
  let end = Math.min(total, start + max - 1)

  // 调整 start 确保显示 max 个页码
  if (end - start + 1 < max) {
    start = Math.max(1, end - max + 1)
  }

  // 首页
  if (start > 1) {
    pages.push(1)
    if (start > 2) {
      pages.push('...')
    }
  }

  // 中间页码
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  // 尾页
  if (end < total) {
    if (end < total - 1) {
      pages.push('...')
    }
    pages.push(total)
  }

  return pages
})

/** ---------- methods ---------- */
const handlePrev = () => {
  if (isUnmounted || isPrevDisabled.value) return
  goToPage(currentPage.value - 1)
}

const handleNext = () => {
  if (isUnmounted || isNextDisabled.value) return
  goToPage(currentPage.value + 1)
}

const handlePageClick = (page: number | string) => {
  if (isUnmounted || props.isDisabled) return
  if (page === '...' || typeof page !== 'number') return
  goToPage(page)
}

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  // 当前页不重复触发；modelValue 越界时点击收敛后的当前页会把值修正回来
  if (page === props.modelValue) return
  emit('update:modelValue', page)
  emit('onChange', page, safePageSize.value)
}

const handleSizeChange = (size: number) => {
  if (isUnmounted || props.isDisabled || size === props.pageSize) return
  if (!Number.isFinite(toNumber(size)) || toNumber(size) < 1) return
  const firstIndex = (currentPage.value - 1) * safePageSize.value
  const nextTotalPages = Math.max(1, Math.ceil(safeTotal.value / size))
  const nextPage = Math.min(nextTotalPages, Math.max(1, Math.floor(firstIndex / size) + 1))
  emit('onChange', nextPage, size)
  if (nextPage !== props.modelValue) emit('update:modelValue', nextPage)
}

/** ---------- 键盘操作（H5） ---------- */
const isActivateKey = (e: KeyboardEvent) => {
  const key = e.key
  if (key !== 'Enter' && key !== ' ' && key !== 'Spacebar') return false
  e.preventDefault?.()
  return !e.repeat
}

const handleKeydown = (e: KeyboardEvent, action: () => void) => {
  // #ifdef H5
  if (isActivateKey(e)) action()
  // #endif
}

const handlePageKeydown = (e: KeyboardEvent, page: number | string) => {
  // #ifdef H5
  if (isActivateKey(e)) handlePageClick(page)
  // #endif
}

const handleSizeKeydown = (e: KeyboardEvent, size: number) => {
  // #ifdef H5
  if (isActivateKey(e)) handleSizeChange(size)
  // #endif
}
</script>

<style lang="scss" scoped>
.see-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--see-pagination-height, 80rpx);
  padding: 0 16rpx;
  box-sizing: border-box;

  &--disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  &__total {
    font-size: 24rpx;
    color: var(--see-tips-color);
    margin-right: 16rpx;
  }

  &__btn {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: var(--see-pagination-button-size, 72rpx);
    height: var(--see-pagination-button-size, 72rpx);
    padding: 0 12rpx;
    background: var(--see-pagination-button-bg, var(--see-info));
    border-radius: 8rpx;
    box-sizing: border-box;

    &--disabled {
      opacity: 0.5;
      pointer-events: none;
    }
  }

  &__btn-text {
    font-size: 28rpx;
    color: var(--see-main-color);
  }

  &__current {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--see-pagination-active-bg, var(--see-primary));
    margin: 0 8rpx;
  }

  &__separator {
    font-size: 24rpx;
    color: var(--see-tips-color);
    margin: 0 4rpx;
  }

  &__total-pages {
    font-size: 28rpx;
    color: var(--see-content-color);
    margin-right: 8rpx;
  }

  &__simple-text {
    font-size: 28rpx;
    color: var(--see-content-color);
    margin: 0 16rpx;
  }

  &__pages {
    display: flex;
    align-items: center;
    margin: 0 8rpx;
  }

  &__page {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 56rpx;
    height: 56rpx;
    margin: 0 4rpx;
    border-radius: 8rpx;
    box-sizing: border-box;

    &--active {
      background: var(--see-pagination-active-bg, var(--see-primary));

      .see-pagination__page-text {
        color: var(--see-pagination-active-color, var(--see-dark-text, #ffffff));
      }
    }

    &--ellipsis {
      pointer-events: none;
    }
  }

  &__page-text {
    font-size: 26rpx;
    color: var(--see-content-color);
  }

  &__size-changer {
    display: flex;
    align-items: center;
    gap: 8rpx;
    margin-left: 16rpx;
  }

  &__size-option {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 56rpx;
    height: 56rpx;
    padding: 0 12rpx;
    border-radius: 8rpx;
    background: var(--see-bg-color-secondary, #f7f8fa);

    &--active {
      background: var(--see-primary);

      .see-pagination__size-text {
        color: var(--see-dark-text, #fff);
      }
    }
  }

  &__size-text {
    font-size: 24rpx;
    color: var(--see-content-color);
  }
}
</style>
