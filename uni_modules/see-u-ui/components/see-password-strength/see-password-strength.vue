<template>
  <view
    class="see-password-strength"
    role="meter"
    :aria-label="resolvedAria"
    :aria-valuemin="0"
    :aria-valuemax="4"
    :aria-valuenow="level"
    :aria-valuetext="levelLabel"
  >
    <view v-if="isShowBar" class="see-password-strength__bars" :style="{ gap: '6px' }">
      <view
        v-for="i in 4"
        :key="i"
        class="see-password-strength__bar"
        :class="{ 'see-password-strength__bar--active': level >= i }"
        :style="barItemStyle(i)"
      />
    </view>
    <text v-if="isShowLabel && level > 0" class="see-password-strength__label" :style="{ color: levelColor }">
      {{ levelLabel }}
    </text>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeePasswordStrength 密码强度
 * @description 根据长度与字符种类评估密码强度，展示分段进度与等级文案
 * @tutorial https://www.seeuui.cn/components/password-strength/
 */
import { computed, watch } from 'vue'
import { useI18n } from '../../locale'
import type { PasswordStrengthLevel, SeePasswordStrengthEmits, SeePasswordStrengthExpose, SeePasswordStrengthProps } from './type'

defineOptions({ name: 'SeePasswordStrength' })

const props = withDefaults(defineProps<SeePasswordStrengthProps>(), {
  password: '',
  labels: () => [],
  isShowLabel: true,
  isShowBar: true,
  barHeight: 4,
  ariaLabel: ''
})

const emit = defineEmits<SeePasswordStrengthEmits>()
const { t } = useI18n()

const scorePassword = (pwd: string): { level: PasswordStrengthLevel; score: number } => {
  if (!pwd) return { level: 0, score: 0 }
  let score = 0
  const len = pwd.length
  if (len >= 6) score += 15
  if (len >= 8) score += 15
  if (len >= 12) score += 15
  if (/[a-z]/.test(pwd)) score += 15
  if (/[A-Z]/.test(pwd)) score += 15
  if (/\d/.test(pwd)) score += 15
  if (/[^A-Za-z0-9]/.test(pwd)) score += 20
  score = Math.min(100, score)

  let level: PasswordStrengthLevel = 1
  if (score >= 85) level = 4
  else if (score >= 65) level = 3
  else if (score >= 40) level = 2
  else level = 1
  return { level, score }
}

const evaluated = computed(() => scorePassword(props.password || ''))
const level = computed(() => evaluated.value.level)
const score = computed(() => evaluated.value.score)

const defaultLabels = computed(() => [
  t('passwordStrength.weak'),
  t('passwordStrength.medium'),
  t('passwordStrength.strong'),
  t('passwordStrength.veryStrong')
])

const levelLabel = computed(() => {
  if (level.value <= 0) return ''
  const custom = Array.isArray(props.labels) ? props.labels : []
  return custom[level.value - 1] || defaultLabels.value[level.value - 1] || ''
})

const levelColor = computed(() => {
  switch (level.value) {
    case 1:
      return 'var(--see-error, #f56c6c)'
    case 2:
      return 'var(--see-warning, #f9ae3d)'
    case 3:
      return 'var(--see-primary, #3c9cff)'
    case 4:
      return 'var(--see-success, #5ac725)'
    default:
      return 'var(--see-border-color, #dcdfe6)'
  }
})

const resolvedAria = computed(() => props.ariaLabel || t('passwordStrength.aria'))

const barItemStyle = (i: number) => {
  const active = level.value >= i
  return {
    height: props.barHeight + 'px',
    backgroundColor: active ? levelColor.value : 'var(--see-border-four-color, #ebedf0)'
  }
}

watch(
  evaluated,
  (val) => {
    emit('onChange', val.level, val.score)
  },
  { immediate: true }
)

defineExpose<SeePasswordStrengthExpose>({
  get level() {
    return level.value
  },
  get score() {
    return score.value
  }
})
</script>

<style lang="scss" scoped>
.see-password-strength {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  width: 100%;

  &__bars {
    display: flex;
    width: 100%;
  }

  &__bar {
    flex: 1;
    border-radius: 999rpx;
    transition: background-color 0.2s ease;
  }

  &__label {
    font-size: 24rpx;
    line-height: 1.3;
  }
}
</style>
