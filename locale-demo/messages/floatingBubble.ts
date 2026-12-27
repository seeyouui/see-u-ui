import { defineMessages } from '@/uni_modules/see-u-ui/locale/defineMessages'

export default defineMessages({
  'floatingBubble.demo.basic': ['基础用法', 'Basic Usage'],
  'floatingBubble.demo.basicHint': ['右下角气泡可拖拽，松手后左右吸边', 'Drag the bottom-right bubble; it magnets left/right'],
  'floatingBubble.demo.axis': ['仅纵向拖拽', 'Vertical Only'],
  'floatingBubble.demo.axisHint': ['axis=y · magnetic=y，松手吸附顶/底', 'axis=y · magnetic=y, magnets top/bottom'],
  'floatingBubble.demo.lock': ['锁定位置', 'Locked'],
  'floatingBubble.demo.lockHint': ['axis=lock，不可拖拽，仅可点击', 'axis=lock — click only, no drag'],
  'floatingBubble.demo.offset': ['受控偏移', 'Controlled Offset'],
  'floatingBubble.demo.offsetHint': ['v-model:offset 同步当前位置', 'v-model:offset mirrors the current position'],
  'floatingBubble.demo.toast': ['点击了浮动气泡', 'Floating bubble clicked'],
  'floatingBubble.demo.custom': ['自定义内容', 'Custom Content']
})
