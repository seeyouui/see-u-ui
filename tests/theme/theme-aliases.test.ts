import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const theme = readFileSync(resolve(__dirname, '../../uni_modules/see-u-ui/theme.scss'), 'utf8')

const REQUIRED_ALIASES = [
  '--see-text-color',
  '--see-text-color-disabled',
  '--see-text-color-placeholder',
  '--see-bg-color-secondary',
  '--see-bg-secondary',
  '--see-bg-disabled',
  '--see-disabled-color',
  '--see-fill-color-light',
  '--see-fill-color-lighter',
  '--see-search-bg',
  '--see-skeleton-bg',
  '--see-skeleton-highlight',
  '--see-skeleton-global-bg',
  '--see-skeleton-global-highlight',
  '--see-mask-color',
  '--see-sub-color'
]

describe('theme semantic aliases', () => {
  it('defines aliases in light-theme-vars', () => {
    for (const name of REQUIRED_ALIASES) {
      expect(theme.includes(name + ':'), name).toBe(true)
    }
  })

  it('keeps dark-theme-vars mixin', () => {
    expect(theme.includes('@mixin dark-theme-vars')).toBe(true)
    expect(theme.includes('@mixin light-theme-vars')).toBe(true)
  })
})
