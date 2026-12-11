import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeTextEllipsis',
  tag: 'see-text-ellipsis',
  title: '文本省略',
  titleEn: 'TextEllipsis',
  category: '基础组件',
  description: '对长文本按行数省略，支持展开/收起与首/中/尾省略位置，适合列表摘要、详情导读等场景。',
  docUrl: '/components/text-ellipsis/',
  examples: [
    {
      title: '基本使用',
      code: '<see-text-ellipsis content="这是一段很长的文本，超出一行后会省略并显示展开按钮。" />'
    },
    {
      title: '多行省略',
      code: '<see-text-ellipsis :rows="3" content="多行文本示例……" expand-text="展开全部" collapse-text="收起" />'
    },
    {
      title: '尾部以外位置（单行）',
      code: '<see-text-ellipsis position="middle" content="前缀很长……后缀也很长" />'
    }
  ]
}

export default meta
