/**
 * unplugin-vue-components resolver for SeeYouUI
 *
 * Example (vite.config.ts):
 *   import Components from 'unplugin-vue-components/vite'
 *   import { SeeYouUIResolver } from 'see-u-ui/resolver'
 *   plugins: [Components({ resolvers: [SeeYouUIResolver()] })]
 *
 * For uni-app mini programs, prefer pages.json easycom (see docs). This resolver
 * is mainly for Vite H5 / SPA tooling that uses unplugin-vue-components.
 */

export interface SeeYouUIResolverOptions {
  /**
   * npm package root used in import paths.
   * - npm install: 'see-u-ui/src' (default)
   * - uni_modules copy: '@/uni_modules/see-u-ui'
   */
  packageName?: string
  /**
   * When true, treat packageName as a uni_modules root (no /src suffix expected).
   * Ignored when packageName is set explicitly.
   */
  uniModules?: boolean
}

/** Components whose SFC does not live at see-{kebab}/see-{kebab}.vue */
const NESTED_COMPONENT_FILES: Record<string, string> = {
  SeeLayoutItem: 'see-layout/see-layout-item.vue',
  SeeGridItem: 'see-grid/see-grid-item.vue',
  SeeCollapseItem: 'see-collapse/see-collapse-item.vue',
  SeeGoodsActionIcon: 'see-goods-action/see-goods-action-icon.vue',
  SeeGoodsActionButton: 'see-goods-action/see-goods-action-button.vue'
}

/** PascalCase SeeFooBar -> see-foo-bar */
export function seeNameToKebab(name: string): string {
  return name
    .replace(/^See/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

export function resolveSeeYouUIComponent(name: string, options: SeeYouUIResolverOptions = {}): { name: string; from: string } | undefined {
  if (!/^See[A-Z]/.test(name)) return undefined

  const uniModules = options.uniModules === true
  const packageName = options.packageName ?? (uniModules ? '@/uni_modules/see-u-ui' : 'see-u-ui/src')

  const nested = NESTED_COMPONENT_FILES[name]
  const kebab = seeNameToKebab(name)
  const from = nested ? packageName + '/components/' + nested : packageName + '/components/see-' + kebab + '/see-' + kebab + '.vue'

  return { name, from }
}

/**
 * unplugin-vue-components compatible resolver factory.
 * Returns a ComponentResolver-like object ({ type, resolve }).
 */
export function SeeYouUIResolver(options: SeeYouUIResolverOptions = {}) {
  return {
    type: 'component' as const,
    resolve: (name: string) => resolveSeeYouUIComponent(name, options)
  }
}

export default SeeYouUIResolver
