<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('courseCard.demo.basic') }}</text>
      <see-course-card
        title="Vue 3 从入门到实战"
        course-code="CRS-2026-001"
        instructor="张老师"
        category="前端开发"
        schedule="下次上课 12-28 19:30"
        :completed-lessons="6"
        :total-lessons="24"
        status="learning"
        @on-continue="onStatus('continue', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('courseCard.demo.notStarted') }}</text>
      <see-course-card
        title="uni-app 跨端开发实战"
        course-code="CRS-2026-002"
        instructor="李老师"
        category="跨端开发"
        schedule="开课时间 2027-01-05 20:00"
        :completed-lessons="0"
        :total-lessons="16"
        status="notStarted"
        @on-start="onStatus('start', $event)"
      />

      <text class="title">{{ t('courseCard.demo.states') }}</text>
      <see-course-card
        title="TypeScript 进阶"
        course-code="CRS-2026-003"
        instructor="王老师"
        category="前端开发"
        schedule="已于 2026-12-20 结课"
        :completed-lessons="18"
        :total-lessons="18"
        status="completed"
        @on-review="onStatus('review', $event)"
        @on-certificate="onStatus('certificate', $event)"
      />
      <view class="gap" />
      <see-course-card
        title="Node.js 服务端开发"
        course-code="CRS-2026-004"
        instructor="赵老师"
        category="后端开发"
        schedule="有效期至 2026-12-01"
        completed-lessons="5"
        total-lessons="20"
        status="expired"
        @on-detail="onStatus('detail', $event)"
        @on-renew="onStatus('renew', $event)"
      />

      <text class="title">{{ t('courseCard.demo.disabled') }}</text>
      <see-course-card
        title="Vue 3 从入门到实战"
        course-code="CRS-2026-005"
        instructor="张老师"
        :completed-lessons="6"
        :total-lessons="24"
        status="learning"
        is-disabled
      />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeCourseCard')

const last = ref('')

const onStatus = (action: string, status: string) => {
  last.value = action + ' ' + status
}

const onCopy = (code: string) => {
  last.value = 'copy ' + code
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.gap {
  height: 16rpx;
}
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
