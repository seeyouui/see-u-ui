import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-tour', {
  title: '漫游式引导',
  category: '导航组件',
  description: '分步高亮引导，帮助用户了解页面功能。支持步骤列表、遮罩镂空、提示面板、滚动入视、缺失元素策略与自定义高亮插槽。',
  examples: [
    ['基本使用', '<see-tour v-model="show" :steps="[{ element: \'#step1\', content: \'第一步说明\' }]" />'],
    ['点击遮罩下一步', '<see-tour v-model="show" :steps="steps" :is-click-mask-next="true" />'],
    ['目标缺失时跳过', '<see-tour v-model="show" :steps="steps" missing-strategy="skip" />'],
    ['自定义高亮', '<see-tour v-model="show" :steps="steps"><template #highlight="{ rect }"><view v-if="rect" class="my-hl" /></template></see-tour>']
  ]
})
