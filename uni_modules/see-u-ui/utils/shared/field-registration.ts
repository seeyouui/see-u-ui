import type { Ref } from 'vue'
import type { FormContext, FormItemInstance } from './form-types'

type Register = FormContext['addField']
const indexed = new WeakMap<Register, Register>()

/** 只索引 SeeForm 的私有列表，useForm 公开的可变 fields 始终按原数组查找。 */
export function indexComponentFields(add: Register, fields: Ref<FormItemInstance[]>) {
  const names = new Set<string>()
  indexed.set(add, (item) => {
    const name = item.field
    // JS 调用方可能传入 ref，响应式数组读取时会自动解包，沿用原有比较方式。
    if (typeof name !== 'string') return add(item)
    if (!name || names.has(name)) return
    names.add(name)
    fields.value.push(item)
  })
}

/** 外部字段名可以变化。第一次直接注册或移除后恢复按当前字段名查找。 */
export function discardFieldIndex(add: Register) {
  indexed.delete(add)
}

/** useField 的字段名在创建时确定，自定义上下文仍接收原来的 this 和单个参数。 */
export function registerBoundField(form: FormContext, item: FormItemInstance) {
  const add = form.addField
  Reflect.apply(indexed.get(add) ?? add, form, [item])
}
