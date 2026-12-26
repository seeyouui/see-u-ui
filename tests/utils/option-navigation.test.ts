import { describe, expect, it } from 'vitest'
import { navigationIndex, focusIndexed } from '../../uni_modules/see-u-ui/utils/shared/option-navigation'

describe('option navigation', () => {
  it('matches the original filtered order for every disabled mask and wrap direction', () => {
    for (let mask = 0; mask < 64; mask++) {
      const items = Array.from({ length: 6 }, (_, i) => ({ isDisabled: Boolean(mask & (1 << i)) }))
      const enabled = items.map((_, i) => i).filter((i) => !items[i].isDisabled)
      for (let from = -1; from <= items.length; from++) {
        const current = Math.max(enabled.indexOf(from), 0)
        const next = enabled[(current + 1) % enabled.length]
        const previous = enabled[(current + enabled.length - 1) % enabled.length]
        const expected = { Home: enabled[0], End: enabled.at(-1), ArrowDown: next, ArrowRight: next, ArrowUp: previous, ArrowLeft: previous }
        for (const [key, target] of Object.entries(expected)) {
          expect(navigationIndex(key, items, from, (item) => item.isDisabled)).toBe(target)
        }
      }
    }
  })

  it('skips holes, respects vertical panels and ignores unrelated keys without scanning', () => {
    const items = new Array(10_000)
    items[0] = items[4] = items[9999] = true
    let reads = 0
    const disabled = () => {
      reads++
      return false
    }
    expect(navigationIndex('Tab', items, 0, disabled)).toBeUndefined()
    expect(navigationIndex('ArrowLeft', items, 0, disabled, 'vertical')).toBeUndefined()
    expect(navigationIndex('ArrowRight', items, 0, disabled, 'vertical')).toBeUndefined()
    expect(reads).toBe(0)
    expect(navigationIndex('ArrowDown', items, 0, disabled, 'vertical')).toBe(4)
    expect(navigationIndex('ArrowUp', items, 0, disabled)).toBe(9999)
    expect(reads).toBeLessThanOrEqual(4)
    expect(navigationIndex('End', [], 0, disabled)).toBeUndefined()
  })

  it('focuses an indexed descendant inside the given root and column only', () => {
    const root = document.createElement('div')
    root.innerHTML = '<button class="row" data-col="1" data-index="2"></button><button class="row" data-col="0" data-index="2"></button>'
    document.body.appendChild(root)
    try {
      focusIndexed({ $el: root }, 'row', 2, 0)
      expect(document.activeElement).toBe(root.lastElementChild)
      focusIndexed(root, 'row', 2)
      focusIndexed(null, 'row', 1)
      focusIndexed(root, 'row', 3)
      expect(document.activeElement).toBe(root.firstElementChild)
    } finally {
      root.remove()
    }
  })
})
