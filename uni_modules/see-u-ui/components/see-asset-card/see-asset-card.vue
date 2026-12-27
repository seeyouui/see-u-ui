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
    <view v-if="isShowActions" class="see-asset-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-asset-card__button"
        :class="[button.buttonClass, { 'see-asset-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-asset-card__button-text" :class="button.textClass">{{ button.label }}</text>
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
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeAssetCardEmits, SeeAssetCardExpose, SeeAssetCardProps } from './type'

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
const card = useRecordCard(props, emit, 'assetCard', ['inUse', 'idle', 'maintenance', 'lentOut', 'scrapped'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'assetCode', () => t('assetCard.copy'))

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

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('assetCard.title'), props.name, props.assetCode, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    claim: () => emit('onClaim'),
    borrow: () => emit('onBorrow'),
    return: (status) => emit('onReturn', status),
    repair: (status) => emit('onRepair', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'idle')
      return [
        ['borrow', 'plain'],
        ['claim', 'primary']
      ]
    if (status === 'inUse' || status === 'lentOut')
      return [
        ['repair', 'button-only'],
        ['return', 'primary']
      ]
    return [['detail', 'plain']]
  }
)

defineExpose<SeeAssetCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  claim: () => run('claim'),
  borrow: () => run('borrow'),
  returnAsset: () => run('return'),
  repair: () => run('repair'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-asset-card', $title: name);

@include see-card-statuses(
  '.see-asset-card',
  success,
  (
    idle: primary,
    maintenance: warning,
    lentOut: primary-dark,
    scrapped: muted
  )
);

@include see-card-number('.see-asset-card');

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

@include see-card-meta-rows('.see-asset-card');

.see-asset-card__value {
  @include see-card-description;
}

@include see-card-actions('.see-asset-card');

@include see-card-button-states('.see-asset-card');
</style>
