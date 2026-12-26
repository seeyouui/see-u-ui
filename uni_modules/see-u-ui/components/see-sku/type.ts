/**
 * SeeSku SKU 选择
 */
export interface SeeSkuTreeValue {
  id: string | number
  name: string
  imgUrl?: string
  isDisabled?: boolean
}

export interface SeeSkuTreeItem {
  /** 规格名，如「颜色」「尺寸」 */
  name: string
  /** 规格键，默认用 name */
  key?: string
  values: SeeSkuTreeValue[]
}

export interface SeeSkuListItem {
  id: string | number
  /** 售价（元） */
  price: number
  /** 库存 */
  stock: number
  /**
   * 规格取值：按 skuTree 顺序的 id 数组，或 key→id 映射
   */
  specs: Array<string | number> | Record<string, string | number>
  /** 可选原价 */
  originPrice?: number
  /** 可选图片，优先于规格图 / 商品图 */
  picture?: string
}

export interface SeeSkuGoods {
  title?: string
  picture?: string
  price?: number
  originPrice?: number
}

export interface SeeSkuProps {
  /**
   * 是否显示（弹层）
   * @default false
   */
  show?: boolean
  /**
   * 商品信息
   */
  goods?: SeeSkuGoods
  /**
   * 规格树
   * @default []
   */
  skuTree?: SeeSkuTreeItem[]
  /**
   * SKU 列表
   * @default []
   */
  skuList?: SeeSkuListItem[]
  /**
   * 已选规格值 id（按 tree 顺序），支持 v-model
   * @default []
   */
  modelValue?: Array<string | number | null>
  /**
   * 购买数量，支持 v-model:num
   * @default 1
   */
  num?: number
  /**
   * 起售数量
   * @default 1
   */
  startSaleNum?: number
  /**
   * 限购数量（0 表示不限，仍受库存约束）
   * @default 0
   */
  quota?: number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 加入购物车文案
   * @default '加入购物车'
   */
  addCartText?: string
  /**
   * 立即购买文案
   * @default '立即购买'
   */
  buyText?: string
  /**
   * 是否显示加入购物车
   * @default true
   */
  isShowAddCart?: boolean
  /**
   * 是否显示立即购买
   * @default true
   */
  isShowBuy?: boolean
  /**
   * 兼容选项，当前无库存规格值始终保留并禁用
   * @default false
   */
  isHideSoldout?: boolean
  /**
   * 弹层圆角
   * @default true
   */
  isRound?: boolean
  /**
   * 安全区
   * @default true
   */
  isSafeArea?: boolean
  /**
   * z-index
   * @default 1000
   */
  zIndex?: number
  /**
   * 动画时长
   * @default 300
   */
  duration?: number
  /**
   * 无障碍标签
   * @default '商品规格'
   */
  ariaLabel?: string
}

export type SeeSkuSelectedDetail = {
  selected: Array<string | number | null>
  sku: SeeSkuListItem | null
  goods: SeeSkuGoods
  num: number
  isComplete: boolean
}

export type SeeSkuEmits = {
  'update:show': [value: boolean]
  'update:modelValue': [value: Array<string | number | null>]
  'update:num': [value: number]
  onSelect: [detail: SeeSkuSelectedDetail]
  onAddCart: [detail: SeeSkuSelectedDetail]
  onBuy: [detail: SeeSkuSelectedDetail]
  onOpen: []
  onClose: []
  onOverlimit: [type: 'min' | 'max']
}
