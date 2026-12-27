import { defineMessages } from '@/uni_modules/see-u-ui/locale/defineMessages'

export default defineMessages({
  // Demo 页面标题
  'scratchCard.demo.basic': ['基础用法', 'Basic Usage'],
  'scratchCard.demo.basicTip': [
    '银色涂层 + 纹理颗粒，刮开超过 {threshold}% 自动揭晓',
    'Silver coating with texture, auto-reveal after {threshold}% scratched'
  ],
  'scratchCard.demo.colorful': ['多彩涂层', 'Colorful Coating'],
  'scratchCard.demo.colorfulTip': ['自定义覆盖颜色和文字，适配不同活动主题', 'Custom cover colors and text for different themes'],
  'scratchCard.demo.golden': ['金色涂层 · 低阈值', 'Golden Coating · Low Threshold'],
  'scratchCard.demo.goldenTip': [
    '仅需刮开 {threshold}% 即自动揭晓，适合高转化场景',
    'Auto-reveal at just {threshold}% scratched, ideal for high conversion'
  ],
  'scratchCard.demo.disabled': ['禁用状态', 'Disabled State'],
  'scratchCard.demo.disabledTip': ['活动已结束或不可用时禁用刮刮卡', 'Disable scratch card when activity ends'],

  // Demo 覆盖层文字
  'scratchCard.demo.scratch': ['刮一刮', 'Scratch Here'],
  'scratchCard.demo.openRedEnvelope': ['开红包', 'Open Red Envelope'],
  'scratchCard.demo.openGift': ['拆礼盒', 'Open Gift Box'],
  'scratchCard.demo.winBig': ['刮开赢大奖', 'Scratch to Win'],
  'scratchCard.demo.expired': ['已过期', 'Expired'],

  // Demo 奖品内容
  'scratchCard.demo.congrats': ['恭喜获得', 'Congratulations!'],
  'scratchCard.demo.redPacket10': ['10 元红包', '$10 Red Packet'],
  'scratchCard.demo.points50': ['50 积分', '50 Points'],
  'scratchCard.demo.credited': ['已到账', 'Credited'],
  'scratchCard.demo.coupon': ['优惠券', 'Coupon'],
  'scratchCard.demo.discount20': ['满100减20', '$20 off $100'],
  'scratchCard.demo.freeOrder': ['免单券 x1', 'Free Order x1'],
  'scratchCard.demo.activityEnded': ['该活动已结束', 'This activity has ended'],

  // Demo 进度条
  'scratchCard.demo.lastProgress': ['最后一次刮开进度：{percent}%', 'Last scratch progress: {percent}%'],

  // Demo toast 消息
  'scratchCard.demo.won': ['恭喜中奖！🎉', 'Congratulations! 🎉']
})
