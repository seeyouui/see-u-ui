<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('examCard.demo.basic') }}</text>
      <see-exam-card
        title="前端开发工程师认证"
        subject="前端开发"
        exam-code="EX20261226001"
        start-time="2026-12-26 09:00"
        end-time="2026-12-26 11:00"
        :duration="120"
        :question-count="100"
        :pass-score="60"
        status="upcoming"
        @on-remind="onStatus('remind', $event)"
        @on-detail="onStatus('detail', $event)"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('examCard.demo.ongoing') }}</text>
      <see-exam-card
        title="Java 程序设计期末考试"
        subject="计算机"
        exam-code="EX20261225003"
        start-time="2026-12-25 14:00"
        end-time="2026-12-25 16:00"
        :duration="120"
        question-count="50"
        status="ongoing"
        @on-enter="onStatus('enter', $event)"
      />
      <view class="gap" />
      <see-exam-card
        title="大学英语四级模拟考试"
        subject="英语"
        exam-code="EX20261224006"
        start-time="2026-12-24 09:00"
        end-time="2026-12-24 11:10"
        duration="130"
        :question-count="57"
        :pass-score="425"
        status="grading"
        @on-detail="onStatus('detail', $event)"
      />

      <text class="title">{{ t('examCard.demo.states') }}</text>
      <see-exam-card
        title="安全生产知识考核"
        subject="安全培训"
        exam-code="EX20261220002"
        :duration="60"
        :question-count="40"
        :score="88"
        :pass-score="60"
        status="passed"
        @on-report="onStatus('report', $event)"
      />
      <view class="gap" />
      <see-exam-card
        title="会计从业资格考试"
        subject="财会"
        exam-code="EX20261218009"
        :duration="90"
        :question-count="80"
        score="52.5"
        :pass-score="60"
        status="failed"
        @on-report="onStatus('report', $event)"
        @on-retake="onStatus('retake', $event)"
      />
      <view class="gap" />
      <see-exam-card
        title="项目管理师认证"
        subject="项目管理"
        exam-code="EX20261215004"
        start-time="2026-12-15 09:00"
        :duration="150"
        :question-count="120"
        :pass-score="72"
        status="missed"
        @on-detail="onStatus('detail', $event)"
        @on-retake="onStatus('retake', $event)"
      />

      <text class="title">{{ t('examCard.demo.disabled') }}</text>
      <see-exam-card title="前端开发工程师认证" subject="前端开发" exam-code="EX20261226001" :duration="120" status="ongoing" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeExamCard')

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
