<template>
  <view class="see-highlight" role="text" :aria-label="resolvedAriaLabel">
    <text
      v-for="(seg, i) in segments"
      :key="i"
      class="see-highlight__seg"
      :class="seg.isHighlight ? ['see-highlight__mark', highlightClass] : ['see-highlight__plain', unhighlightClass]"
      :style="seg.isHighlight ? markStyle : plainStyle"
      @tap="onSegTap(seg)"
    >
      {{ seg.text }}
    </text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeHighlight 文本高亮
 * @description 按关键词高亮文本片段，支持多关键词、大小写、自动转义与自定义高亮样式
 * @tutorial https://www.seeuui.cn/components/highlight/
 * @property {String} sourceString 源文本
 * @property {String|Array} keywords 关键词
 * @property {Boolean} isCaseSensitive 是否区分大小写
 * @property {Boolean} isAutoEscape 是否自动转义正则特殊字符
 * @property {String} color 高亮颜色
 * @property {String} bgColor 高亮背景色
 * @property {String} textColor 未高亮文本颜色
 * @property {String} highlightClass 高亮 class
 * @property {String} unhighlightClass 未高亮 class
 * @property {String} ariaLabel 无障碍标签
 * @event {Function} onClickHighlight 点击高亮片段
 */
import { computed } from 'vue'
import type { HighlightSegment, SeeHighlightEmits, SeeHighlightProps } from './type'

defineOptions({ name: 'SeeHighlight' })

const props = withDefaults(defineProps<SeeHighlightProps>(), {
  sourceString: '',
  keywords: '',
  isCaseSensitive: false,
  isAutoEscape: true,
  color: 'var(--see-highlight-mark-color, var(--see-primary, #3c9cff))',
  bgColor: 'transparent',
  textColor: '',
  highlightClass: '',
  unhighlightClass: '',
  ariaLabel: ''
})

const emit = defineEmits<SeeHighlightEmits>()

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const keywordList = computed(() => {
  const raw = props.keywords
  const list = Array.isArray(raw) ? raw : raw ? [raw] : []
  return list.map((k) => String(k)).filter((k) => k.length > 0)
})

// 正则按原词序分片。自定义正则命中的文本仍须等于某个原词才标记为高亮。
const matcher = computed(() => {
  const keys = keywordList.value
  const prepared = props.isAutoEscape ? keys.map(escapeRegExp) : keys
  const sensitive = props.isCaseSensitive
  let re: RegExp
  try {
    re = new RegExp('(' + prepared.join('|') + ')', sensitive ? 'g' : 'gi')
  } catch {
    return null
  }
  const words = new Set(sensitive ? keys : keys.map((key) => key.toLowerCase()))
  return { re, words, sensitive }
})

const segments = computed((): HighlightSegment[] => {
  const source = props.sourceString || ''
  const pattern = keywordList.value.length && source ? matcher.value : null
  if (!pattern) return source ? [{ text: source, isHighlight: false, index: -1 }] : []
  const out: HighlightSegment[] = []
  let index = 0
  for (const text of source.split(pattern.re)) {
    if (!text) continue
    const isHighlight = pattern.words.has(pattern.sensitive ? text : text.toLowerCase())
    out.push({ text, isHighlight, index: isHighlight ? index++ : -1 })
  }
  return out.length ? out : [{ text: source, isHighlight: false, index: -1 }]
})

const markStyle = computed(() => ({
  color: props.color,
  background: props.bgColor
}))

const plainStyle = computed(() => (props.textColor ? { color: props.textColor } : {}))

const resolvedAriaLabel = computed(() => props.ariaLabel || props.sourceString || '高亮文本')

const onSegTap = (seg: HighlightSegment) => {
  if (!seg.isHighlight) return
  emit('onClickHighlight', { text: seg.text, index: seg.index })
}
</script>

<style lang="scss" scoped>
.see-highlight {
  display: inline;
  word-break: break-word;
  line-height: 1.6;
  color: var(--see-text-color, #303133);
}

.see-highlight__seg {
  display: inline;
  font-size: inherit;
  line-height: inherit;
}

.see-highlight__mark {
  font-weight: 600;
}
</style>
