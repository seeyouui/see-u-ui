/**
 * SeeCouponList 优惠券列表
 */
import type { CouponStatus, CouponType } from '../see-coupon/type'

export interface CouponListItem {
  /** 唯一标识 */
  id: string | number
  /** 主金额 */
  amount?: string | number
  /** 金额单位 */
  unit?: string
  /** 折扣文案 */
  discountText?: string
  /** 使用条件 */
  condition?: string
  /** 标题 */
  title?: string
  /** 描述 */
  description?: string
  /** 有效期 */
  validDate?: string
  /** 状态 */
  status?: CouponStatus
  /** 主题色 */
  type?: CouponType
  /** 右上角标签 */
  tag?: string
  /** 不可用原因（展示在 disabled 列表） */
  reason?: string
  [key: string]: unknown
}

export interface SeeCouponListProps {
  /**
   * 当前选中优惠券 id（v-model）
   * @default ''
   */
  modelValue?: string | number
  /**
   * 可用优惠券列表
   * @default []
   */
  coupons?: CouponListItem[]
  /**
   * 不可用优惠券列表
   * @default []
   */
  disabledCoupons?: CouponListItem[]
  /**
   * 可用 tab 文案
   * @default '可使用'
   */
  enabledTitle?: string
  /**
   * 不可用 tab 文案
   * @default '不可用'
   */
  disabledTitle?: string
  /**
   * 是否显示数量角标
   * @default true
   */
  isShowCount?: boolean
  /**
   * 是否可切换选中（点击可用券）
   * @default true
   */
  isSwitchable?: boolean
  /**
   * 空状态文案
   * @default '暂无优惠券'
   */
  emptyText?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeCouponListEmits = {
  'update:modelValue': [value: string | number]
  /** 选中变化 */
  onChange: [item: CouponListItem | null, index: number]
  /** 点击可用券（含已选） */
  onClickCoupon: [item: CouponListItem, index: number]
  /** 点击不可用券 */
  onClickDisabled: [item: CouponListItem, index: number]
}
