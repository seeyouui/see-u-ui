/** Keep each translation key in one place while retaining the per-language module exports. */
export function defineMessages<Key extends string>(pairs: Record<Key, [zh: string, en: string]>) {
  const zhCN = {} as Record<Key, string>
  const en = {} as Record<Key, string>
  for (const key of Object.keys(pairs) as Key[]) {
    zhCN[key] = pairs[key][0]
    en[key] = pairs[key][1]
  }
  return { 'zh-CN': zhCN, en }
}
