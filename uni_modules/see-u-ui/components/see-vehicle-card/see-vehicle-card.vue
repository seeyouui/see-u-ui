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
    <view v-if="showActions" class="see-vehicle-card__footer">
      <template v-if="isInUse">
        <view
          class="see-vehicle-card__button see-vehicle-card__button--report"
          :class="{ 'see-vehicle-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReport"
          @tap.stop="handleReport"
        >
          <text class="see-vehicle-card__button-text">{{ resolvedReport }}</text>
        </view>
        <view
          class="see-vehicle-card__button see-vehicle-card__button--primary"
          :class="{ 'see-vehicle-card__button--disabled': isDisabled }"
          role="button"
          :aria-disabled="isDisabled"
          :aria-label="resolvedReturn"
          @tap.stop="handleReturn"
        >
          <text class="see-vehicle-card__button-text see-vehicle-card__button-text--primary">{{ resolvedReturn }}</text>
        </view>
      </template>
      <view
        v-else-if="isAvailable"
        class="see-vehicle-card__button see-vehicle-card__button--primary"
        :class="{ 'see-vehicle-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedReserve"
        @tap.stop="handleReserve"
      >
        <text class="see-vehicle-card__button-text see-vehicle-card__button-text--primary">{{ resolvedReserve }}</text>
      </view>
      <view
        v-else-if="isReserved"
        class="see-vehicle-card__button"
        :class="{ 'see-vehicle-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedCancel"
        @tap.stop="handleCancel"
      >
        <text class="see-vehicle-card__button-text">{{ resolvedCancel }}</text>
      </view>
      <view
        v-else
        class="see-vehicle-card__button"
        :class="{ 'see-vehicle-card__button--disabled': isDisabled }"
        role="button"
        :aria-disabled="isDisabled"
        :aria-label="resolvedDetail"
        @tap.stop="handleDetail"
      >
        <text class="see-vehicle-card__button-text">{{ resolvedDetail }}</text>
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
import { useI18n } from '../../locale'
import type { SeeVehicleCardEmits, SeeVehicleCardExpose, SeeVehicleCardProps, VehicleCardEnergyType, VehicleCardStatus } from './type'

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
const { t } = useI18n()

const STATUSES: VehicleCardStatus[] = ['available', 'inUse', 'reserved', 'maintenance', 'offline']

const resolvedStatus = computed<VehicleCardStatus>(() => (STATUSES.includes(props.status) ? props.status : 'available'))

const resolvedEnergyType = computed<VehicleCardEnergyType>(() => (props.energyType === 'battery' ? 'battery' : 'fuel'))

const isAvailable = computed(() => resolvedStatus.value === 'available')

const isInUse = computed(() => resolvedStatus.value === 'inUse')

const isReserved = computed(() => resolvedStatus.value === 'reserved')

const isUnavailable = computed(() => !isAvailable.value && !isInUse.value && !isReserved.value)

const showActions = computed(() => props.isShowActions)

const statusText = computed(() => {
  const map: Record<VehicleCardStatus, string> = {
    available: 'vehicleCard.statusAvailable',
    inUse: 'vehicleCard.statusInUse',
    reserved: 'vehicleCard.statusReserved',
    maintenance: 'vehicleCard.statusMaintenance',
    offline: 'vehicleCard.statusOffline'
  }
  return t(map[resolvedStatus.value])
})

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

const resolvedReserve = computed(() => props.reserveText || t('vehicleCard.reserve'))

const resolvedReturn = computed(() => props.returnText || t('vehicleCard.return'))

const resolvedReport = computed(() => props.reportText || t('vehicleCard.report'))

const resolvedCancel = computed(() => props.cancelText || t('vehicleCard.cancel'))

const resolvedDetail = computed(() => props.detailText || t('vehicleCard.detail'))

const resolvedCopy = computed(() => props.copyText || t('vehicleCard.copy'))

const canCopy = computed(() => props.isCopyable && !!props.plateNo && !props.isDisabled)

const resolvedAria = computed(() => {
  if (props.ariaLabel) return props.ariaLabel
  return [t('vehicleCard.title'), props.name, props.plateNo, statusText.value].filter(Boolean).join(' ')
})

const handleClick = () => {
  if (props.isDisabled) return
  emit('onClick')
}

const handleReserve = () => {
  if (props.isDisabled || !isAvailable.value) return
  emit('onReserve')
}

const handleReturn = () => {
  if (props.isDisabled || !isInUse.value) return
  emit('onReturn', resolvedStatus.value)
}

const handleReport = () => {
  if (props.isDisabled || !isInUse.value) return
  emit('onReport', resolvedStatus.value)
}

const handleCancel = () => {
  if (props.isDisabled || !isReserved.value) return
  emit('onCancel', resolvedStatus.value)
}

const handleDetail = () => {
  if (props.isDisabled || !isUnavailable.value) return
  emit('onDetail', resolvedStatus.value)
}

const handleCopy = () => {
  if (!canCopy.value) return
  const plate = String(props.plateNo)
  uni.setClipboardData({
    data: plate,
    success: () => emit('onCopy', plate)
  })
}

defineExpose<SeeVehicleCardExpose>({
  get status() {
    return resolvedStatus.value
  },
  reserve: handleReserve,
  returnVehicle: handleReturn,
  report: handleReport,
  cancel: handleCancel,
  copy: handleCopy
})
</script>

<style lang="scss" scoped>
.see-vehicle-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: var(--see-bg-color, #fff);
  box-shadow: var(--see-card-shadow, 0 2rpx 12rpx rgba(0, 0, 0, 0.06));
  box-sizing: border-box;
}

.see-vehicle-card--disabled {
  opacity: 0.55;
}

.see-vehicle-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.see-vehicle-card__name {
  overflow: hidden;
  flex: 1;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--see-main-color, #1d2129);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-vehicle-card__status {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  color: var(--see-primary, #165dff);
  background: var(--see-primary-light, #e8f3ff);
}

.see-vehicle-card--available .see-vehicle-card__status {
  color: var(--see-success-dark, #00b42a);
  background: var(--see-success-light, #e8ffea);
}

.see-vehicle-card--maintenance .see-vehicle-card__status {
  color: var(--see-warning-dark, #ff7d00);
  background: var(--see-warning-light, #fff7e8);
}

.see-vehicle-card--reserved .see-vehicle-card__status {
  color: var(--see-primary-dark, #0e42d2);
  background: var(--see-primary-light, #e8f3ff);
}

.see-vehicle-card--offline .see-vehicle-card__status {
  color: var(--see-tips-color, #86909c);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-vehicle-card__no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}

.see-vehicle-card__no {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.see-vehicle-card__copy {
  flex-shrink: 0;
  padding: 2rpx 12rpx;
  border: 1rpx solid var(--see-border-three-color, #c9cdd4);
  border-radius: 6rpx;
}

.see-vehicle-card__copy-text {
  font-size: 20rpx;
  color: var(--see-content-color, #4e5969);
}

.see-vehicle-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 12rpx;
}

.see-vehicle-card__label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--see-tips-color, #86909c);
}

.see-vehicle-card__meta-text {
  overflow: hidden;
  font-size: 24rpx;
  color: var(--see-content-color, #4e5969);
  text-overflow: ellipsis;
  white-space: nowrap;
}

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

.see-vehicle-card__footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
}

.see-vehicle-card__button {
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

.see-vehicle-card__button-text {
  font-size: 26rpx;
  color: var(--see-primary, #165dff);
}

.see-vehicle-card__button--primary {
  background: var(--see-primary, #165dff);
}

.see-vehicle-card__button-text--primary {
  color: #fff;
}

.see-vehicle-card__button--disabled {
  border-color: var(--see-border-four-color, #e5e6eb);
  background: var(--see-bg-color-secondary, #f2f3f5);
}

.see-vehicle-card__button--disabled .see-vehicle-card__button-text {
  color: var(--see-light-color, #c9cdd4);
}
</style>
