import type { App, Component } from 'vue'

// 国际化
import { createI18n, useI18n, t as i18nT } from './locale'
import type { CreateI18nOptions, I18nInstance, I18nUseReturn, LocaleMessages } from './locale/type'

// 原有组件
import { SeeButton } from './components/see-button/index'
import { SeeText } from './components/see-text/index'
import { SeeTextEllipsis } from './components/see-text-ellipsis/index'
import { SeeAvatar } from './components/see-avatar/index'
import { SeeAlbum } from './components/see-album/index'
import { SeeAvatarGroup } from './components/see-avatar-group/index'
import { SeeLink } from './components/see-link/index'
import { SeeTag } from './components/see-tag/index'
import { SeeBadge } from './components/see-badge/index'
import { SeeIcon } from './components/see-icon/index'
import { SeeImage } from './components/see-image/index'
import { SeeQrcode } from './components/see-qrcode/index'
import { SeeConfig } from './components/see-config/index'

// 表单体系组件
import { SeeForm } from './components/see-form/index'
import { SeeFormItem } from './components/see-form-item/index'
import { SeeInput } from './components/see-input/index'
import { SeeTextarea } from './components/see-textarea/index'
import { SeeCheckbox, SeeCheckboxGroup } from './components/see-checkbox/index'
import { SeeRadio, SeeRadioGroup } from './components/see-radio/index'
import { SeeSwitch } from './components/see-switch/index'
import { SeeRate } from './components/see-rate/index'
import { SeeSlider } from './components/see-slider/index'
import { SeeNumberBox } from './components/see-number-box/index'
import { SeeSearch } from './components/see-search/index'
import { SeeSelect } from './components/see-select/index'
import { SeePicker } from './components/see-picker/index'
import { SeeCascader } from './components/see-cascader/index'
import { SeeDatetimePicker } from './components/see-datetime-picker/index'
import { SeeCalendar } from './components/see-calendar/index'
import { SeeUpload } from './components/see-upload/index'
import { SeeImgCropper } from './components/see-img-cropper/index'
import { SeeColorPicker } from './components/see-color-picker/index'
import { SeeCode } from './components/see-code/index'
import { SeePasswordInput } from './components/see-password-input/index'
import { SeeKeyboard } from './components/see-keyboard/index'

// 布局组件
import { SeeBox } from './components/see-box/index'
import { SeeSpace } from './components/see-space/index'
import { SeeSafeArea } from './components/see-safe-area/index'
import { SeeLazyload } from './components/see-lazyload/index'
import { SeeDivider } from './components/see-divider/index'
import { SeeLine } from './components/see-line/index'
import { SeeOverlay } from './components/see-overlay/index'
import { SeeNoNetwork } from './components/see-no-network/index'
import { SeeLayout, SeeLayoutItem } from './components/see-layout/index'
import { SeeCell } from './components/see-cell/index'
import { SeeCard } from './components/see-card/index'
import { SeeGrid, SeeGridItem } from './components/see-grid/index'
import { SeeSticky } from './components/see-sticky/index'
import { SeeLoadingIcon } from './components/see-loading-icon/index'
import { SeeLoadingPage } from './components/see-loading-page/index'
import { SeeSkeleton } from './components/see-skeleton/index'
import { SeeSkeletonGlobal } from './components/see-skeleton-global/index'
import { SeeSwiper } from './components/see-swiper/index'
import { SeeScrollList } from './components/see-scroll-list/index'
import { SeeWaterfall } from './components/see-waterfall/index'

// 数据组件
import { SeeLineProgress } from './components/see-line-progress/index'
import { SeeCircleProgress } from './components/see-circle-progress/index'
import { SeeFab } from './components/see-fab/index'
import { SeeFixedNav } from './components/see-fixed-nav/index'
import { SeeDrag } from './components/see-drag/index'
import { SeeSidebar } from './components/see-sidebar/index'
import { SeeBreadcrumb } from './components/see-breadcrumb/index'
import { SeeAnchor } from './components/see-anchor/index'
import { SeeSortButton } from './components/see-sort-button/index'
import { SeeShareSheet } from './components/see-share-sheet/index'
import { SeeImagePreview } from './components/see-image-preview/index'
import { SeeTreeSelect } from './components/see-tree-select/index'
import { SeeProductCard } from './components/see-product-card/index'
import { SeeSku } from './components/see-sku/index'
import { SeeSignature } from './components/see-signature/index'
import { SeePullRefresh } from './components/see-pull-refresh/index'
import { SeeFloatingPanel } from './components/see-floating-panel/index'
import { SeeFloatingBubble } from './components/see-floating-bubble/index'
import { SeeHighlight } from './components/see-highlight/index'
import { SeeTransition } from './components/see-transition/index'
import { SeeTour } from './components/see-tour/index'
import { SeeSubmitBar } from './components/see-submit-bar/index'
import { SeeGoodsAction, SeeGoodsActionIcon, SeeGoodsActionButton } from './components/see-goods-action/index'
import { SeeAddressList } from './components/see-address-list/index'
import { SeeAddressEdit } from './components/see-address-edit/index'
import { SeeContactCard } from './components/see-contact-card/index'
import { SeeContactEdit } from './components/see-contact-edit/index'
import { SeeContactList } from './components/see-contact-list/index'
import { SeeCouponList } from './components/see-coupon-list/index'
import { SeeCouponCell } from './components/see-coupon-cell/index'
import { SeeArea } from './components/see-area/index'
import { SeeRollingText } from './components/see-rolling-text/index'
import { SeeBarrage } from './components/see-barrage/index'
import { SeeMarquee } from './components/see-marquee/index'
import { SeePrice } from './components/see-price/index'
import { SeeFilter } from './components/see-filter/index'
import { SeeCountDown } from './components/see-count-down/index'
import { SeeCountTo } from './components/see-count-to/index'
import { SeeStatistic } from './components/see-statistic/index'
import { SeeList } from './components/see-list/index'
import { SeeTimeline } from './components/see-timeline/index'
import { SeeLoadMore } from './components/see-load-more/index'
import { SeeVirtualList } from './components/see-virtual-list/index'
import { SeeTable } from './components/see-table/index'

// 反馈组件
import { SeePopup } from './components/see-popup/index'
import { SeeToast, toast } from './components/see-toast/index'
import { SeeNotify, notify } from './components/see-notify/index'
import { SeeModal, modal } from './components/see-modal/index'
import { SeeActionSheet } from './components/see-action-sheet/index'
import { SeeTooltip } from './components/see-tooltip/index'
import { SeePopover } from './components/see-popover/index'
import { SeeAlert } from './components/see-alert/index'
import { SeeResult } from './components/see-result/index'
import { SeeNoticeBar } from './components/see-notice-bar/index'
import { SeeCollapse, SeeCollapseItem } from './components/see-collapse/index'
import { SeeSwipeAction } from './components/see-swipe-action/index'
import { SeeCopy, copy as seeCopy } from './components/see-copy/index'
import { SeeCurtain } from './components/see-curtain/index'
import { SeeParse } from './components/see-parse/index'
import { SeeMarkdown } from './components/see-markdown/index'

// 业务组件
import { SeeWatermark } from './components/see-watermark/index'
import { SeeCoupon } from './components/see-coupon/index'
import { SeeScratchCard } from './components/see-scratch-card/index'

// 工具 Hooks
import { formatCurrency, useCurrencyFormat } from './utils/hooks/useCurrencyFormat'
import { formatDate, useDateFormat } from './utils/hooks/useDateFormat'
import { formatTimeAgo, useTimeAgo } from './utils/hooks/useTimeAgo'
import { useTheme } from './utils/hooks/useTheme'
import { useForm } from './utils/hooks/useForm'
import { useField } from './utils/hooks/useField'
import { formatCountdown, parseCountdownTime, useCountdown } from './utils/hooks/useCountdown'
import { easeOutExpo, formatCountToValue, useCountTo } from './utils/hooks/useCountTo'
import { useVirtualWindow } from './utils/hooks/useVirtualWindow'
import { useThemeColor, applyThemeColorOnLaunch, DEFAULT_COLORS, PRIMARY_PRESETS } from './utils/hooks/useThemeColor'
import { useSkeletonGlobal } from './utils/hooks/useSkeletonGlobal'
import { isValidHex } from './utils/colorDerive'

// 反馈组件公共 Hooks
import { useZIndex } from './utils/hooks/useZIndex'
import { useLockScroll, resetLockScroll } from './utils/hooks/useLockScroll'
import { useTransition } from './utils/hooks/useTransition'
import { useOverlay } from './utils/hooks/useOverlay'
import { usePopup } from './utils/hooks/usePopup'
import { useTeleport } from './utils/hooks/useTeleport'
import { useGesture } from './utils/hooks/useGesture'
import { usePopoverPosition } from './utils/hooks/usePopoverPosition'
import { useNavbarI18n } from './utils/hooks/useNavbarI18n'
import { useCopy } from './utils/hooks/useCopy'

const components: Component[] = [
  // 原有组件
  SeeButton,
  SeeText,
  SeeTextEllipsis,
  SeeAvatar,
  SeeAvatarGroup,
  SeeAlbum,
  SeeLink,
  SeeTag,
  SeeBadge,
  SeeIcon,
  SeeImage,
  SeeQrcode,
  SeeConfig,
  // 表单体系
  SeeForm,
  SeeFormItem,
  SeeInput,
  SeeTextarea,
  SeeCheckbox,
  SeeCheckboxGroup,
  SeeRadio,
  SeeRadioGroup,
  SeeSwitch,
  SeeRate,
  SeeSlider,
  SeeNumberBox,
  SeeSearch,
  SeeSelect,
  SeePicker,
  SeeCascader,
  SeeDatetimePicker,
  SeeCalendar,
  SeeUpload,
  SeeImgCropper,
  SeeColorPicker,
  SeeCode,
  SeePasswordInput,
  SeeKeyboard,
  // 布局组件
  SeeBox,
  SeeSpace,
  SeeSafeArea,
  SeeLazyload,
  SeeDivider,
  SeeLine,
  SeeOverlay,
  SeeNoNetwork,
  SeeLayout,
  SeeLayoutItem,
  SeeCell,
  SeeCard,
  SeeGrid,
  SeeGridItem,
  SeeSticky,
  SeeLoadingIcon,
  SeeLoadingPage,
  SeeSkeleton,
  SeeSkeletonGlobal,
  SeeSwiper,
  SeeScrollList,
  SeeWaterfall,
  // 数据组件
  SeeLineProgress,
  SeeCircleProgress,
  SeeCountDown,
  SeeCountTo,
  SeeStatistic,
  SeeList,
  SeeTimeline,
  SeeLoadMore,
  SeeVirtualList,
  SeeTable,
  // 反馈组件
  SeePopup,
  SeeToast,
  SeeResult,
  SeeNotify,
  SeeModal,
  SeeActionSheet,
  SeeTooltip,
  SeePopover,
  SeeAlert,
  SeeNoticeBar,
  SeeCollapse,
  SeeCollapseItem,
  SeeSwipeAction,
  SeeCopy,
  SeeCurtain,
  // 内容解析
  SeeParse,
  SeeMarkdown,
  // 业务组件
  SeeWatermark,
  SeeCoupon,
  SeeScratchCard,
  // 导航补充
  SeeFab,
  SeeFixedNav,
  SeeDrag,
  SeeSidebar,
  SeeBreadcrumb,
  SeeAnchor,
  SeeSortButton,
  SeeShareSheet,
  SeeImagePreview,
  SeeTreeSelect,
  SeeProductCard,
  SeeSku,
  SeeSignature,
  SeePullRefresh,
  SeeFloatingPanel,
  SeeFloatingBubble,
  SeeHighlight,
  SeeTransition,
  SeeTour,
  SeeSubmitBar,
  SeeGoodsAction,
  SeeGoodsActionIcon,
  SeeGoodsActionButton,
  SeeAddressList,
  SeeAddressEdit,
  SeeContactCard,
  SeeContactEdit,
  SeeContactList,
  SeeCouponList,
  SeeCouponCell,
  SeeArea,
  SeeRollingText,
  SeeBarrage,
  SeeMarquee,
  SeePrice,
  SeeFilter
]

export interface SeeYouUIOptions {
  i18n?: I18nInstance
}

const install = (app: App, options?: SeeYouUIOptions) => {
  components.forEach((component) => {
    const name = (component as { name?: string }).name
    if (name) {
      app.component(name, component)
    } else {
      console.warn('SeeYouUI: 组件缺少 name 属性，无法自动注册', component)
    }
  })

  // 安装 i18n 实例（如果用户传入了自定义 i18n）
  if (options?.i18n) {
    options.i18n.install(app)
  }
}

export {
  // 国际化
  createI18n,
  useI18n,
  i18nT as t,
  // 工具 Hooks
  formatCurrency,
  useCurrencyFormat,
  formatTimeAgo,
  useDateFormat,
  formatDate,
  useTimeAgo,
  useTheme,
  useForm,
  useField,
  useCountdown,
  parseCountdownTime,
  formatCountdown,
  useCountTo,
  easeOutExpo,
  formatCountToValue,
  useVirtualWindow,
  useThemeColor,
  applyThemeColorOnLaunch,
  DEFAULT_COLORS,
  PRIMARY_PRESETS,
  useSkeletonGlobal,
  isValidHex,
  // 反馈组件公共 Hooks
  useZIndex,
  useLockScroll,
  resetLockScroll,
  useTransition,
  useOverlay,
  usePopup,
  useTeleport,
  useGesture,
  usePopoverPosition,
  useNavbarI18n,
  useCopy,
  // 原有组件
  SeeButton,
  SeeText,
  SeeTextEllipsis,
  SeeAvatar,
  SeeAvatarGroup,
  SeeAlbum,
  SeeLink,
  SeeTag,
  SeeBadge,
  SeeIcon,
  SeeImage,
  SeeQrcode,
  SeeConfig,
  // 表单体系
  SeeForm,
  SeeFormItem,
  SeeInput,
  SeeTextarea,
  SeeCheckbox,
  SeeCheckboxGroup,
  SeeRadio,
  SeeRadioGroup,
  SeeSwitch,
  SeeRate,
  SeeSlider,
  SeeNumberBox,
  SeeSearch,
  SeeSelect,
  SeePicker,
  SeeCascader,
  SeeDatetimePicker,
  SeeCalendar,
  SeeUpload,
  SeeImgCropper,
  SeeColorPicker,
  SeeCode,
  SeePasswordInput,
  SeeKeyboard,
  // 布局组件
  SeeBox,
  SeeSpace,
  SeeSafeArea,
  SeeLazyload,
  SeeDivider,
  SeeLine,
  SeeOverlay,
  SeeNoNetwork,
  SeeLayout,
  SeeLayoutItem,
  SeeCell,
  SeeCard,
  SeeGrid,
  SeeGridItem,
  SeeSticky,
  SeeLoadingIcon,
  SeeLoadingPage,
  SeeSkeleton,
  SeeSkeletonGlobal,
  SeeSwiper,
  SeeScrollList,
  SeeWaterfall,
  // 数据组件
  SeeLineProgress,
  SeeCircleProgress,
  SeeCountDown,
  SeeCountTo,
  SeeStatistic,
  SeeList,
  SeeTimeline,
  SeeLoadMore,
  SeeVirtualList,
  SeeTable,
  // 反馈组件
  SeePopup,
  SeeToast,
  SeeResult,
  toast,
  SeeNotify,
  notify,
  SeeModal,
  modal,
  SeeActionSheet,
  SeeTooltip,
  SeePopover,
  SeeAlert,
  SeeNoticeBar,
  SeeCollapse,
  SeeCollapseItem,
  SeeSwipeAction,
  SeeCopy,
  SeeCurtain,
  seeCopy,
  // 内容解析
  SeeParse,
  SeeMarkdown,
  // 业务组件
  SeeWatermark,
  SeeCoupon,
  SeeScratchCard,
  SeeFab,
  SeeFixedNav,
  SeeDrag,
  SeeSidebar,
  SeeBreadcrumb,
  SeeAnchor,
  SeeSortButton,
  SeeShareSheet,
  SeeImagePreview,
  SeeTreeSelect,
  SeeProductCard,
  SeeSku,
  SeeSignature,
  SeePullRefresh,
  SeeFloatingPanel,
  SeeFloatingBubble,
  SeeHighlight,
  SeeTour,
  SeeSubmitBar,
  SeeGoodsAction,
  SeeGoodsActionIcon,
  SeeGoodsActionButton,
  SeeAddressList,
  SeeAddressEdit,
  SeeContactCard,
  SeeContactEdit,
  SeeContactList,
  SeeCouponList,
  SeeCouponCell,
  SeeArea,
  SeeRollingText,
  SeeBarrage,
  SeeMarquee,
  SeePrice,
  SeeFilter
}

export default {
  install
}

// 类型导出
export type { CreateI18nOptions, I18nInstance, I18nUseReturn, LocaleMessages }
export type { SeeButtonProps, SeeButtonEmits, ButtonType, ButtonSize } from './components/see-button/type'
export type { SeeTextEllipsisProps, SeeTextEllipsisEmits, SeeTextEllipsisExpose, TextEllipsisPosition } from './components/see-text-ellipsis/type'
export type { SeeAvatarProps, SeeAvatarEmits, AvatarSize, AvatarShape, AvatarFit } from './components/see-avatar/type'
export type { SeeAvatarGroupProps, SeeAvatarGroupEmits, AvatarGroupItem } from './components/see-avatar-group/type'
export type { SeeAlbumProps, SeeAlbumEmits, AlbumFit } from './components/see-album/type'
export type { FormRule, FormInstance, FormItemInstance, ValidateResult, ValidateError } from './utils/shared/form-types'
export type { CascaderOption } from './components/see-cascader/type'
export type { SelectOption } from './components/see-select/type'
export type { PickerOption, PickerColumn } from './components/see-picker/type'
export type { UploadFileItem } from './components/see-upload/type'
export type { SeeImgCropperProps, SeeImgCropperEmits, SeeImgCropperExpose, ImgCropperResult } from './components/see-img-cropper/type'
export type { SeeColorPickerProps, SeeColorPickerEmits } from './components/see-color-picker/type'
export type { SeeLineProgressProps, SeeLineProgressStatus } from './components/see-line-progress/type'
export type { SeeCircleProgressProps, SeeCircleProgressStatus, SeeCircleProgressStartPosition } from './components/see-circle-progress/type'
export type { SeeSpaceProps, SpaceSize, SpaceDirection, SpaceAlign } from './components/see-space/type'
export type { SeeSafeAreaProps, SeeSafeAreaEmits, SafeAreaPosition } from './components/see-safe-area/type'
export type { SeeLazyloadProps, SeeLazyloadEmits, SeeLazyloadExpose } from './components/see-lazyload/type'
export type { SeeStickyProps, SeeStickyEmits, SeeStickyExpose } from './components/see-sticky/type'
export type { SeeDividerProps, DividerContentPosition } from './components/see-divider/type'
export type { SeeFabProps, FabType, FabSize, FabShape, FabPosition, FabDragAxis, SeeFabDragOffset } from './components/see-fab/type'
export type { SeeFixedNavProps, SeeFixedNavEmits, FixedNavItem, FixedNavPosition } from './components/see-fixed-nav/type'
export type { SeeDragProps, SeeDragEmits, DragDirection, DragBoundary, DragOffset } from './components/see-drag/type'
export type { SeeSidebarProps, SidebarItem } from './components/see-sidebar/type'
export type { SeeBreadcrumbProps, SeeBreadcrumbEmits, BreadcrumbItem, BreadcrumbSize } from './components/see-breadcrumb/type'
export type { SeeAnchorProps, SeeAnchorEmits, SeeAnchorExpose, AnchorItem, AnchorDirection } from './components/see-anchor/type'
export type { SeeSortButtonProps, SeeSortButtonEmits, SortButtonOrder } from './components/see-sort-button/type'
export type { SeeShareSheetProps, ShareSheetOption, ShareSheetNativePayload } from './components/see-share-sheet/type'
export type { SeeImagePreviewProps } from './components/see-image-preview/type'
export type { SeeTreeSelectProps, TreeSelectItem, TreeSelectChild } from './components/see-tree-select/type'
export type { SeeProductCardProps } from './components/see-product-card/type'
export type { SeeSkuProps, SeeSkuGoods, SeeSkuTreeItem, SeeSkuTreeValue, SeeSkuListItem, SeeSkuSelectedDetail } from './components/see-sku/type'
export type { SeeSignatureProps } from './components/see-signature/type'
export type { SeePullRefreshProps, PullRefreshStatus } from './components/see-pull-refresh/type'
export type { SeeFloatingPanelProps, SeeFloatingPanelEmits, SeeFloatingPanelExpose } from './components/see-floating-panel/type'
export type {
  SeeFloatingBubbleProps,
  SeeFloatingBubbleEmits,
  FloatingBubbleAxis,
  FloatingBubbleMagnetic,
  FloatingBubbleOffset,
  FloatingBubbleGap
} from './components/see-floating-bubble/type'
export type { SeeHighlightProps, SeeHighlightEmits, HighlightSegment } from './components/see-highlight/type'
export type { SeeQrcodeProps, SeeQrcodeEmits, QrcodeErrorLevel } from './components/see-qrcode/type'
export type { SeeTransitionProps, SeeTransitionEmits, SeeTransitionExpose, TransitionName } from './components/see-transition/type'
export type { SeeLoadMoreProps, SeeLoadMoreEmits, LoadMoreStatus } from './components/see-load-more/type'
export type { SeeTourProps, SeeTourEmits, SeeTourExpose, TourStep, TourPlacement } from './components/see-tour/type'
export type { SeeSubmitBarProps, SubmitBarButtonType } from './components/see-submit-bar/type'
export type {
  SeeGoodsActionProps,
  SeeGoodsActionIconProps,
  SeeGoodsActionButtonProps,
  GoodsActionButtonType
} from './components/see-goods-action/type'
export type { SeeAddressListProps, AddressListItem } from './components/see-address-list/type'
export type { SeeAddressEditProps, AddressEditInfo } from './components/see-address-edit/type'
export type { SeeContactCardProps, ContactCardType } from './components/see-contact-card/type'
export type { SeeContactEditProps, ContactEditInfo } from './components/see-contact-edit/type'
export type { SeeContactListProps, ContactListItem } from './components/see-contact-list/type'
export type { SeeCouponListProps, CouponListItem } from './components/see-coupon-list/type'
export type { SeeCouponCellProps } from './components/see-coupon-cell/type'
export type { SeePasswordInputProps } from './components/see-password-input/type'
export type { SeeAreaProps, AreaList, AreaOption, AreaResult } from './components/see-area/type'
export { areaListToOptions } from './components/see-area/area-utils'
export type { SeeRollingTextProps, RollingTextDirection, RollingTextStopOrder } from './components/see-rolling-text/type'
export type { SeeBarrageProps, BarrageItem } from './components/see-barrage/type'
export type { SeeMarqueeProps, SeeMarqueeEmits, SeeMarqueeExpose, MarqueeDirection } from './components/see-marquee/type'
export type { SeePriceProps, SeePriceEmits, PriceSize, CurrencyPosition } from './components/see-price/type'
export type {
  SeeFilterProps,
  SeeFilterEmits,
  SeeFilterExpose,
  FilterGroup,
  FilterOption,
  FilterValues,
  FilterSelectType
} from './components/see-filter/type'
export type { SeeCountDownProps, SeeCountDownTimeData } from './components/see-count-down/type'
export type { SeeCountToProps } from './components/see-count-to/type'
export type { SeeStatisticProps, SeeStatisticEmits, SeeStatisticExpose, StatisticSize, StatisticTrend } from './components/see-statistic/type'
export type { SeeListProps, SeeListItemScope, SeeListGroupScope } from './components/see-list/type'
export type { SeeTimelineProps, SeeTimelineEmits, TimelineItem } from './components/see-timeline/type'
export type {
  SeeVirtualListProps,
  SeeVirtualListItemScope,
  SeeVirtualListRangeChange,
  SeeVirtualListScrollEvent
} from './components/see-virtual-list/type'
export type {
  SeeTableColumn,
  SeeTablePagination,
  SeeTableProps,
  SeeTableCellScope,
  SeeTableHeaderScope,
  SeeTableSortChange,
  SeeTableRangeChange,
  SeeTablePageChange
} from './components/see-table/type'
export type { CountdownTimeData, UseCountdownOptions } from './utils/hooks/useCountdown'
export type { CountToFormatOptions, UseCountToOptions } from './utils/hooks/useCountTo'
export type { VirtualWindowRange, UseVirtualWindowOptions } from './utils/hooks/useVirtualWindow'
export type { UseTransitionOptions, TransitionState } from './utils/hooks/useTransition'
export type { UseOverlayOptions } from './utils/hooks/useOverlay'
export type { UsePopupOptions } from './utils/hooks/usePopup'
export type { UseTeleportOptions } from './utils/hooks/useTeleport'
export type { UseGestureOptions, SwipeDirection, GestureDirection } from './utils/hooks/useGesture'
export type { UsePopoverPositionOptions, PopoverPosition, Rect } from './utils/hooks/usePopoverPosition'
export type { UseCopyOptions } from './utils/hooks/useCopy'
export type { UseSkeletonGlobalReturn } from './utils/hooks/useSkeletonGlobal'
export type { SeeSkeletonGlobalProps } from './components/see-skeleton-global/type'
export type { SeePopupProps, SeePopupEmits, PopupPosition } from './components/see-popup/type'
export type { SeeToastProps, SeeToastEmits, ToastOptions, ToastType, ToastPosition } from './components/see-toast/type'
export type { SeeResultProps, SeeResultEmits, ResultStatus } from './components/see-result/type'
export type { SeeNotifyProps, SeeNotifyEmits, NotifyOptions, NotifyType } from './components/see-notify/type'
export type { SeeModalProps, SeeModalEmits, ModalOptions, ModalConfirmType } from './components/see-modal/type'
export type { SeeActionSheetProps, SeeActionSheetEmits, ActionSheetAction } from './components/see-action-sheet/type'
export type { SeeTooltipProps, SeeTooltipEmits, TooltipPosition, TooltipTrigger, TooltipEffect } from './components/see-tooltip/type'
export type { SeePopoverProps, SeePopoverEmits, PopoverPosition as SeePopoverPosition, PopoverTrigger } from './components/see-popover/type'
export type { SeeAlertProps, SeeAlertEmits, AlertType, AlertEffect } from './components/see-alert/type'
export type { SeeNoticeBarProps, SeeNoticeBarEmits, NoticeBarType } from './components/see-notice-bar/type'
export type { SeeCollapseProps, SeeCollapseEmits, SeeCollapseItemProps, SeeCollapseItemEmits } from './components/see-collapse/type'
export type { SeeSwipeActionProps, SeeSwipeActionEmits, SwipeActionItem, SwipeActionStyle } from './components/see-swipe-action/type'
export type { SeeCopyProps, SeeCopyEmits, CopyOptions } from './components/see-copy/type'
export type { SeeCurtainProps, SeeCurtainEmits, CurtainClosePosition } from './components/see-curtain/type'
export type {
  SeeParseProps,
  SeeParseEmits,
  SeeParseNode,
  SeeParseNodeAttrs,
  SeeParseTextNode,
  SeeParseElementNode,
  UseHtmlParserOptions
} from './components/see-parse/type'
export type { SeeMarkdownProps, SeeMarkdownEmits, MarkdownParserOptions } from './components/see-markdown/type'
export type { SeeWatermarkProps, SeeWatermarkEmits } from './components/see-watermark/type'
export type { SeeCouponProps, SeeCouponEmits, CouponStatus, CouponType } from './components/see-coupon/type'
export type { SeeScratchCardProps, SeeScratchCardEmits } from './components/see-scratch-card/type'
export type { ThemeColorState, ThemeColorToken, ThemeColorPreset, UseThemeColorReturn } from './utils/hooks/useThemeColor'
export type { ColorPalette, ThemeMode } from './utils/colorDerive'
