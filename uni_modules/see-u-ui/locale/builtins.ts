import common from './messages/common'
import button from './messages/button'
import text from './messages/text'
import calendar from './messages/calendar'
import picker from './messages/picker'
import upload from './messages/upload'
import pagination from './messages/pagination'
import table from './messages/table'
import empty from './messages/empty'
import modal from './messages/modal'
import actionSheet from './messages/actionSheet'
import search from './messages/search'
import countdown from './messages/countdown'
import keyboard from './messages/keyboard'
import cascader from './messages/cascader'
import addressEdit from './messages/addressEdit'
import contactEdit from './messages/contactEdit'
import noticeBar from './messages/noticeBar'
import swipeAction from './messages/swipeAction'
import noNetwork from './messages/noNetwork'
import loadingPage from './messages/loadingPage'
import configPage from './messages/configPage'
import navbar from './messages/navbar'
import tabbar from './messages/tabbar'
import dropdown from './messages/dropdown'
import cityLocate from './messages/cityLocate'
import link from './messages/link'
import icon from './messages/icon'
import image from './messages/image'
import input from './messages/input'
import inputTag from './messages/inputTag'
import slideVerify from './messages/slideVerify'
import autoComplete from './messages/autoComplete'
import numberKeyboard from './messages/numberKeyboard'
import sendCode from './messages/sendCode'
import checkButton from './messages/checkButton'
import passwordStrength from './messages/passwordStrength'
import amountInput from './messages/amountInput'
import bankCard from './messages/bankCard'
import payButton from './messages/payButton'
import invoice from './messages/invoice'
import logistics from './messages/logistics'
import agreement from './messages/agreement'
import licensePlate from './messages/licensePlate'
import orderCard from './messages/orderCard'
import review from './messages/review'
import refund from './messages/refund'
import cartBar from './messages/cartBar'
import delivery from './messages/delivery'
import payMethod from './messages/payMethod'
import pickupCode from './messages/pickupCode'
import addressCard from './messages/addressCard'
import memberCard from './messages/memberCard'
import storeCard from './messages/storeCard'
import giftCard from './messages/giftCard'
import checkIn from './messages/checkIn'
import wallet from './messages/wallet'
import ticketCard from './messages/ticketCard'
import redPacket from './messages/redPacket'
import flashSale from './messages/flashSale'
import groupBuy from './messages/groupBuy'
import bookingCard from './messages/bookingCard'
import queueCard from './messages/queueCard'
import taskCard from './messages/taskCard'
import parkingCard from './messages/parkingCard'
import receiptCard from './messages/receiptCard'
import pointsCard from './messages/pointsCard'
import flightCard from './messages/flightCard'
import hotelCard from './messages/hotelCard'
import trainCard from './messages/trainCard'
import warrantyCard from './messages/warrantyCard'
import billCard from './messages/billCard'
import contractCard from './messages/contractCard'
import insuranceCard from './messages/insuranceCard'
import approvalCard from './messages/approvalCard'
import expenseCard from './messages/expenseCard'
import leaveCard from './messages/leaveCard'
import meetingCard from './messages/meetingCard'
import attendanceCard from './messages/attendanceCard'
import tripCard from './messages/tripCard'
import visitorCard from './messages/visitorCard'
import workOrderCard from './messages/workOrderCard'
import assetCard from './messages/assetCard'
import vehicleCard from './messages/vehicleCard'
import parcelCard from './messages/parcelCard'
import shiftCard from './messages/shiftCard'
import overtimeCard from './messages/overtimeCard'
import deviceCard from './messages/deviceCard'
import courseCard from './messages/courseCard'
import chargingCard from './messages/chargingCard'
import clinicCard from './messages/clinicCard'
import examCard from './messages/examCard'
import gymCard from './messages/gymCard'
import rentCard from './messages/rentCard'
import prescriptionCard from './messages/prescriptionCard'
import installment from './messages/installment'
import inviteCard from './messages/inviteCard'
import textarea from './messages/textarea'
import select from './messages/select'
import list from './messages/list'
import loadMore from './messages/loadMore'
import virtualList from './messages/virtualList'
import popconfirm from './messages/popconfirm'
import alert from './messages/alert'
import copy from './messages/copy'
import coupon from './messages/coupon'
import scratchCard from './messages/scratchCard'
import timeago from './messages/timeago'
import dateFormat from './messages/dateFormat'

const groups = [
  common,
  button,
  text,
  calendar,
  picker,
  upload,
  pagination,
  table,
  empty,
  modal,
  actionSheet,
  search,
  countdown,
  keyboard,
  cascader,
  addressEdit,
  contactEdit,
  noticeBar,
  swipeAction,
  noNetwork,
  loadingPage,
  configPage,
  navbar,
  tabbar,
  dropdown,
  cityLocate,
  link,
  icon,
  image,
  input,
  inputTag,
  slideVerify,
  autoComplete,
  numberKeyboard,
  sendCode,
  checkButton,
  passwordStrength,
  amountInput,
  bankCard,
  payButton,
  invoice,
  logistics,
  agreement,
  licensePlate,
  orderCard,
  review,
  refund,
  cartBar,
  delivery,
  payMethod,
  pickupCode,
  addressCard,
  memberCard,
  storeCard,
  giftCard,
  checkIn,
  wallet,
  ticketCard,
  redPacket,
  flashSale,
  groupBuy,
  bookingCard,
  queueCard,
  taskCard,
  parkingCard,
  receiptCard,
  pointsCard,
  flightCard,
  hotelCard,
  trainCard,
  warrantyCard,
  billCard,
  contractCard,
  insuranceCard,
  approvalCard,
  expenseCard,
  leaveCard,
  meetingCard,
  attendanceCard,
  tripCard,
  visitorCard,
  workOrderCard,
  assetCard,
  vehicleCard,
  parcelCard,
  shiftCard,
  overtimeCard,
  deviceCard,
  courseCard,
  chargingCard,
  clinicCard,
  examCard,
  gymCard,
  rentCard,
  prescriptionCard,
  installment,
  inviteCard,
  textarea,
  select,
  list,
  loadMore,
  virtualList,
  popconfirm,
  alert,
  copy,
  coupon,
  scratchCard,
  timeago,
  dateFormat
]

type Keys<T> = T extends unknown ? keyof T : never
type BuiltInKey = Keys<(typeof groups)[number]['en']>

function collect(language: 'zh-CN' | 'en'): Record<BuiltInKey, string> {
  const result = {} as Record<BuiltInKey, string>
  for (const group of groups) Object.assign(result, group[language])
  return result
}

export const zhCN = collect('zh-CN')
export const en = collect('en')
