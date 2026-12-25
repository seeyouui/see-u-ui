<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('expenseCard.demo.basic') }}</text>
      <see-expense-card
        title="上海出差报销"
        expense-no="BX202612250001"
        applicant="张三"
        category="差旅费"
        date="2026-12-25"
        :amount="3280.5"
        :item-count="4"
        note="往返高铁票与两晚酒店住宿，含市内交通费用。"
        status="draft"
        @on-submit="last = 'submit'"
        @on-edit="onEdit"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('expenseCard.demo.states') }}</text>
      <see-expense-card
        title="客户招待报销"
        expense-no="BX202612250002"
        applicant="李四"
        category="业务招待费"
        date="2026-12-24"
        :amount="12600"
        :item-count="2"
        status="pending"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-expense-card
        title="办公用品采购"
        expense-no="BX202612250003"
        applicant="王五"
        category="办公费"
        :amount="560"
        status="approved"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-expense-card
        title="团建活动报销"
        expense-no="BX202612250004"
        applicant="赵六"
        category="福利费"
        :amount="2400"
        :item-count="3"
        note="发票抬头与公司名称不一致，请修改后重新提交"
        status="rejected"
        @on-edit="onEdit"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-expense-card title="培训费报销" expense-no="BX202612250005" applicant="张三" :amount="1800" status="paid" @on-detail="onDetail" />

      <text class="title">{{ t('expenseCard.demo.disabled') }}</text>
      <see-expense-card title="通讯费报销" expense-no="BX202612250006" applicant="张三" :amount="199" status="draft" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeExpenseCard')

const last = ref('')

const onEdit = (status: string) => {
  last.value = 'edit ' + status
}

const onDetail = (status: string) => {
  last.value = 'detail ' + status
}

const onCopy = (no: string) => {
  last.value = 'copy ' + no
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
