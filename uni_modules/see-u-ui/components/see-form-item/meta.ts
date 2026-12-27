import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-form-item', {
  docs: 'form',
  title: '表单',
  category: '表单组件',
  description: '表单项,配合 see-form 使用,通过 field 关联字段,提供标签、必填星号、校验错误提示,支持覆盖标签宽度/位置与自定义规则',
  examples: [
    [
      '基本使用',
      '<see-form-item label="用户名" field="username">\n  <see-input v-model="formData.username" placeholder="请输入用户名" />\n</see-form-item>'
    ],
    [
      '自定义校验规则',
      '<see-form-item label="手机号" field="phone" :rules="phoneRules" is-required>\n  <see-input v-model="formData.phone" />\n</see-form-item>'
    ],
    [
      '根据字段变化校验。field 与表单 model 的顶层键相同',
      '<see-form-item field="email" :rules="[{ required: true, message: \'请输入邮箱\', trigger: \'change\' }]">\n  <see-input v-model="formData.email" />\n</see-form-item>'
    ]
  ],
  related: ['see-form']
})
