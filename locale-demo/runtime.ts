import { inject, type App, type InjectionKey } from 'vue'
import { createI18n, useI18n, type LocaleMessages } from '@/uni_modules/see-u-ui/locale'
import { useNavbarI18n } from '@/uni_modules/see-u-ui/utils/hooks/useNavbarI18n'
import navbar from './messages/navbar'

type Group = Record<string, LocaleMessages>
const register: InjectionKey<(group: Group) => void> = Symbol('demo-messages')

/** Share page titles across routes. Keep translations local to the current app, including SSR. */
export function createDemoI18n(app: App) {
  const i18n = createI18n({ messages: navbar })
  const installed = new Set<Group>()
  app.provide(register, (group) => {
    if (installed.has(group)) return
    for (const lang of Object.keys(group)) Object.assign(i18n.messages.value[lang], group[lang])
    installed.add(group)
  })
  return i18n
}

/** Pages import their own messages, keeping other routes out of the entry chunk. */
export function useDemoI18n(title: string, ...groups: Group[]) {
  const add = inject(register, null)
  if (add) for (const group of groups) add(group)
  useNavbarI18n(title)
  return useI18n()
}
