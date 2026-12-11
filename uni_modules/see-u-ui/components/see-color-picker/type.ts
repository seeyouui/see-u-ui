/**
 * SeeColorPicker 颜色选择器
 */

export interface SeeColorPickerProps {
  /**
   * 当前颜色（hex，如 #3c9cff 或 #3c9cffaa）
   * @default '#3c9cff'
   */
  modelValue?: string
  /**
   * 是否显示色相条
   * @default true
   */
  isShowHue?: boolean
  /**
   * 是否显示 Alpha
   * @default false
   */
  isShowAlpha?: boolean
  /**
   * 预设色板
   * @default []
   */
  swatches?: string[]
  /**
   * 面板宽度
   * @default '100%'
   */
  width?: string | number
  /**
   * 饱和度/明度面板高度
   * @default 160
   */
  panelHeight?: number | string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default '颜色选择器'
   */
  ariaLabel?: string
}

export type SeeColorPickerEmits = {
  'update:modelValue': [value: string]
  onChange: [value: string]
  onFinish: [value: string]
}
