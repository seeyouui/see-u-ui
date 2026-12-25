<template>
  <view
    class="see-asset-card"
    :class="['see-asset-card--' + resolvedStatus, { 'see-asset-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-asset-card__header">
      <text class="see-asset-card__name">{{ name }}</text>
      <text class="see-asset-card__status">{{ statusText }}</text>
    </view>
    <view v-if="assetCode" class="see-asset-card__no-row">
      <text class="see-asset-card__no">{{ t('assetCard.assetCode') }} {{ assetCode }}</text>
      <view v-if="canCopy" class="see-asset-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-asset-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="category || model" class="see-asset-card__tags">
      <text v-if="category" class="see-asset-card__category">{{ t('assetCard.category') }}：{{ category }}</text>
      <text v-if="model" class="see-asset-card__model">{{ t('assetCard.model') }}：{{ model }}</text>
    </view>
    <view v-if="custodian" class="see-asset-card__meta-row see-asset-card__custodian">
      <text class="see-asset-card__label">{{ t('assetCard.custodian') }}</text>
      <text class="see-asset-card__meta-text">{{ custodian }}</text>
    </view>
    <view v-if="department" class="see-asset-card__meta-row see-asset-card__department">
      <text class="see-asset-card__label">{{ t('assetCard.department') }}</text>
      <text class="see-asset-card__meta-text">{{ department }}</text>
    </view>
    <view v-if="location" class="see-asset-card__meta-row see-asset-card__location">
      <text class="see-asset-card__label">{{ t('assetCard.location') }}</text>
      <text class="see-asset-card__meta-text">{{ location }}</text>
    </view>
    <view v-if="purchaseDate" class="see-asset-card__meta-row see-asset-card__purchase-date">
      <text class="see-asset-card__label">{{ t('assetCard.purchaseDate') }}</text>
      <text class="see-asset-card__meta-text">{{ purchaseDate }}</text>
    </view>
    <view v-if="hasValue" class="see-asset-card__meta-row see-asset-card__value">
      <text class="see-asset-card__label">{{ t('assetCard.value') }}</text>
      <text class="see-asset-card__meta-text see-asset-card__value-text">{{ valueText }}</text>
    </view>
    <view v-if="showActions" class="see-asset-card__footer">
      <template v-if="isIdle">
        <view
          class="see-asset-card__button"
          :class="{ 'see-asset-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedBorrow"
          @tap.stop="handleBorrow"
        >
          <text class="see-asset-card__button-text">{{ resolvedBorrow }}</text>
        </view>
        <view
          class="see-asset-card__button see-asset-card__button--primary"
          :class="{ 'see-asset-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedClaim"
          @tap.stop="handleClaim"
        >
          <text class="see-asset-card__button-text see-asset-card__button-text--primary">{{ resolvedClaim }}</text>
        </view>
      </template>
      <template v-else-if="isHeld">
        <view
          class="see-asset-card__button see-asset-card__button--repair"
          :class="{ 'see-asset-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedRepair"
          @tap.stop="handleRepair"
        >
          <text class="see-asset-card__button-text">{{ resolvedRepair }}</text>
        </view>
        <view
          class="see-asset-card__button see-asset-card__button--primary"
          :class="{ 'see-asset-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReturn"
          @tap.stop="handleReturn"
        >
          <text class="see-asset-card__button-text see-asset-card__button-text--primary">{{ resolvedReturn }}</text>
        </view>
      </template>
      <view
        v-else
        class="see-asset-card__button"
        :class="{ 'see-asset-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-asset-card__button-text">{{ resolvedDetail }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeAssetCard 资产卡片
 * @description 资产卡片：展示资产名称、资产编码（可复制）、分类、型号、保管人、部门、存放位置、购置日期与资产价值，支持使用中/闲置/维修中/已借出/已报废状态；闲置时显示借用与领用按钮，使用中/已借出显示报修与归还按钮，维修中/已报废显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/asset-card/
 */
import { computed } from 'vue'
import { useI18n } from '../../locale'
import type { AssetCardStatus, SeeAssetCardEmits, SeeAssetCardExpose, SeeAssetCardProps } from './type'

defineOptions({ name: 'SeeAssetCard' })

const props = withDefaults(defineProps<SeeAssetCardProps>(), {
  name: '',
  assetCode: '',
  category: '',
  model: '',
  custodian: '',
  department: '',
  location: '',
  purchaseDate: '',
  value: '',
  currency: '¥',
  status: 'inUse',
  claimText: '',
  borrowText: '',
  returnText: '',
  repairText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeAssetCardEmits>()
const { t } = useI18n()

const STATUSES: AssetCardStatus[] = ['inUse', 'idle', 'maintenance', 'lentOut', 'scrapped']

const resolvedStatus = computed<AssetCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'inUse'))

const isIdle = computed(() => resolvedStatus.value === 'idle')

const isHeld = computed(() => resolvedStatus.value === 'inUse' || resolvedStatus.value === 'lentOut')

const isUnavailable = computed(() => !isIdle.value && !isHeld.value)

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<AssetCardStatus, string> = {
    inUse: 'assetCard.statusInUse',
    idle: 'assetCard.statusIdle',
    maintenance: 'assetCard.statusMaintenance',
    lentOut: 'assetCard.statusLentOut',
    scrapped: 'assetCard.statusScrapped'
  }
  return t(map[resolvedStatus.value])
})

const hasValue = computed(() => props.value !== '' && props.value !== null && props.value !== undefined)

const valueText = computed(() => {
  const raw = props.value
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return ''
    return props.currency + raw.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  const text = String(raw).trim()
  if (!text) return ''
  const num = Number(text.replace(/,/g, ''))
  if (Number.isFinite(num)) {
    return props.currency + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return text
})

const resolvedClaim = computed(() => props.claimText || t('assetCard.claim'))

const resolvedBorrow = computed(() => props.borrowText || t('assetCard.borrow'))

const resolvedReturn = computed(() => props.returnText || t('assetCard.return'))

const resolvedRepair = computed(() => props.repairText || t('assetCard.repair'))

const resolvedDetail = computed(() => props.detailText || t('assetCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('assetCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.assetCode && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('assetCard.title'), props.name, props.assetCode, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleClaim = () => {
  if (props.isDisabled || !isIdle.value) return
  emit('onClaim')
}

const handleBorrow = () => {
  if (props.isDisabled || !isIdle.value) return
  emit('onBorrow')
}

const handleReturn = () => {
  if (props.isDisabled || !isHeld.value) return
  emit('onReturn', resolvedStatus.value)
}

const handleRepair = () => {
  if (props.isDisabled || !isHeld.value) return
  emit('onRepair', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || !isUnavailable.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const code = String(props.assetCode)
  uni.setClipboardData({
    data: code,
    success: () => emit('onCopy', code)
  })
}

defineExpose<SeeAssetCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  claim: handleClaim,
  borrow: handleBorrow,
  returnAsset: handleReturn,
  repair: handleRepair,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-asset-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-asset-card--disabled {
  opacity: 0.55;
}

.see-asset-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-asset-card__name {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-asset-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-asset-card--idle .see-asset-card__status {
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-asset-card--maintenance .see-asset-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-asset-card--lentOut .see-asset-card__status {
  color: var(--see-primary-dark, #0e42d2);
  background: var(--see-primary-light, #e8f3ff);
}

.see-asset-card--scrapped .see-asset-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-asset-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-asset-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-asset-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-asset-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-asset-card__tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-asset-card__model,
.see-asset-card__category {
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  color: var(--see-content-color, #4e5969);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-asset-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;
}

.see-asset-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-asset-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-asset-card__value {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--see-content-color, #4e5969);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.see-asset-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-asset-card__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 140rpx;
  padding: 10rpx 28rpx;
  border: 1rpx solid var(--see-primary, #165dff);
  border-radius: 999rpx;
  background: var(--see-bg-color, #fff);
  box-sizing: border-box;
}

.see-asset-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-asset-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-asset-card__button-text--primary {
  color: #fff;
}

.see-asset-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-asset-card__button--disabled .see-asset-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
