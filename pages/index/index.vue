<template>
  <see-config>
    <view class="content">
      <view class="content-detail">
        <view class="logo">
          <image src="/static/logo.png" alt="see-u-ui Logo" mode="heightFix"></image>
        </view>
        <view class="detail-text">
          <view class="title">SeeYouUI 1.3.3</view>
          <view class="subtitle">{{ t('home.subtitle') }}</view>
        </view>
      </view>
      <view class="content-detail">
        <text class="subtitle">
          {{ t('home.description') }}
        </text>
      </view>
      <view v-for="(item, index) in list" :key="index" class="list">
        <view class="list-title">
          <text>{{ t(item.titleKey) }}</text>
        </view>
        <view
          v-for="(val, key) in item.componentsList"
          :key="key"
          class="list-item"
          :style="key === 0 && 'border-top: 1px var(--see-border-four-color) solid'"
          @tap="clickItem(val.url)"
        >
          <text class="list-item-text">{{ locale === 'zh-CN' ? val.en + ' ' + val.zh : val.en }}</text>
        </view>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoTabBar } from '../useDemoTabBar'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/home'

const { t, locale } = useDemoI18n('navbar.index', pageMessages)
useDemoTabBar(locale, t)

const list = [
  {
    titleKey: 'home.section.basic',
    componentsList: [
      { en: 'Color', zh: '色彩', url: '/pages/seeColor/index' },
      { en: 'Button', zh: '按钮', url: '/pages/seeButton/index' },
      { en: 'Text', zh: '文本', url: '/pages/seeText/index' },
      { en: 'TextEllipsis', zh: '文本省略', url: '/pages/seeTextEllipsis/index' },
      { en: 'Highlight', zh: '文本高亮', url: '/pages/seeHighlight/index' },
      { en: 'Transition', zh: '过渡动画', url: '/pages/seeTransition/index' },
      { en: 'Avatar', zh: '头像', url: '/pages/seeAvatar/index' },
      { en: 'Album', zh: '相册', url: '/pages/seeAlbum/index' },
      { en: 'AvatarGroup', zh: '头像组', url: '/pages/seeAvatarGroup/index' },
      { en: 'Link', zh: '链接', url: '/pages/seeLink/index' },
      { en: 'Icon', zh: '图标', url: '/pages/seeIcon/index' },
      { en: 'Image', zh: '图片', url: '/pages/seeImage/index' },
      { en: 'Indicator', zh: '指示器', url: '/pages/seeIndicator/index' },
      { en: 'Qrcode', zh: '二维码', url: '/pages/seeQrcode/index' },
      { en: 'Barcode', zh: '条形码', url: '/pages/seeBarcode/index' },
      { en: 'Badge', zh: '徽标数', url: '/pages/seeBadge/index' },
      { en: 'Tag', zh: '标签', url: '/pages/seeTag/index' }
    ]
  },
  {
    titleKey: 'home.section.form',
    componentsList: [
      { en: 'Form', zh: '表单', url: '/pages/seeForm/index' },
      { en: 'Input', zh: '输入框', url: '/pages/seeInput/index' },
      { en: 'InputTag', zh: '标签输入框', url: '/pages/seeInputTag/index' },
      { en: 'SlideVerify', zh: '滑动验证', url: '/pages/seeSlideVerify/index' },
      { en: 'AutoComplete', zh: '自动补全', url: '/pages/seeAutoComplete/index' },
      { en: 'NumberKeyboard', zh: '数字键盘', url: '/pages/seeNumberKeyboard/index' },
      { en: 'SendCode', zh: '发送验证码', url: '/pages/seeSendCode/index' },
      { en: 'CheckButton', zh: '可选按钮组', url: '/pages/seeCheckButton/index' },
      { en: 'PasswordStrength', zh: '密码强度', url: '/pages/seePasswordStrength/index' },
      { en: 'AmountInput', zh: '金额输入', url: '/pages/seeAmountInput/index' },
      { en: 'BankCard', zh: '银行卡', url: '/pages/seeBankCard/index' },
      { en: 'PayButton', zh: '支付栏', url: '/pages/seePayButton/index' },
      { en: 'Invoice', zh: '发票信息', url: '/pages/seeInvoice/index' },
      { en: 'Logistics', zh: '物流信息', url: '/pages/seeLogistics/index' },
      { en: 'Agreement', zh: '协议勾选', url: '/pages/seeAgreement/index' },
      { en: 'LicensePlate', zh: '车牌号输入', url: '/pages/seeLicensePlate/index' },
      { en: 'OrderCard', zh: '订单卡片', url: '/pages/seeOrderCard/index' },
      { en: 'Review', zh: '商品评价', url: '/pages/seeReview/index' },
      { en: 'Refund', zh: '退款进度', url: '/pages/seeRefund/index' },
      { en: 'CartBar', zh: '购物车栏', url: '/pages/seeCartBar/index' },
      { en: 'Delivery', zh: '配送方式', url: '/pages/seeDelivery/index' },
      { en: 'PayMethod', zh: '支付方式', url: '/pages/seePayMethod/index' },
      { en: 'PickupCode', zh: '取货码', url: '/pages/seePickupCode/index' },
      { en: 'AddressCard', zh: '收货地址卡片', url: '/pages/seeAddressCard/index' },
      { en: 'MemberCard', zh: '会员卡', url: '/pages/seeMemberCard/index' },
      { en: 'StoreCard', zh: '门店卡片', url: '/pages/seeStoreCard/index' },
      { en: 'GiftCard', zh: '礼品卡', url: '/pages/seeGiftCard/index' },
      { en: 'CheckIn', zh: '签到', url: '/pages/seeCheckIn/index' },
      { en: 'Wallet', zh: '钱包', url: '/pages/seeWallet/index' },
      { en: 'TicketCard', zh: '票券卡片', url: '/pages/seeTicketCard/index' },
      { en: 'RedPacket', zh: '红包', url: '/pages/seeRedPacket/index' },
      { en: 'QueueCard', zh: '排队卡片', url: '/pages/seeQueueCard/index' },
      { en: 'TaskCard', zh: '任务卡片', url: '/pages/seeTaskCard/index' },
      { en: 'ParkingCard', zh: '停车卡片', url: '/pages/seeParkingCard/index' },
      { en: 'ReceiptCard', zh: '小票卡片', url: '/pages/seeReceiptCard/index' },
      { en: 'PointsCard', zh: '积分卡片', url: '/pages/seePointsCard/index' },
      { en: 'FlightCard', zh: '航班卡片', url: '/pages/seeFlightCard/index' },
      { en: 'HotelCard', zh: '酒店卡片', url: '/pages/seeHotelCard/index' },
      { en: 'TrainCard', zh: '火车票卡片', url: '/pages/seeTrainCard/index' },
      { en: 'WarrantyCard', zh: '保修卡', url: '/pages/seeWarrantyCard/index' },
      { en: 'BillCard', zh: '账单卡片', url: '/pages/seeBillCard/index' },
      { en: 'ContractCard', zh: '合同卡片', url: '/pages/seeContractCard/index' },
      { en: 'InsuranceCard', zh: '保单卡片', url: '/pages/seeInsuranceCard/index' },
      { en: 'ApprovalCard', zh: '审批卡片', url: '/pages/seeApprovalCard/index' },
      { en: 'ExpenseCard', zh: '报销卡片', url: '/pages/seeExpenseCard/index' },
      { en: 'LeaveCard', zh: '请假卡片', url: '/pages/seeLeaveCard/index' },
      { en: 'MeetingCard', zh: '会议卡片', url: '/pages/seeMeetingCard/index' },
      { en: 'AttendanceCard', zh: '考勤卡片', url: '/pages/seeAttendanceCard/index' },
      { en: 'TripCard', zh: '出差卡片', url: '/pages/seeTripCard/index' },
      { en: 'VisitorCard', zh: '访客卡片', url: '/pages/seeVisitorCard/index' },
      { en: 'WorkOrderCard', zh: '工单卡片', url: '/pages/seeWorkOrderCard/index' },
      { en: 'AssetCard', zh: '资产卡片', url: '/pages/seeAssetCard/index' },
      { en: 'VehicleCard', zh: '车辆卡片', url: '/pages/seeVehicleCard/index' },
      { en: 'ParcelCard', zh: '包裹卡片', url: '/pages/seeParcelCard/index' },
      { en: 'ShiftCard', zh: '排班卡片', url: '/pages/seeShiftCard/index' },
      { en: 'OvertimeCard', zh: '加班卡片', url: '/pages/seeOvertimeCard/index' },
      { en: 'DeviceCard', zh: '设备卡片', url: '/pages/seeDeviceCard/index' },
      { en: 'CourseCard', zh: '课程卡片', url: '/pages/seeCourseCard/index' },
      { en: 'ChargingCard', zh: '充电卡片', url: '/pages/seeChargingCard/index' },
      { en: 'ClinicCard', zh: '就诊卡片', url: '/pages/seeClinicCard/index' },
      { en: 'ExamCard', zh: '考试卡片', url: '/pages/seeExamCard/index' },
      { en: 'GymCard', zh: '健身卡', url: '/pages/seeGymCard/index' },
      { en: 'RentCard', zh: '租赁卡片', url: '/pages/seeRentCard/index' },
      { en: 'PrescriptionCard', zh: '处方卡片', url: '/pages/seePrescriptionCard/index' },
      { en: 'Installment', zh: '分期付款', url: '/pages/seeInstallment/index' },
      { en: 'InviteCard', zh: '邀请卡片', url: '/pages/seeInviteCard/index' },
      { en: 'BookingCard', zh: '预约卡片', url: '/pages/seeBookingCard/index' },
      { en: 'GroupBuy', zh: '拼团', url: '/pages/seeGroupBuy/index' },
      { en: 'FlashSale', zh: '秒杀', url: '/pages/seeFlashSale/index' },
      { en: 'Textarea', zh: '文本域', url: '/pages/seeTextarea/index' },
      { en: 'Checkbox', zh: '复选框', url: '/pages/seeCheckbox/index' },
      { en: 'Radio', zh: '单选框', url: '/pages/seeRadio/index' },
      { en: 'Switch', zh: '开关选择器', url: '/pages/seeSwitch/index' },
      { en: 'Rate', zh: '评分', url: '/pages/seeRate/index' },
      { en: 'Slider', zh: '滑动选择器', url: '/pages/seeSlider/index' },
      { en: 'NumberBox', zh: '步进器', url: '/pages/seeNumberBox/index' },
      { en: 'Search', zh: '搜索', url: '/pages/seeSearch/index' },
      { en: 'Select', zh: '经典下拉框', url: '/pages/seeSelect/index' },
      { en: 'Picker', zh: '选择器', url: '/pages/seePicker/index' },
      { en: 'Cascader', zh: '级联选择器', url: '/pages/seeCascader/index' },
      { en: 'DatetimePicker', zh: '日期选择器', url: '/pages/seeDatetimePicker/index' },
      { en: 'TimeSelect', zh: '时间选择', url: '/pages/seeTimeSelect/index' },
      { en: 'Calendar', zh: '日历', url: '/pages/seeCalendar/index' },
      { en: 'Upload', zh: '上传', url: '/pages/seeUpload/index' },
      { en: 'ImgCropper', zh: '图片裁剪', url: '/pages/seeImgCropper/index' },
      { en: 'ColorPicker', zh: '颜色选择器', url: '/pages/seeColorPicker/index' },
      { en: 'Code', zh: '验证码输入框', url: '/pages/seeCode/index' },
      { en: 'PasswordInput', zh: '密码输入框', url: '/pages/seePasswordInput/index' },
      { en: 'Keyboard', zh: '键盘', url: '/pages/seeKeyboard/index' }
    ]
  },
  {
    titleKey: 'home.section.layout',
    componentsList: [
      { en: 'Layout', zh: '布局', url: '/pages/seeLayout/index' },
      { en: 'Cell', zh: '单元格', url: '/pages/seeCell/index' },
      { en: 'CellGroup', zh: '单元格分组', url: '/pages/seeCellGroup/index' },
      { en: 'CheckList', zh: '可勾选列表', url: '/pages/seeCheckList/index' },
      { en: 'LoadingIcon', zh: '加载动画', url: '/pages/seeLoadingIcon/index' },
      { en: 'LoadingPage', zh: '加载页', url: '/pages/seeLoadingPage/index' },
      { en: 'ScrollList', zh: '横向滚动列表', url: '/pages/seeScrollList/index' },
      { en: 'Line', zh: '线条', url: '/pages/seeLine/index' },
      { en: 'Divider', zh: '分割线', url: '/pages/seeDivider/index' },
      { en: 'Card', zh: '卡片', url: '/pages/seeCard/index' },
      { en: 'Overlay', zh: '遮罩层', url: '/pages/seeOverlay/index' },
      { en: 'NoNetwork', zh: '无网络提示', url: '/pages/seeNoNetwork/index' },
      { en: 'Grid', zh: '宫格布局', url: '/pages/seeGrid/index' },
      { en: 'Swiper', zh: '轮播图', url: '/pages/seeSwiper/index' },
      { en: 'Skeleton', zh: '骨架屏', url: '/pages/seeSkeleton/index' },
      { en: 'Affix', zh: '固钉', url: '/pages/seeAffix/index' },
      { en: 'Sticky', zh: '吸顶', url: '/pages/seeSticky/index' },
      { en: 'Drag', zh: '拖拽', url: '/pages/seeDrag/index' },
      { en: 'Waterfall', zh: '瀑布流', url: '/pages/seeWaterfall/index' },
      { en: 'Box', zh: '盒子', url: '/pages/seeBox/index' },
      { en: 'Space', zh: '间距', url: '/pages/seeSpace/index' },
      { en: 'SafeArea', zh: '安全区', url: '/pages/seeSafeArea/index' },
      { en: 'Lazyload', zh: '懒加载', url: '/pages/seeLazyload/index' }
    ]
  },
  {
    titleKey: 'home.section.data',
    componentsList: [
      { en: 'List', zh: '列表', url: '/pages/seeList/index' },
      { en: 'Timeline', zh: '时间轴', url: '/pages/seeTimeline/index' },
      { en: 'LoadMore', zh: '加载更多', url: '/pages/seeLoadMore/index' },
      { en: 'VirtualList', zh: '虚拟列表', url: '/pages/seeVirtualList/index' },
      { en: 'LineProgress', zh: '线形进度条', url: '/pages/seeLineProgress/index' },
      { en: 'CircleProgress', zh: '环形进度条', url: '/pages/seeCircleProgress/index' },
      { en: 'Table', zh: '表格', url: '/pages/seeTable/index' },
      { en: 'CountDown', zh: '倒计时', url: '/pages/seeCountDown/index' },
      { en: 'CountTo', zh: '数字滚动', url: '/pages/seeCountTo/index' },
      { en: 'Statistic', zh: '统计数值', url: '/pages/seeStatistic/index' },
      { en: 'Descriptions', zh: '描述列表', url: '/pages/seeDescriptions/index' },
      { en: 'RollingText', zh: '翻滚文本', url: '/pages/seeRollingText/index' },
      { en: 'Barrage', zh: '弹幕', url: '/pages/seeBarrage/index' },
      { en: 'Marquee', zh: '跑马灯', url: '/pages/seeMarquee/index' }
    ]
  },
  {
    titleKey: 'home.section.feedback',
    componentsList: [
      { en: 'Popup', zh: '弹出层', url: '/pages/seePopup/index' },
      { en: 'Drawer', zh: '抽屉', url: '/pages/seeDrawer/index' },
      { en: 'Toast', zh: '消息提示', url: '/pages/seeToast/index' },
      { en: 'Notify', zh: '顶部通知', url: '/pages/seeNotify/index' },
      { en: 'Modal', zh: '模态框', url: '/pages/seeModal/index' },
      { en: 'ActionSheet', zh: '操作菜单', url: '/pages/seeActionSheet/index' },
      { en: 'Tooltip', zh: '长按提示', url: '/pages/seeTooltip/index' },
      { en: 'Popover', zh: '气泡提示', url: '/pages/seePopover/index' },
      { en: 'Popconfirm', zh: '气泡确认框', url: '/pages/seePopconfirm/index' },
      { en: 'Alert', zh: '警告提示', url: '/pages/seeAlert/index' },
      { en: 'NoticeBar', zh: '滚动通知', url: '/pages/seeNoticeBar/index' },
      { en: 'Collapse', zh: '折叠面板', url: '/pages/seeCollapse/index' },
      { en: 'SwipeAction', zh: '滑动单元格', url: '/pages/seeSwipeAction/index' },
      { en: 'PullRefresh', zh: '下拉刷新', url: '/pages/seePullRefresh/index' },
      { en: 'FloatingPanel', zh: '浮动面板', url: '/pages/seeFloatingPanel/index' },
      { en: 'FloatingBubble', zh: '浮动气泡', url: '/pages/seeFloatingBubble/index' },
      { en: 'ImagePreview', zh: '图片预览', url: '/pages/seeImagePreview/index' },
      { en: 'Copy', zh: '复制功能', url: '/pages/seeCopy/index' },
      { en: 'Curtain', zh: '幕帘', url: '/pages/seeCurtain/index' },
      { en: 'Result', zh: '结果页', url: '/pages/seeResult/index' }
    ]
  },
  {
    titleKey: 'home.section.navigation',
    componentsList: [
      { en: 'Navbar', zh: '自定义导航栏', url: '/pages/seeNavbar/index' },
      { en: 'NavbarMini', zh: '迷你导航栏', url: '/pages/seeNavbarMini/index' },
      { en: 'Tabbar', zh: '底部导航栏', url: '/pages/seeTabbar/index' },
      { en: 'BackTop', zh: '返回顶部', url: '/pages/seeBackTop/index' },
      { en: 'Fab', zh: '悬浮按钮', url: '/pages/seeFab/index' },
      { en: 'Footer', zh: '页脚', url: '/pages/seeFooter/index' },
      { en: 'FixedNav', zh: '悬浮导航', url: '/pages/seeFixedNav/index' },
      { en: 'Sidebar', zh: '侧边导航', url: '/pages/seeSidebar/index' },
      { en: 'Breadcrumb', zh: '面包屑', url: '/pages/seeBreadcrumb/index' },
      { en: 'Anchor', zh: '锚点导航', url: '/pages/seeAnchor/index' },
      { en: 'SortButton', zh: '排序按钮', url: '/pages/seeSortButton/index' },
      { en: 'Tour', zh: '漫游式引导', url: '/pages/seeTour/index' },
      { en: 'TreeSelect', zh: '分类选择', url: '/pages/seeTreeSelect/index' },
      { en: 'ShareSheet', zh: '分享面板', url: '/pages/seeShareSheet/index' },
      { en: 'Signature', zh: '签名板', url: '/pages/seeSignature/index' },
      { en: 'Tabs', zh: '标签页', url: '/pages/seeTabs/index' },
      { en: 'Subsection', zh: '分段器', url: '/pages/seeSubsection/index' },
      { en: 'Dropdown', zh: '下拉菜单', url: '/pages/seeDropdown/index' },
      { en: 'Pagination', zh: '分页器', url: '/pages/seePagination/index' },
      { en: 'Steps', zh: '步骤条', url: '/pages/seeSteps/index' },
      { en: 'IndexList', zh: '索引列表', url: '/pages/seeIndexList/index' },
      { en: 'Tree', zh: '树形组件', url: '/pages/seeTree/index' },
      { en: 'CityLocate', zh: '城市定位选择', url: '/pages/seeCityLocate/index' },
      { en: 'Empty', zh: '空状态', url: '/pages/seeEmpty/index' }
    ]
  },
  {
    titleKey: 'home.section.content',
    componentsList: [
      { en: 'Parse', zh: '富文本解析器', url: '/pages/seeParse/index' },
      { en: 'Markdown', zh: '文本解析', url: '/pages/seeMarkdown/index' }
    ]
  },
  {
    titleKey: 'home.section.business',
    componentsList: [
      { en: 'Watermark', zh: '水印', url: '/pages/seeWatermark/index' },
      { en: 'Coupon', zh: '优惠券', url: '/pages/seeCoupon/index' },
      { en: 'CouponList', zh: '优惠券列表', url: '/pages/seeCouponList/index' },
      { en: 'CouponCell', zh: '优惠券单元格', url: '/pages/seeCouponCell/index' },
      { en: 'ProductCard', zh: '商品卡片', url: '/pages/seeProductCard/index' },
      { en: 'Price', zh: '价格', url: '/pages/seePrice/index' },
      { en: 'Filter', zh: '筛选', url: '/pages/seeFilter/index' },
      { en: 'Sku', zh: '商品规格', url: '/pages/seeSku/index' },
      { en: 'ScratchCard', zh: '刮刮卡', url: '/pages/seeScratchCard/index' },
      { en: 'SubmitBar', zh: '提交订单栏', url: '/pages/seeSubmitBar/index' },
      { en: 'GoodsAction', zh: '商品导航', url: '/pages/seeGoodsAction/index' },
      { en: 'AddressList', zh: '地址列表', url: '/pages/seeAddressList/index' },
      { en: 'AddressEdit', zh: '地址编辑', url: '/pages/seeAddressEdit/index' },
      { en: 'ContactCard', zh: '联系人卡片', url: '/pages/seeContactCard/index' },
      { en: 'ContactEdit', zh: '联系人编辑', url: '/pages/seeContactEdit/index' },
      { en: 'ContactList', zh: '联系人列表', url: '/pages/seeContactList/index' },
      { en: 'Area', zh: '省市区选择', url: '/pages/seeArea/index' }
    ]
  }
]

const clickItem = (url: string) => uni.navigateTo({ url })
</script>

<style lang="scss" scoped>
.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: var(--see-bg-color);
}

.content-detail {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 24px;
  padding-top: 0;
  box-sizing: border-box;
}

.detail-text {
  margin-left: 24px;
  height: 100%;
  display: flex;
  justify-content: flex-start;
  flex-direction: column;
}

.title {
  font-size: 24px;
  font-weight: bold;
  color: var(--see-main-color);
}

.logo {
  height: 88px;
  margin-top: 12px;
  margin-bottom: 12px;
  image {
    width: 100%;
    height: 100%;
  }
}

.subtitle {
  font-size: 14px;
  color: var(--see-tips-color);
}

.list {
  width: 100%;
  box-sizing: border-box;
}

.list-title {
  font-size: 15px;
  color: var(--see-info-dark);
  padding: 12px 24px;
}

.list-item {
  width: 100%;
  padding: 12px 24px;
  box-sizing: border-box;
  border-bottom: 1px var(--see-border-four-color) solid;
}

.list-item-text {
  color: var(--see-main-color);
}
</style>
