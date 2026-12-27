import type { ComponentMeta } from './ai-meta-types'

interface MetaInput extends Pick<ComponentMeta, 'title' | 'titleEn' | 'category' | 'description' | 'related'> {
  /** 导出名与标签的 PascalCase 不同时指定，例如 SeeBackTop。 */
  name?: string
  /** 复用父组件文档时填写父组件的短名称，例如 form。 */
  docs?: string
  examples: [title: string, code: string][]
}

export function toPascal(slug: string): string
export function defineMeta(tag: `see-${string}`, input: MetaInput): ComponentMeta
