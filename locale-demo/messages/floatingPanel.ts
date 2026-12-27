import { defineMessages } from '@/uni_modules/see-u-ui/locale/defineMessages'

export default defineMessages({
  'floatingPanel.demo.basic': ['基础用法', 'Basic Usage'],
  'floatingPanel.demo.anchors': ['自定义锚点', 'Custom Anchors'],
  'floatingPanel.demo.headOnly': ['仅头部可拖', 'Header Drag Only'],
  'floatingPanel.demo.height': ['当前高度', 'Current Height'],
  'floatingPanel.demo.content': [
    '拖动头部或内容区改变面板高度，松手后吸附到最近锚点。适合地图详情、商品导购等场景。',
    'Drag the header or content to resize. It snaps to the nearest anchor on release. Great for map details and product guides.'
  ],
  'floatingPanel.demo.listItem': ['列表项', 'Item'],
  'floatingPanel.demo.toggleDrag': ['切换内容区拖拽', 'Toggle content drag'],
  'floatingPanel.demo.snapLow': ['吸附低位', 'Snap low'],
  'floatingPanel.demo.snapMid': ['吸附中位', 'Snap mid'],
  'floatingPanel.demo.snapHigh': ['吸附高位', 'Snap high'],
  'floatingPanel.demo.dragMode': ['内容拖拽', 'Content drag']
})
