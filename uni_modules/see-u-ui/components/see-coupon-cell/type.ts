/**
 * SeeCouponCell 优惠券单元格
 */
import type { CouponListItem } from '../see-coupon-list/type'

export type { CouponListItem }

export interface SeeCouponCellProps {
  /**
   * 左侧标题
   * @default '优惠券'
   */
  title?: string
  /**
   * 是否可点击（显示右侧箭头并触发 onClick）
   * @default true
   */
  editable?: boolean
  /**
   * 是否显示下边框
   * @default true
   */
  border?: boolean
  /**
   * 金额货币符号（已选中时展示）
   * @default '¥'
   */
  currency?: string
  /**
   * 可用优惠券列表（与 SeeCouponList 的 coupons 对齐）
   * @default []
   */
  coupons?: CouponListItem[]
  /**
   * 当前选中优惠券 id（与 SeeCouponList 的 v-model 对齐；空表示未选）
   * @default ''
   */
  chosenId?: string | number
  /**
   * 无可用优惠券时的右侧文案
   * @default '暂无可用'
   */
  emptyText?: string
  /**
   * 有可用但未选中时的右侧文案，`{count}` 为数量占位
   * @default '有 {count} 张可用'
   */
  countText?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeCouponCellEmits = {
  /** 点击单元格（editable 为 true 时） */
  onClick: []
}
