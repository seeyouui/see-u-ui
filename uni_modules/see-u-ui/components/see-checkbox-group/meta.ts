import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-checkbox-group', {
  docs: 'checkbox',
  title: '复选框',
  category: '表单组件',
  description: '复选框组容器,统一管理内部 see-checkbox 的多选状态,v-model 绑定数组,支持最多/最少可选数量、整组禁用与行内排列',
  examples: [
    [
      '基本使用',
      '<see-checkbox-group v-model="list" @on-change="handleChange">\n  <see-checkbox label="a">选项A</see-checkbox>\n  <see-checkbox label="b">选项B</see-checkbox>\n</see-checkbox-group>'
    ],
    [
      '限制最多可选',
      '<see-checkbox-group v-model="list" :max="2">\n  <see-checkbox label="a">A</see-checkbox>\n  <see-checkbox label="b">B</see-checkbox>\n  <see-checkbox label="c">C</see-checkbox>\n</see-checkbox-group>'
    ],
    [
      '按注册顺序全选并遵守 max。通过组件引用调用 checkAll 与 uncheckAll',
      '<see-checkbox-group ref="groupRef" v-model="ids" :max="5">\n  <see-checkbox v-for="item in options" :key="item.id" :label="item.id">{{ item.name }}</see-checkbox>\n</see-checkbox-group>\n<see-button @click="groupRef.checkAll()">全选</see-button>\n<see-button @click="groupRef.uncheckAll()">取消全选</see-button>'
    ]
  ],
  related: ['see-checkbox']
})
