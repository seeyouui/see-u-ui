/** Demo-only locale keys for parse.ts (not in production aggregators). */
const zhCN = {
  // Demo 页面标题
  'parse.demo.basic': '基本使用',
  'parse.demo.imageLink': '含图片与链接',
  'parse.demo.tagStyle': 'tagStyle 自定义标签样式',
  'parse.demo.xss': 'XSS 安全过滤（脚本与事件属性会被丢弃）',
  'parse.demo.empty': '空内容占位',
  'parse.demo.dynamic': '动态更新内容',
  'parse.demo.table': '表格与代码块',
  'parse.demo.selectable': '可选中文本（rich-text 平台生效）',

  // Demo 按钮文字
  'parse.demo.switchContent': '切换内容',
  'parse.demo.appendParagraph': '追加段落',
  'parse.demo.showText': '查看纯文本',

  // Demo 占位文本
  'parse.demo.emptyText': '暂无内容，请稍后再试~',

  // Demo 提示信息
  'parse.demo.plainText': '纯文本',

  // Demo toast 消息
  'parse.demo.linkClicked': '点击链接: ',
  'parse.demo.imageClicked': '点击图片'
}

const en = {
  // Demo page titles
  'parse.demo.basic': 'Basic Usage',
  'parse.demo.imageLink': 'With Images & Links',
  'parse.demo.tagStyle': 'Custom Tag Styles',
  'parse.demo.xss': 'XSS Security Filtering (scripts & event attrs stripped)',
  'parse.demo.empty': 'Empty Content Placeholder',
  'parse.demo.dynamic': 'Dynamic Content Update',
  'parse.demo.table': 'Tables & Code Blocks',
  'parse.demo.selectable': 'Selectable Text (rich-text platform)',

  // Demo button labels
  'parse.demo.switchContent': 'Switch Content',
  'parse.demo.appendParagraph': 'Append Paragraph',
  'parse.demo.showText': 'View Plain Text',

  // Demo placeholder text
  'parse.demo.emptyText': 'No content yet, please try again later~',

  // Demo info
  'parse.demo.plainText': 'Plain Text',

  // Demo toast messages
  'parse.demo.linkClicked': 'Link clicked: ',
  'parse.demo.imageClicked': 'Image clicked'
}

export default { 'zh-CN': zhCN, en }
