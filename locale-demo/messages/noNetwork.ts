import { defineMessages } from '@/uni_modules/see-u-ui/locale/defineMessages'

export default defineMessages({
  'noNetwork.demo.basic': ['基础用法', 'Basic Usage'],
  'noNetwork.demo.customText': ['自定义文案', 'Custom Text'],
  'noNetwork.demo.fullscreen': ['全屏模式', 'Fullscreen Mode'],
  'noNetwork.demo.retryEvent': ['重试事件', 'Retry Event'],
  'noNetwork.demo.autoListen': ['自动监听网络状态', 'Auto Listen Network'],
  'noNetwork.demo.showBasic': ['显示无网络提示', 'Show No Network'],
  'noNetwork.demo.hide': ['隐藏', 'Hide'],
  'noNetwork.demo.showCustom': ['显示自定义文案', 'Show Custom Text'],
  'noNetwork.demo.showFullscreen': ['显示全屏无网络提示', 'Show Fullscreen No Network'],
  'noNetwork.demo.showWithRetry': ['显示（带重试回调）', 'Show (with retry callback)'],
  'noNetwork.demo.customErrorText': ['哎呀，网络开小差了~', 'Oops, network is not working~'],
  'noNetwork.demo.tapToRetry': ['点击重试', 'Tap to retry'],
  'noNetwork.demo.autoCheckTip': [
    'autoCheck 默认为 true，组件会自动监听网络变化并显示/隐藏',
    'autoCheck defaults to true, the component will automatically listen for network changes and show/hide'
  ],
  'noNetwork.demo.retryCount': ['已重试 {count} 次', 'Retried {count} times']
})
