/**
 * SeeYouUI English locale aggregator
 * Each component's translations live in their own file; this aggregates them
 */
import common from './common'
import button from './button'
import text from './text'
import calendar from './calendar'
import picker from './picker'
import upload from './upload'
import imgCropper from './imgCropper'
import result from './result'
import timeline from './timeline'
import timeSelect from './timeSelect'
import qrcode from './qrcode'
import safeArea from './safeArea'
import colorPicker from './colorPicker'
import pagination from './pagination'
import table from './table'
import empty from './empty'
import modal from './modal'
import actionSheet from './actionSheet'
import search from './search'
import countdown from './countdown'
import keyboard from './keyboard'
import cascader from './cascader'
import addressEdit from './addressEdit'
import contactEdit from './contactEdit'
import noticeBar from './noticeBar'
import swipeAction from './swipeAction'
import noNetwork from './noNetwork'
import loadingPage from './loadingPage'
import home from './home'
import configPage from './configPage'
import navbar from './navbar'
import tabbar from './tabbar'
import seeNavbar from './seeNavbar'
import navbarMini from './navbarMini'
import seeTabbar from './seeTabbar'
import backTop from './backTop'
import tabs from './tabs'
import subsection from './subsection'
import dropdown from './dropdown'
import steps from './steps'
import indexList from './indexList'
import tree from './tree'
import cityLocate from './cityLocate'
import color from './color'
import link from './link'
import icon from './icon'
import image from './image'
import indicator from './indicator'
import barcode from './barcode'
import badge from './badge'
import tag from './tag'
import form from './form'
import footer from './footer'
import input from './input'
import textarea from './textarea'
import checkbox from './checkbox'
import radio from './radio'
import switchModule from './switch'
import rate from './rate'
import slider from './slider'
import numberBox from './numberBox'
import select from './select'
import code from './code'
import passwordInput from './passwordInput'
import layout from './layout'
import cell from './cell'
import cellGroup from './cellGroup'
import checkList from './checkList'
import loadingIcon from './loadingIcon'
import scrollList from './scrollList'
import line from './line'
import card from './card'
import overlay from './overlay'
import grid from './grid'
import swiper from './swiper'
import skeleton from './skeleton'
import sticky from './sticky'
import waterfall from './waterfall'
import box from './box'
import space from './space'
import textEllipsis from './textEllipsis'
import avatar from './avatar'
import album from './album'
import divider from './divider'
import drawer from './drawer'
import descriptions from './descriptions'
import sortButton from './sortButton'
import curtain from './curtain'
import avatarGroup from './avatarGroup'
import lineProgress from './lineProgress'
import circleProgress from './circleProgress'
import fab from './fab'
import fixedNav from './fixedNav'
import drag from './drag'
import sidebar from './sidebar'
import breadcrumb from './breadcrumb'
import anchor from './anchor'
import shareSheet from './shareSheet'
import imagePreview from './imagePreview'
import treeSelect from './treeSelect'
import productCard from './productCard'
import sku from './sku'
import signature from './signature'
import pullRefresh from './pullRefresh'
import floatingPanel from './floatingPanel'
import floatingBubble from './floatingBubble'
import highlight from './highlight'
import transition from './transition'
import tour from './tour'
import submitBar from './submitBar'
import goodsAction from './goodsAction'
import addressList from './addressList'
import contactCard from './contactCard'
import contactList from './contactList'
import couponList from './couponList'
import couponCell from './couponCell'
import area from './area'
import rollingText from './rollingText'
import barrage from './barrage'
import marquee from './marquee'
import price from './price'
import lazyload from './lazyload'
import filter from './filter'
import countTo from './countTo'
import statistic from './statistic'
import list from './list'
import loadMore from './loadMore'
import virtualList from './virtualList'
import popup from './popup'
import toast from './toast'
import notify from './notify'
import tooltip from './tooltip'
import popover from './popover'
import popconfirm from './popconfirm'
import alert from './alert'
import affix from './affix'
import collapse from './collapse'
import copy from './copy'
import parse from './parse'
import markdown from './markdown'
import watermark from './watermark'
import coupon from './coupon'
import scratchCard from './scratchCard'
import timeago from './timeago'
import dateFormat from './dateFormat'

const en = {
  ...common.en,
  ...button.en,
  ...text.en,
  ...calendar.en,
  ...picker.en,
  ...upload.en,
  ...pagination.en,
  ...table.en,
  ...empty.en,
  ...modal.en,
  ...actionSheet.en,
  ...search.en,
  ...countdown.en,
  ...keyboard.en,
  ...cascader.en,
  ...addressEdit.en,
  ...contactEdit.en,
  ...noticeBar.en,
  ...swipeAction.en,
  ...noNetwork.en,
  ...loadingPage.en,
  ...home.en,
  ...configPage.en,
  ...navbar.en,
  ...tabbar.en,
  ...seeNavbar.en,
  ...navbarMini.en,
  ...seeTabbar.en,
  ...backTop.en,
  ...tabs.en,
  ...subsection.en,
  ...dropdown.en,
  ...steps.en,
  ...indexList.en,
  ...tree.en,
  ...cityLocate.en,
  ...color.en,
  ...link.en,
  ...icon.en,
  ...image.en,
  ...indicator.en,
  ...barcode.en,
  ...badge.en,
  ...tag.en,
  ...form.en,
  ...footer.en,
  ...input.en,
  ...textarea.en,
  ...checkbox.en,
  ...radio.en,
  ...switchModule.en,
  ...rate.en,
  ...slider.en,
  ...numberBox.en,
  ...select.en,
  ...code.en,
  ...passwordInput.en,
  ...layout.en,
  ...cell.en,
  ...cellGroup.en,
  ...checkList.en,
  ...loadingIcon.en,
  ...scrollList.en,
  ...line.en,
  ...card.en,
  ...overlay.en,
  ...grid.en,
  ...swiper.en,
  ...skeleton.en,
  ...sticky.en,
  ...waterfall.en,
  ...box.en,
  ...space.en,
  ...textEllipsis.en,
  ...avatar.en,
  ...album.en,
  ...divider.en,
  ...drawer.en,
  ...descriptions.en,
  ...sortButton.en,
  ...curtain.en,
  ...imgCropper.en,
  ...result.en,
  ...timeline.en,
  ...timeSelect.en,
  ...qrcode.en,
  ...safeArea.en,
  ...colorPicker.en,
  ...avatarGroup.en,
  ...lineProgress.en,
  ...circleProgress.en,
  ...fab.en,
  ...fixedNav.en,
  ...drag.en,
  ...sidebar.en,
  ...breadcrumb.en,
  ...anchor.en,
  ...shareSheet.en,
  ...imagePreview.en,
  ...treeSelect.en,
  ...productCard.en,
  ...sku.en,
  ...signature.en,
  ...pullRefresh.en,
  ...floatingPanel.en,
  ...floatingBubble.en,
  ...highlight.en,
  ...transition.en,
  ...tour.en,
  ...submitBar.en,
  ...goodsAction.en,
  ...addressList.en,
  ...contactCard.en,
  ...contactList.en,
  ...couponList.en,
  ...couponCell.en,
  ...area.en,
  ...rollingText.en,
  ...barrage.en,
  ...marquee.en,
  ...price.en,
  ...lazyload.en,
  ...filter.en,
  ...countTo.en,
  ...statistic.en,
  ...list.en,
  ...loadMore.en,
  ...virtualList.en,
  ...popup.en,
  ...toast.en,
  ...notify.en,
  ...tooltip.en,
  ...popover.en,
  ...popconfirm.en,
  ...alert.en,
  ...affix.en,
  ...collapse.en,
  ...copy.en,
  ...parse.en,
  ...markdown.en,
  ...watermark.en,
  ...coupon.en,
  ...scratchCard.en,
  ...timeago.en,
  ...dateFormat.en
}

export default en
