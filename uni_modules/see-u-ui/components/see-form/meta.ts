import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-form', {
  title: '表单',
  category: '表单组件',
  description:
    '通过 model 绑定表单数据，rules 定义校验规则。统一管理 see-form-item 的标签位置、尺寸、禁用状态、校验和重置。多个字段可复用带 g 或 y 标志的 pattern，每次校验从字符串开头开始。',
  examples: [
    [
      '基本使用',
      '<see-form :model="formData" :rules="rules" ref="formRef">\n  <see-form-item label="用户名" field="username">\n    <see-input v-model="formData.username" placeholder="请输入用户名" />\n  </see-form-item>\n</see-form>'
    ],
    [
      '批量渲染表单项。names 中的字段名与 model 的属性名一致，每个字段名唯一，同时作为组件的 key',
      '<see-form :model="formData" :rules="rules">\n  <see-form-item v-for="name in names" :key="name" :field="name" :label="name">\n    <see-input v-model="formData[name]" />\n  </see-form-item>\n</see-form>'
    ],
    [
      '按字段校验。formRef 是组件引用，validateField 返回的结果中 valid 表示是否通过',
      '<see-form ref="formRef" :model="formData" :rules="rules">\n  <see-form-item label="邮箱" field="email">\n    <see-input v-model="formData.email" />\n  </see-form-item>\n  <see-button @click="formRef.validateField(\'email\')">校验邮箱</see-button>\n</see-form>'
    ]
  ],
  related: ['see-form-item', 'see-input']
})
