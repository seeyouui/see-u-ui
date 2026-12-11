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

const ESCAPE_RE_SPECIALS = new Set(['.', '*', '+', '?', '^', '$', '{', '}', '(', ')', '|', '[', ']', '\\'])
const escapeRegExp = (s: string) => [...s].map((ch) => (ESCAPE_RE_SPECIALS.has(ch) ? '\\' + ch : ch)).join('')

const keywordList = computed(() => {
  const raw = props.keywords
  const list = Array.isArray(raw) ? raw : raw ? [raw] : []
  return list.map((k) => String(k)).filter((k) => k.length > 0)
})

const segments = computed((): HighlightSegment[] => {
  const source = props.sourceString || ''
  const keys = keywordList.value
  if (!source || !keys.length) {
    return source ? [{ text: source, isHighlight: false, index: -1 }] : []
  }

  const prepared = keys.map((k) => (props.isAutoEscape ? escapeRegExp(k) : k)).filter(Boolean)
  if (!prepared.length) return [{ text: source, isHighlight: false, index: -1 }]

  const flags = props.isCaseSensitive ? 'g' : 'gi'
  let re: RegExp
  try {
    re = new RegExp('(' + prepared.join('|') + ')', flags)
  } catch {
    return [{ text: source, isHighlight: false, index: -1 }]
  }

  const parts2 = source.split(re)
  const out: HighlightSegment[] = []
  let hi = 0
  for (const part of parts2) {
    if (!part) continue
    const matched = keys.some((k) => (props.isCaseSensitive ? part === k : part.toLowerCase() === k.toLowerCase()))
    if (matched) {
      out.push({ text: part, isHighlight: true, index: hi })
      hi += 1
    } else {
      out.push({ text: part, isHighlight: false, index: -1 })
    }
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
