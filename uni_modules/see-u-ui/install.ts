import type { App, Component } from 'vue'

import type { I18nInstance } from './locale/type'

import { SeeButton } from './components/see-button/index'
import { SeeText } from './components/see-text/index'
import { SeeTextEllipsis } from './components/see-text-ellipsis/index'
import { SeeAvatar } from './components/see-avatar/index'
import { SeeAlbum } from './components/see-album/index'
import { SeeAvatarGroup } from './components/see-avatar-group/index'
import { SeeLink } from './components/see-link/index'
import { SeeTag } from './components/see-tag/index'
import { SeeBarcode } from './components/see-barcode/index'
import { SeeBadge } from './components/see-badge/index'
import { SeeIcon } from './components/see-icon/index'
import { SeeImage } from './components/see-image/index'
import { SeeIndicator } from './components/see-indicator/index'
import { SeeInputTag } from './components/see-input-tag/index'
import { SeeSlideVerify } from './components/see-slide-verify/index'
import { SeeAutoComplete } from './components/see-auto-complete/index'
import { SeeNumberKeyboard } from './components/see-number-keyboard/index'
import { SeeSendCode } from './components/see-send-code/index'
import { SeeCheckButton } from './components/see-check-button/index'
import { SeePasswordStrength } from './components/see-password-strength/index'
import { SeeAmountInput } from './components/see-amount-input/index'
import { SeeBankCard } from './components/see-bank-card/index'
import { SeePayButton } from './components/see-pay-button/index'
import { SeeInvoice } from './components/see-invoice/index'
import { SeeLogistics } from './components/see-logistics/index'
import { SeeAgreement } from './components/see-agreement/index'
import { SeeLicensePlate } from './components/see-license-plate/index'
import { SeeOrderCard } from './components/see-order-card/index'
import { SeeReview } from './components/see-review/index'
import { SeeRefund } from './components/see-refund/index'
import { SeeCartBar } from './components/see-cart-bar/index'
import { SeeDelivery } from './components/see-delivery/index'
import { SeePayMethod } from './components/see-pay-method/index'
import { SeePickupCode } from './components/see-pickup-code/index'
import { SeeAddressCard } from './components/see-address-card/index'
import { SeeMemberCard } from './components/see-member-card/index'
import { SeeStoreCard } from './components/see-store-card/index'
import { SeeGiftCard } from './components/see-gift-card/index'
import { SeeCheckIn } from './components/see-check-in/index'
import { SeeWallet } from './components/see-wallet/index'
import { SeeTicketCard } from './components/see-ticket-card/index'
import { SeeRedPacket } from './components/see-red-packet/index'
import { SeeFlashSale } from './components/see-flash-sale/index'
import { SeeGroupBuy } from './components/see-group-buy/index'
import { SeeBookingCard } from './components/see-booking-card/index'
import { SeeQueueCard } from './components/see-queue-card/index'
import { SeeTaskCard } from './components/see-task-card/index'
import { SeeParkingCard } from './components/see-parking-card/index'
import { SeeReceiptCard } from './components/see-receipt-card/index'
import { SeePointsCard } from './components/see-points-card/index'
import { SeeFlightCard } from './components/see-flight-card/index'
import { SeeHotelCard } from './components/see-hotel-card/index'
import { SeeTrainCard } from './components/see-train-card/index'
import { SeeWarrantyCard } from './components/see-warranty-card/index'
import { SeeBillCard } from './components/see-bill-card/index'
import { SeeContractCard } from './components/see-contract-card/index'
import { SeeInsuranceCard } from './components/see-insurance-card/index'
import { SeeApprovalCard } from './components/see-approval-card/index'
import { SeeExpenseCard } from './components/see-expense-card/index'
import { SeeLeaveCard } from './components/see-leave-card/index'
import { SeeMeetingCard } from './components/see-meeting-card/index'
import { SeeAttendanceCard } from './components/see-attendance-card/index'
import { SeeTripCard } from './components/see-trip-card/index'
import { SeeVisitorCard } from './components/see-visitor-card/index'
import { SeeWorkOrderCard } from './components/see-work-order-card/index'
import { SeeAssetCard } from './components/see-asset-card/index'
import { SeeVehicleCard } from './components/see-vehicle-card/index'
import { SeeParcelCard } from './components/see-parcel-card/index'
import { SeeShiftCard } from './components/see-shift-card/index'
import { SeeOvertimeCard } from './components/see-overtime-card/index'
import { SeeDeviceCard } from './components/see-device-card/index'
import { SeeCourseCard } from './components/see-course-card/index'
import { SeeChargingCard } from './components/see-charging-card/index'
import { SeeClinicCard } from './components/see-clinic-card/index'
import { SeePrescriptionCard } from './components/see-prescription-card/index'
import { SeeExamCard } from './components/see-exam-card/index'
import { SeeGymCard } from './components/see-gym-card/index'
import { SeeRentCard } from './components/see-rent-card/index'
import { SeeInstallment } from './components/see-installment/index'
import { SeeInviteCard } from './components/see-invite-card/index'
import { SeeQrcode } from './components/see-qrcode/index'
import { SeeConfig } from './components/see-config/index'
import { SeeForm } from './components/see-form/index'
import { SeeFooter } from './components/see-footer/index'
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
import { SeeBox } from './components/see-box/index'
import { SeeSpace } from './components/see-space/index'
import { SeeSafeArea } from './components/see-safe-area/index'
import { SeeLazyload } from './components/see-lazyload/index'
import { SeeDivider } from './components/see-divider/index'
import { SeeDrawer } from './components/see-drawer/index'
import { SeeDescriptions } from './components/see-descriptions/index'
import { SeeLine } from './components/see-line/index'
import { SeeOverlay } from './components/see-overlay/index'
import { SeeNoNetwork } from './components/see-no-network/index'
import { SeeLayout, SeeLayoutItem } from './components/see-layout/index'
import { SeeCell } from './components/see-cell/index'
import { SeeCellGroup } from './components/see-cell-group/index'
import { SeeCheckList } from './components/see-check-list/index'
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
import { SeeTimeSelect } from './components/see-time-select/index'
import { SeeLoadMore } from './components/see-load-more/index'
import { SeeVirtualList } from './components/see-virtual-list/index'
import { SeeTable } from './components/see-table/index'
import { SeePopup } from './components/see-popup/index'
import { SeeToast } from './components/see-toast/index'
import { SeeNotify } from './components/see-notify/index'
import { SeeModal } from './components/see-modal/index'
import { SeeActionSheet } from './components/see-action-sheet/index'
import { SeeTooltip } from './components/see-tooltip/index'
import { SeePopover } from './components/see-popover/index'
import { SeePopconfirm } from './components/see-popconfirm/index'
import { SeeAlert } from './components/see-alert/index'
import { SeeAffix } from './components/see-affix/index'
import { SeeResult } from './components/see-result/index'
import { SeeNoticeBar } from './components/see-notice-bar/index'
import { SeeCollapse, SeeCollapseItem } from './components/see-collapse/index'
import { SeeSwipeAction } from './components/see-swipe-action/index'
import { SeeCopy } from './components/see-copy/index'
import { SeeCurtain } from './components/see-curtain/index'
import { SeeParse } from './components/see-parse/index'
import { SeeMarkdown } from './components/see-markdown/index'
import { SeeWatermark } from './components/see-watermark/index'
import { SeeCoupon } from './components/see-coupon/index'
import { SeeScratchCard } from './components/see-scratch-card/index'

import { SeeBackTop } from './components/see-backtop/index'
import { SeeCityLocate } from './components/see-city-locate/index'
import { SeeDropdown } from './components/see-dropdown/index'
import { SeeDropdownItem } from './components/see-dropdown-item/index'
import { SeeEmpty } from './components/see-empty/index'
import { SeeIndexList } from './components/see-index-list/index'
import { SeeNavbar } from './components/see-navbar/index'
import { SeeNavbarMini } from './components/see-navbar-mini/index'
import { SeePagination } from './components/see-pagination/index'
import { SeeSteps } from './components/see-steps/index'
import { SeeSubsection } from './components/see-subsection/index'
import { SeeTabs } from './components/see-tabs/index'
import { SeeTabPane } from './components/see-tab-pane/index'
import { SeeTabbar } from './components/see-tabbar/index'
import { SeeTree } from './components/see-tree/index'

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
  SeeIndicator,
  SeeInputTag,
  SeeSlideVerify,
  SeeAutoComplete,
  SeeNumberKeyboard,
  SeeSendCode,
  SeeCheckButton,
  SeePasswordStrength,
  SeeAmountInput,
  SeeBankCard,
  SeePayButton,
  SeeInvoice,
  SeeLogistics,
  SeeAgreement,
  SeeLicensePlate,
  SeeOrderCard,
  SeeReview,
  SeeRefund,
  SeeCartBar,
  SeeDelivery,
  SeePayMethod,
  SeePickupCode,
  SeeAddressCard,
  SeeMemberCard,
  SeeStoreCard,
  SeeGiftCard,
  SeeCheckIn,
  SeeWallet,
  SeeTicketCard,
  SeeRedPacket,
  SeeFlashSale,
  SeeGroupBuy,
  SeeBookingCard,
  SeeQueueCard,
  SeeTaskCard,
  SeeParkingCard,
  SeeReceiptCard,
  SeePointsCard,
  SeeFlightCard,
  SeeHotelCard,
  SeeTrainCard,
  SeeWarrantyCard,
  SeeBillCard,
  SeeContractCard,
  SeeInsuranceCard,
  SeeApprovalCard,
  SeeExpenseCard,
  SeeLeaveCard,
  SeeMeetingCard,
  SeeAttendanceCard,
  SeeTripCard,
  SeeVisitorCard,
  SeeWorkOrderCard,
  SeeAssetCard,
  SeeVehicleCard,
  SeeParcelCard,
  SeeShiftCard,
  SeeOvertimeCard,
  SeeDeviceCard,
  SeeCourseCard,
  SeeChargingCard,
  SeeClinicCard,
  SeePrescriptionCard,
  SeeExamCard,
  SeeGymCard,
  SeeRentCard,
  SeeInstallment,
  SeeInviteCard,
  SeeQrcode,
  SeeConfig,
  // 表单体系
  SeeForm,
  SeeFooter,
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
  SeeDescriptions,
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
  SeeDrawer,
  SeeLine,
  SeeOverlay,
  SeeNoNetwork,
  SeeLayout,
  SeeLayoutItem,
  SeeCell,
  SeeCellGroup,
  SeeCheckList,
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
  SeeTimeSelect,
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
  SeePopconfirm,
  SeeAlert,
  SeeAffix,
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
  SeeFilter,
  // 入口补全（此前仅 easycom 可用）
  SeeBackTop,
  SeeBarcode,
  SeeCityLocate,
  SeeDropdown,
  SeeDropdownItem,
  SeeEmpty,
  SeeIndexList,
  SeeNavbar,
  SeeNavbarMini,
  SeePagination,
  SeeSteps,
  SeeSubsection,
  SeeTabs,
  SeeTabPane,
  SeeTabbar,
  SeeTree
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

export { install }
export default { install }
