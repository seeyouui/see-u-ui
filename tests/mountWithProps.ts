import { mount, type ComponentMountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'

type MountProps<C> = ComponentMountingOptions<C> extends ComponentMountingOptions<C, infer P> ? P : never

/** 仅传 props 时使用，保留 VTU 对组件暴露方法和额外属性的类型推断。 */
export function mountWithProps<C extends Component, P extends MountProps<C>>(component: C, props: ComponentMountingOptions<C, P>['props']) {
  return mount<C, C, P>(component, { props })
}
