import { describe, it, expect } from 'vitest'
import { SeeYouUIResolver, resolveSeeYouUIComponent, seeNameToKebab } from '../../uni_modules/see-u-ui/resolver'

describe('SeeYouUIResolver / tree-shake DX helpers', () => {
  it('converts PascalCase See names to kebab paths', () => {
    expect(seeNameToKebab('SeeButton')).toBe('button')
    expect(seeNameToKebab('SeeTextEllipsis')).toBe('text-ellipsis')
    expect(seeNameToKebab('SeeImgCropper')).toBe('img-cropper')
    expect(seeNameToKebab('SeeFixedNav')).toBe('fixed-nav')
  })

  it('resolves standard components to see-u-ui/src paths', () => {
    expect(resolveSeeYouUIComponent('SeeButton')).toEqual({
      name: 'SeeButton',
      from: 'see-u-ui/src/components/see-button/see-button.vue'
    })
    expect(resolveSeeYouUIComponent('SeeAnchor')).toEqual({
      name: 'SeeAnchor',
      from: 'see-u-ui/src/components/see-anchor/see-anchor.vue'
    })
  })

  it('resolves path exceptions and nested subcomponents', () => {
    expect(resolveSeeYouUIComponent('SeeBackTop')?.from).toBe('see-u-ui/src/components/see-backtop/see-backtop.vue')
    expect(resolveSeeYouUIComponent('SeeLayoutItem')?.from).toBe('see-u-ui/src/components/see-layout/see-layout-item.vue')
    expect(resolveSeeYouUIComponent('SeeGoodsActionButton')?.from).toBe('see-u-ui/src/components/see-goods-action/see-goods-action-button.vue')
  })

  it('supports uni_modules package root', () => {
    expect(resolveSeeYouUIComponent('SeeTag', { uniModules: true })?.from).toBe('@/uni_modules/see-u-ui/components/see-tag/see-tag.vue')
  })

  it('ignores non-See names', () => {
    expect(resolveSeeYouUIComponent('ElButton')).toBeUndefined()
    expect(resolveSeeYouUIComponent('Button')).toBeUndefined()
  })

  it('returns unplugin-compatible resolver shape', () => {
    const resolver = SeeYouUIResolver()
    expect(resolver.type).toBe('component')
    expect(resolver.resolve('SeeSpace')).toEqual({ from: 'see-u-ui/src/components/see-space/see-space.vue' })
    expect(resolver.resolve('Button')).toBeUndefined()
    expect(SeeYouUIResolver({ uniModules: true }).resolve('SeeLayoutItem')).toEqual({
      from: '@/uni_modules/see-u-ui/components/see-layout/see-layout-item.vue'
    })
  })
})
