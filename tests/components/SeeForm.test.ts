import { describe, it, expect, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { h, inject, nextTick, reactive, toRaw } from 'vue'
import { formKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'
import type { FormContext, FormItemInstance } from '../../uni_modules/see-u-ui/utils/shared/form-types'
import SeeForm from '../../uni_modules/see-u-ui/components/see-form/see-form.vue'
import SeeFormItem from '../../uni_modules/see-u-ui/components/see-form-item/see-form-item.vue'
import { useForm } from '../../uni_modules/see-u-ui/utils/hooks/useForm'

const nameSlot = { default: () => h(SeeFormItem, { field: 'name' }) }

function deferredRule() {
  let finish!: (message: string) => void
  const pending = new Promise<string>((resolve) => {
    finish = resolve
  })
  return { finish, rule: { asyncValidator: () => pending } }
}

describe('SeeForm', () => {
  it('renders role=form and size/label classes', () => {
    const wrapper = mount(SeeForm, {
      props: { model: {}, size: 'small', labelPosition: 'top', isInline: true }
    })
    expect(wrapper.attributes('role')).toBe('form')
    expect(wrapper.classes()).toContain('see-form--small')
    expect(wrapper.classes()).toContain('see-form--label-top')
    expect(wrapper.classes()).toContain('see-form--inline')
  })

  it('exposes validate / resetFields / clearValidate', () => {
    const wrapper = mount(SeeForm, { props: { model: { name: '' } } })
    const vm = wrapper.vm
    expect(typeof vm.validate).toBe('function')
    expect(typeof vm.resetFields).toBe('function')
    expect(typeof vm.clearValidate).toBe('function')
  })

  it('validates the changed field without traversing unrelated data on every edit', async () => {
    const read = vi.fn(() => 'other')
    const model = reactive({
      name: 'Mike',
      get unrelated() {
        return read()
      }
    })
    const wrapper = mount(SeeForm, {
      props: { model, rules: { name: { required: true, message: '必填' } } },
      slots: nameSlot
    })
    read.mockClear()
    model.name = ''
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toBe('必填')
    const failed = await wrapper.vm.validate()
    expect(failed.valid).toBe(false)
    expect(wrapper.emitted('validate')).toEqual([[failed]])
    model.name = 'Alice'
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect((await wrapper.vm.validate()).valid).toBe(true)
    expect(read).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('uses replaced model and rules, preserving the initial reset snapshot and per-field state', async () => {
    const initial = { name: 'Mike' }
    const model = reactive({ name: '' })
    const rules = reactive({ name: { required: true, message: 'new' } })
    const wrapper = mount(SeeForm, { props: { model: initial }, slots: nameSlot })
    await wrapper.setProps({ model, rules, size: 'large', isReadonly: true })
    expect((await wrapper.vm.validate()).errors[0]?.message).toBe('new')
    expect(wrapper.get('.see-form-item').classes()).toEqual(expect.arrayContaining(['see-form-item--large', 'is-readonly']))
    rules.name.message = 'changed'
    await wrapper.vm.validateField('name')
    expect(wrapper.get('[role="alert"]').text()).toBe('changed')
    wrapper.vm.setFieldsValue({ name: 'test' })
    expect(wrapper.vm.getFieldsValue()).toEqual({ name: 'test' })
    expect(initial.name).toBe('Mike')
    wrapper.vm.resetFields()
    expect(model.name).toBe('Mike')
    wrapper.unmount()
  })

  it.each(['validate', 'validateField', 'change'])('keeps pending %s errors when a parent recreates equivalent rules', async (method) => {
    const { rule, finish } = deferredRule()
    const model = reactive({ name: 'initial' })
    const wrapper = mount(SeeForm, { props: { model, rules: { name: [rule] } }, slots: nameSlot })
    const pending = method === 'validate' ? wrapper.vm.validate() : method === 'validateField' ? wrapper.vm.validateField('name') : undefined
    if (!pending) model.name = 'changed'
    await nextTick()
    await wrapper.setProps({ isDisabled: true, rules: { name: [{ ...rule }], other: { required: true } } })
    finish('still invalid')
    if (pending) expect((await pending).valid).toBe(false)
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toBe('still invalid')
    wrapper.unmount()
  })

  it.each(['model', 'inline', 'enum', 'pattern', 'trigger'])('checks the actual field when the parent replaces %s', async (kind) => {
    const { rule, finish } = deferredRule()
    const rules = (next = false) => ({
      name: [
        {
          ...rule,
          trigger: [next && kind === 'trigger' ? ('blur' as const) : ('change' as const)],
          enum: ['alice', next && kind === 'enum' ? 'jane' : 'bob'],
          pattern: next && kind === 'pattern' ? /^alice$/ : /^[a-z]+$/i
        }
      ]
    })
    const wrapper = mount(SeeForm, { props: { model: { name: 'alice' }, rules: rules() }, slots: nameSlot })
    const pending = wrapper.vm.validate()
    await wrapper.setProps(kind === 'model' ? { model: { name: 'alice', age: 27 } } : { rules: rules(true) })
    finish('unavailable')
    expect((await pending).valid).toBe(false)
    await nextTick()
    expect(wrapper.find('[role="alert"]').exists()).toBe(kind === 'model' || kind === 'inline')
    wrapper.unmount()
  })

  it.each([true, false])('compares array members after a model rerender (unchanged: %s)', async (same) => {
    const rules = { name: { trigger: 'blur' as const, min: 2, message: 'two tags' } }
    const wrapper = mount(SeeForm, { props: { model: { name: ['a'] }, rules }, slots: nameSlot })
    const pending = wrapper.vm.validate()
    await wrapper.setProps({ model: { name: [same ? 'a' : 'b'] } })
    expect((await pending).valid).toBe(false)
    await nextTick()
    expect(wrapper.find('[role="alert"]').exists()).toBe(same)
    wrapper.unmount()
  })

  it.each(['g', 'y'])('reuses a %s pattern without advancing its cursor across fields or submissions', async (flags) => {
    const pattern = new RegExp('^[a-z]+$', flags)
    const rule = { pattern }
    const wrapper = mount(SeeForm, { props: { model: { name: 'alice', city: 'rome' }, rules: { name: rule, city: rule } } })
    for (let i = 0; i < 3; i++) expect((await wrapper.vm.validate()).valid).toBe(true)
    expect(pattern.lastIndex).toBe(0)
    pattern.lastIndex = 2
    expect((await wrapper.vm.validateField('name')).valid).toBe(true)
    expect(pattern.lastIndex).toBe(2)
    wrapper.unmount()
  })

  it.each(['g', 'y'])('retains errors when a parent recreates a %s pattern during validation', async (flags) => {
    const rules = () => ({ name: [{ pattern: new RegExp('^[a-z]+$', flags) }, { len: 8, message: 'needs 8 characters' }] })
    const wrapper = mount(SeeForm, { props: { model: { name: 'alice' }, rules: rules() }, slots: nameSlot })
    const pending = wrapper.vm.validate()
    await wrapper.setProps({ rules: rules() })
    expect((await pending).valid).toBe(false)
    await nextTick()
    expect(wrapper.get('[role="alert"]').text()).toBe('needs 8 characters')
    wrapper.unmount()
  })

  it('keeps the error for an unchanged field when another field gets a different rule', async () => {
    const rule = { required: true, message: 'Name required' }
    const wrapper = mount(SeeForm, { props: { model: { name: '' }, rules: { name: rule } }, slots: nameSlot })
    const pending = wrapper.vm.validate()
    await wrapper.setProps({ rules: { name: rule, age: { min: 18 } }, isDisabled: true })
    expect((await pending).valid).toBe(false)
    await nextTick()
    expect(wrapper.get('[role="alert"]').text()).toBe('Name required')
    wrapper.unmount()
  })

  it.each(['model', 'rules'])('does not write old errors after replacing %s', async (changed) => {
    const { rule, finish } = deferredRule()
    const rules = { name: { asyncValidator: async (value: unknown) => (value === 'old' ? rule.asyncValidator() : true) } }
    const wrapper = mount(SeeForm, { props: { model: { name: 'old' }, rules }, slots: nameSlot })
    const previous = changed === 'model' ? wrapper.vm.validate() : wrapper.vm.validateField('name')
    await wrapper.setProps(changed === 'model' ? { model: { name: 'new' } } : { rules: { name: { required: true } } })
    const current = await wrapper.vm.validate()
    expect(current.valid).toBe(true)
    finish('stale')
    const obsolete = await previous
    expect(obsolete.errors[0].message).toBe('stale')
    expect(wrapper.emitted('validate')).toEqual(changed === 'model' ? [[current], [obsolete]] : [[current]])
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.get('.see-form-item').classes()).toContain('is-success')
    wrapper.unmount()
  })

  it('keeps the public field list mutable, including edits through raw references', () => {
    let form!: ReturnType<typeof useForm>
    const host = mount({
      setup() {
        form = useForm({ model: {} })
        return () => null
      }
    })
    const item = (field: string): FormItemInstance => ({
      field,
      validateStatus: '',
      validateMessage: '',
      validate: form.validate,
      resetField: form.resetFields,
      clearValidate: form.clearValidate
    })
    const { addField } = form.formContext
    addField(item('first'))
    toRaw(form.fields.value)[0].field = 'second'
    addField(item('first'))
    addField(item('second'))
    expect(form.fields.value.map((x) => x.field)).toEqual(['second', 'first'])
    form.fields.value = [item('third')]
    addField(item('second'))
    expect(form.fields.value.map((x) => x.field)).toEqual(['third', 'second'])
    host.unmount()
  })

  it('respects renamed custom fields and registers a new duplicate after the first unmounts', async () => {
    let form!: FormContext
    const probe = {
      setup() {
        form = inject(formKey)!
        return () => null
      }
    }
    const ids = reactive([1])
    const host = mount(SeeForm, {
      props: { model: { name: '', city: '' }, rules: { name: { required: true, message: 'Name' }, city: { required: true, message: 'City' } } },
      slots: { default: () => [h(probe), ...ids.map((key) => h(SeeFormItem, { key, field: key < 3 ? 'name' : 'city' }))] }
    })
    const custom: FormItemInstance = {
      field: 'old',
      validateStatus: '',
      validateMessage: '',
      validate: host.vm.validate,
      resetField: host.vm.resetFields,
      clearValidate: host.vm.clearValidate
    }
    form.addField(custom)
    custom.field = 'city'
    ids.push(2, 3)
    await nextTick()
    await host.vm.validate()
    expect(host.findAll('[role="alert"]').map((node) => node.text())).toEqual(['Name'])
    expect(custom.validateMessage).toBe('City')
    ids.splice(0, 2)
    await nextTick()
    ids.push(1)
    await nextTick()
    await host.vm.validate()
    expect(host.get('[role="alert"]').text()).toBe('Name')
    host.unmount()
  })

  it('indexes errors once and shows the first message without discarding duplicate targets', async () => {
    let calls = 0
    const fieldName = vi.fn(() => 'id')
    let form!: ReturnType<typeof useForm>
    const wrapper = mount({
      setup() {
        form = useForm({ model: { id: 'x' }, rules: { id: { asyncValidator: async () => 'error ' + ++calls } } })
        form.formContext.addField({
          get field() {
            return fieldName()
          },
          validateStatus: '',
          validateMessage: '',
          validate: form.validate,
          resetField: form.resetFields,
          clearValidate: form.clearValidate
        })
        return () => null
      }
    })
    fieldName.mockClear()
    const result = await form.validateField(['id', 'id'])
    expect(result.errors.map((error) => error.message)).toEqual(['error 1', 'error 2'])
    expect(form.fields.value[0].validateMessage).toBe('error 1')
    expect(fieldName).toHaveBeenCalledTimes(1)
    await form.validateField('other')
    expect(form.fields.value[0].validateStatus).toBe('error')
    wrapper.unmount()
  })
})

describe('SeeFormItem', () => {
  it.each(['idle', 'clear', 'reset', 'validated', 'validating'])('ignores an old change validator after replacing rules (%s)', async (state) => {
    const old = deferredRule()
    const latest = deferredRule()
    const model = reactive({ name: 'initial' })
    const wrapper = mount(SeeForm, { props: { model, rules: { name: old.rule } }, slots: nameSlot })
    const item = wrapper.get('.see-form-item')
    model.name = 'pending'
    await nextTick()
    expect(item.classes()).toContain('is-validating')
    const rule = state === 'validating' ? latest.rule : { required: true }
    await wrapper.setProps({ rules: { name: rule } })
    if (state === 'clear') wrapper.vm.clearValidate()
    if (state === 'reset') wrapper.vm.resetFields()
    if (state === 'validated') await wrapper.vm.validate()
    if (state === 'validating') model.name = 'new'
    await flushPromises()
    old.finish('stale')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    if (state === 'validating') {
      expect(item.classes()).toContain('is-validating')
      latest.finish('latest')
      await flushPromises()
      expect(wrapper.get('[role="alert"]').text()).toBe('latest')
    }
    expect(item.classes()).not.toContain('is-validating')
    expect(item.classes().includes('is-success')).toBe(state === 'validated' || state === 'reset')
    wrapper.unmount()
  })

  it('renders label and required asterisk', () => {
    const wrapper = mount(SeeForm, {
      props: { model: { name: '' }, isRequiredAsterisk: true },
      slots: {
        default: () => h(SeeFormItem, { label: '昵称', field: 'name', isRequired: true }, () => 'input')
      },
      global: { components: { SeeFormItem } }
    })
    expect(wrapper.text()).toContain('昵称')
    expect(wrapper.find('.see-form-item__required').exists()).toBe(true)
    expect(wrapper.find('.see-form-item').attributes('data-field')).toBe('name')
  })

  it('applies label position class from form', async () => {
    const wrapper = mount(SeeForm, {
      props: { model: {}, labelPosition: 'top' },
      slots: {
        default: () => h(SeeFormItem, { label: '备注', field: 'note' }, () => 'x')
      },
      global: { components: { SeeFormItem } }
    })
    await nextTick()
    expect(wrapper.find('.see-form-item').classes()).toContain('see-form-item--top')
  })
})
