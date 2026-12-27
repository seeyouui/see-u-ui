<template>
  <view
    class="see-vehicle-card"
    :class="['see-vehicle-card--' + resolvedStatus, { 'see-vehicle-card--disabled': isDisabled }]"
    role="region"
    :aria-label="resolvedAria"
    @tap="handleClick"
  >
    <view class="see-vehicle-card__header">
      <text class="see-vehicle-card__name">{{ name }}</text>
      <text class="see-vehicle-card__status">{{ statusText }}</text>
    </view>
    <view v-if="plateNo" class="see-vehicle-card__no-row">
      <text class="see-vehicle-card__no">{{ t('vehicleCard.plateNo') }} {{ plateNo }}</text>
      <view v-if="canCopy" class="see-vehicle-card__copy" role="button" :aria-label="resolvedCopy" @tap.stop="handleCopy">
        <text class="see-vehicle-card__copy-text">{{ resolvedCopy }}</text>
      </view>
    </view>
    <view v-if="driver" class="see-vehicle-card__meta-row see-vehicle-card__driver">
      <text class="see-vehicle-card__label">{{ t('vehicleCard.driver') }}</text>
      <text class="see-vehicle-card__meta-text">{{ driver }}</text>
    </view>
    <view v-if="hasMileage" class="see-vehicle-card__meta-row see-vehicle-card__mileage">
      <text class="see-vehicle-card__label">{{ t('vehicleCard.mileage') }}</text>
      <text class="see-vehicle-card__meta-text">{{ mileageText }}</text>
    </view>
    <view v-if="hasEnergy" class="see-vehicle-card__meta-row see-vehicle-card__energy-row">
      <text class="see-vehicle-card__label">{{ energyLabel }}</text>
      <view class="see-vehicle-card__energy">
        <view
          v-if="energyPercent !== null"
          class="see-vehicle-card__energy-bar"
          role="progressbar"
          :aria-label="energyLabel"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="energyPercent"
        >
          <view
            class="see-vehicle-card__energy-fill"
            :class="{ 'see-vehicle-card__energy-fill--low': energyPercent <= 20 }"
            :style="{ width: energyPercent + '%' }"
          />
        </view>
        <text class="see-vehicle-card__meta-text see-vehicle-card__energy-text">{{ energyText }}</text>
      </view>
    </view>
    <view v-if="inspectionExpiry" class="see-vehicle-card__meta-row see-vehicle-card__inspection-expiry">
      <text class="see-vehicle-card__label">{{ t('vehicleCard.inspectionExpiry') }}</text>
      <text class="see-vehicle-card__meta-text">{{ inspectionExpiry }}</text>
    </view>
    <view v-if="insuranceExpiry" class="see-vehicle-card__meta-row see-vehicle-card__insurance-expiry">
      <text class="see-vehicle-card__label">{{ t('vehicleCard.insuranceExpiry') }}</text>
      <text class="see-vehicle-card__meta-text">{{ insuranceExpiry }}</text>
    </view>
    <view v-if="isShowActions" class="see-vehicle-card__footer">
      <view
        v-for="button in buttons"
        :key="button.id"
        class="see-vehicle-card__button"
        :class="[button.buttonClass, { 'see-vehicle-card__button--disabled': isDisabled }]"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="button.label"
        @tap.stop="run(button.id)"
      >
        <text class="see-vehicle-card__button-text" :class="button.textClass">{{ button.label }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/**
 * SeeVehicleCard 车辆卡片
 * @description 车辆卡片：展示车辆品牌/型号、车牌号（可复制）、驾驶员/车主、行驶里程、油量/电量、年检与保险到期日，支持可预约/使用中/已预约/维修中/离线状态；可预约时显示预约用车按钮，使用中显示上报异常与还车按钮，已预约显示取消预约按钮，维修中/离线显示查看详情按钮。
 * @tutorial https://www.seeuui.cn/components/vehicle-card/
 */
import { computed } from 'vue'
import { useRecordCard, useCardCopy } from '../../utils/shared/record-card'
import type { SeeVehicleCardEmits, SeeVehicleCardExpose, SeeVehicleCardProps, VehicleCardEnergyType } from './type'

defineOptions({ name: 'SeeVehicleCard' })

const props = withDefaults(defineProps<SeeVehicleCardProps>(), {
  name: '',
  plateNo: '',
  driver: '',
  mileage: '',
  energyLevel: '',
  energyType: 'fuel',
  inspectionExpiry: '',
  insuranceExpiry: '',
  status: 'available',
  reserveText: '',
  returnText: '',
  reportText: '',
  cancelText: '',
  detailText: '',
  copyText: '',
  isCopyable: true,
  isShowActions: true,
  isDisabled: false,
  ariaLabel: ''
})

const emit = defineEmits<SeeVehicleCardEmits>()
const card = useRecordCard(props, emit, 'vehicleCard', ['available', 'inUse', 'reserved', 'maintenance', 'offline'])
const { t, resolvedStatus, statusText, handleClick } = card
const { resolvedCopy, canCopy, handleCopy } = useCardCopy(props, emit, 'plateNo', () => t('vehicleCard.copy'))

const resolvedEnergyType = computed<VehicleCardEnergyType>(() => (props.energyType === 'battery' ? 'battery' : 'fuel'))

const isPresent = (value: unknown) => value !== '' && value !== null && value !== undefined

const parseNumber = (value: string | number): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const text = String(value).trim()
  if (!text) return null
  const num = Number(text.replace(/,/g, ''))
  return Number.isFinite(num) ? num : null
}

const hasMileage = computed(() => isPresent(props.mileage) && String(props.mileage).trim() !== '')

const mileageText = computed(() => {
  const num = parseNumber(props.mileage)
  if (num !== null) return num.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' km'
  return String(props.mileage).trim()
})

const hasEnergy = computed(() => isPresent(props.energyLevel) && String(props.energyLevel).trim() !== '')

const energyPercent = computed<number | null>(() => {
  const num = parseNumber(props.energyLevel)
  if (num === null) return null
  return Math.round(Math.min(100, Math.max(0, num)))
})

const energyText = computed(() => {
  if (energyPercent.value !== null) return energyPercent.value + '%'
  return String(props.energyLevel).trim()
})

const energyLabel = computed(() => t(resolvedEnergyType.value === 'battery' ? 'vehicleCard.battery' : 'vehicleCard.fuel'))

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('vehicleCard.title'), props.name, props.plateNo, statusText.value].filter(Boolean).join(' ')
})

const { buttons, run } = card.useActions(
  {
    reserve: () => emit('onReserve'),
    return: (status) => emit('onReturn', status),
    report: (status) => emit('onReport', status),
    cancel: (status) => emit('onCancel', status),
    detail: (status) => emit('onDetail', status)
  },
  (status) => {
    if (status === 'inUse')
      return [
        ['report', 'button-only'],
        ['return', 'primary']
      ]
    if (status === 'available') return [['reserve', 'primary']]
    if (status === 'reserved') return [['cancel', 'plain']]
    return [['detail', 'plain']]
  }
)

defineExpose<SeeVehicleCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  reserve: () => run('reserve'),
  returnVehicle: () => run('return'),
  report: () => run('report'),
  cancel: () => run('cancel'),
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
@import '../../utils/shared/_record-card.scss';

@include see-card-frame('.see-vehicle-card', $title: name);

@include see-card-statuses(
  '.see-vehicle-card',
  primary,
  (
    available: success,
    maintenance: warning,
    reserved: primary-dark,
    offline: muted
  )
);

@include see-card-number('.see-vehicle-card');

@include see-card-meta-rows('.see-vehicle-card');

.see-vehicle-card__energy {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
}

.see-vehicle-card__energy-bar {
  overflow: hidden;
  width: 160rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-vehicle-card__energy-fill {
  height: 100%;
  border-radius: 999rpx;
  background: var(--see-primary, #165dff);
}

.see-vehicle-card__energy-fill--low {
  background: var(--see-warning, #ff7d00);
}

@include see-card-actions('.see-vehicle-card');

@include see-card-button-states('.see-vehicle-card');
</style>
