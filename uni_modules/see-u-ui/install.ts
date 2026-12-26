import type { App, Component } from 'vue'
import type { I18nInstance } from './locale/type'
import * as components from './component-exports'

export interface SeeYouUIOptions {
  i18n?: I18nInstance
}

const install = (app: App, options?: SeeYouUIOptions) => {
  Object.values<Component>(components).forEach((component) => {
    const name = (component as { name?: string }).name
    if (name) {
      app.component(name, component)
    } else {
      console.warn('SeeYouUI: 组件缺少 name 属性，无法自动注册', component)
    }
  })

  // 安装 i18n 实例（如果用户传入了自定义 i18n）
  if (options?.i18n) {
    options.i18n.install(app)
  }
}

export { install }
export default { install }
