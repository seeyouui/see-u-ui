import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-area', {
  title: '省市区选择',
  category: '业务组件',
  description: '底部弹出的省市区选择器。支持 Vant 风格 areaList 或树形 options，可选 2/3 列，确认后返回码路径与文案。',
  examples: [
    ['基本使用', '<see-area v-model:show="show" v-model="codes" :options="options" @on-confirm="onConfirm" />'],
    [
      '按地区码前缀关联省市区，确认后更新 codes',
      '<see-area v-model:show="show" v-model="codes" :area-list="areaList" :columns-num="3" @on-confirm="onConfirm" />'
    ]
  ]
})
