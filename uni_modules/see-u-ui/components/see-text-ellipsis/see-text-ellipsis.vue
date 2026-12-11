<template>
  <view class="see-text-ellipsis" :class="rootClass">
    <!-- 隐藏测量节点：无行数限制，用于判断是否溢出 -->
    <text :id="measureId" class="see-text-ellipsis__measure" aria-hidden="true">{{ rawContent }}</text>
    <text :id="contentId" class="see-text-ellipsis__content" :class="contentClass" :style="contentStyle" role="text">{{ displayContent }}</text>
    <text v-if="showAction" class="see-text-ellipsis__action" role="button" :aria-expanded="expanded ? 'true' : 'false'" @tap.stop="onToggle">
      {{ actionText }}
    </text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeTextEllipsis 文本省略
 * @description 对长文本按行数省略，支持展开/收起与首/中/尾省略位置
 * @tutorial https://www.seeuui.cn/components/text-ellipsis/
 * @property {String} content 文本内容
 * @property {Number} rows 展示行数
 * @property {String} expandText 展开文案
 * @property {String} collapseText 收起文案
 * @property {String} dots 省略号
 * @property {'start'|'middle'|'end'} position 省略位置
 * @property {Boolean} isExpandable 是否可展开
 * @property {String} customClass 自定义 class
 * @event {Function} onClickAction 点击操作按钮
 * @event {Function} onExpand 展开
 * @event {Function} onCollapse 收起
 */
import { computed, getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue'
import type { SeeTextEllipsisEmits, SeeTextEllipsisProps, TextEllipsisPosition } from './type'

defineOptions({ name: 'SeeTextEllipsis' })

const props = withDefaults(defineProps<SeeTextEllipsisProps>(), {
  content: '',
  rows: 1,
  expandText: '展开',
  collapseText: '收起',
  dots: '...',
  position: 'end',
  isExpandable: true,
  customClass: ''
})

const emit = defineEmits<SeeTextEllipsisEmits>()

const uid = Math.random().toString(36).slice(2, 10)
const contentId = 'see-te-c-' + uid
const measureId = 'see-te-m-' + uid

const expanded = ref(false)
const isOverflowing = ref(false)
const instance = getCurrentInstance()

const rawContent = computed(() => {
  if (props.content) return props.content
  // 插槽文本由调用方负责；无 content 时展示空串，插槽仍渲染在外层由业务包一层
  return ''
})

const effectivePosition = computed<TextEllipsisPosition>(() => {
  if (props.rows > 1) return 'end'
  return props.position || 'end'
})

const truncateByPosition = (text: string, maxChars: number, position: TextEllipsisPosition) => {
  if (!text || text.length <= maxChars) return text
  const dots = props.dots || '...'
  if (position === 'start') {
    return dots + text.slice(text.length - maxChars)
  }
  if (position === 'middle') {
    const left = Math.ceil(maxChars / 2)
    const right = Math.floor(maxChars / 2)
    return text.slice(0, left) + dots + text.slice(text.length - right)
  }
  return text.slice(0, maxChars) + dots
}

/** 单行且非 end：用字符截断近似（跨端无 DOM Range） */
const displayContent = computed(() => {
  const text = rawContent.value
  if (expanded.value || effectivePosition.value === 'end') return text
  // 粗略按行宽估算：约 20 字/行（手机），可被 CSS 再次裁切
  const approx = Math.max(4, 20 * Math.max(1, props.rows))
  return truncateByPosition(text, approx, effectivePosition.value)
})

const contentClass = computed(() => ({
  'see-text-ellipsis__content--collapsed': !expanded.value && effectivePosition.value === 'end',
  'see-text-ellipsis__content--start': !expanded.value && effectivePosition.value === 'start',
  'see-text-ellipsis__content--middle': !expanded.value && effectivePosition.value === 'middle'
}))

const contentStyle = computed(() => {
  if (expanded.value || effectivePosition.value !== 'end') return {}
  return {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical' as const,
    WebkitLineClamp: String(props.rows),
    overflow: 'hidden',
    wordBreak: 'break-all' as const
  }
})

const rootClass = computed(() => [props.customClass].filter(Boolean))

const showAction = computed(() => props.isExpandable && (isOverflowing.value || expanded.value))
const actionText = computed(() => (expanded.value ? props.collapseText : props.expandText))

const measureOverflow = () => {
  nextTick(() => {
    // #ifdef H5
    try {
      const contentEl = typeof document !== 'undefined' ? document.getElementById(contentId) : null
      const measureEl = typeof document !== 'undefined' ? document.getElementById(measureId) : null
      if (contentEl && measureEl) {
        // 收起态：内容区受限高度 < 完整文本高度 → 溢出
        const collapsed = !expanded.value
        if (collapsed) {
          isOverflowing.value = measureEl.scrollHeight > contentEl.clientHeight + 1
        } else {
          // 展开态保持可收起：用行高 * rows 估算阈值
          const lineHeight = parseFloat(getComputedStyle(contentEl).lineHeight || '20') || 20
          const limit = lineHeight * Math.max(1, props.rows)
          isOverflowing.value = measureEl.scrollHeight > limit + 1
        }
        return
      }
    } catch {
      /* noop */
    }
    // #endif

    try {
      const query = uni.createSelectorQuery().in(instance)
      query.select('#' + contentId).boundingClientRect()
      query.select('#' + measureId).boundingClientRect()
      query.exec((res: Array<{ height?: number } | null> | null) => {
        const contentRect = res?.[0]
        const measureRect = res?.[1]
        if (!contentRect || !measureRect) return
        if (!expanded.value) {
          isOverflowing.value = (measureRect.height || 0) > (contentRect.height || 0) + 1
        } else {
          // 展开后仍允许收起：测量节点高度超过「约 rows 行」
          const approxLine = Math.max(16, (contentRect.height || 20) / Math.max(rawContent.value.split('\n').length, 3))
          isOverflowing.value = (measureRect.height || 0) > approxLine * Math.max(1, props.rows) + 1
        }
      })
    } catch {
      // 无法测量时：内容较长则显示操作，避免永久无法展开
      isOverflowing.value = rawContent.value.length > 24 * Math.max(1, props.rows)
    }
  })
}

const onToggle = () => {
  const next = !expanded.value
  expanded.value = next
  emit('onClickAction', next)
  if (next) emit('onExpand')
  else emit('onCollapse')
  measureOverflow()
}

const toggle = (value?: boolean) => {
  const next = typeof value === 'boolean' ? value : !expanded.value
  if (next === expanded.value) return
  expanded.value = next
  emit('onClickAction', next)
  if (next) emit('onExpand')
  else emit('onCollapse')
  measureOverflow()
}

watch(
  () => [props.content, props.rows, props.position, props.isExpandable] as const,
  () => {
    if (!props.isExpandable) {
      expanded.value = false
      isOverflowing.value = false
      return
    }
    measureOverflow()
  }
)

onMounted(() => {
  measureOverflow()
})

defineExpose({ toggle })
</script>

<style lang="scss" scoped>
.see-text-ellipsis {
  position: relative;
  width: 100%;
  font-size: 28rpx;
  line-height: 1.5;
  color: var(--see-text-color, #323233);
  word-break: break-word;
}

.see-text-ellipsis__measure {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  opacity: 0;
  pointer-events: none;
  z-index: -1;
  /* 不限制行数，用于测量完整高度 */
  display: block;
  visibility: hidden;
}

.see-text-ellipsis__content {
  width: 100%;
}

.see-text-ellipsis__content--start,
.see-text-ellipsis__content--middle {
  display: block;
  overflow: hidden;
  white-space: nowrap;
}

.see-text-ellipsis__action {
  display: inline;
  margin-left: 8rpx;
  color: var(--see-primary, #3c9cff);
  font-size: 28rpx;
  line-height: 1.5;
}
</style>
