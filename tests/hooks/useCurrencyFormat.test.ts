import { describe, expect, it } from 'vitest'
import { reactive, ref } from 'vue'
import { formatCurrency, useCurrencyFormat } from '@/uni_modules/see-u-ui/utils/hooks/useCurrencyFormat'

describe('formatCurrency', () => {
  it('不同金额和前缀复用相同精度与分组的格式化器', () => {
    const original = Intl.NumberFormat
    let constructed = 0
    Intl.NumberFormat = new Proxy(original, {
      construct(target, args) {
        constructed++
        return Reflect.construct(target, args)
      }
    })
    try {
      expect(formatCurrency(1234.567, { symbol: '¥' })).toBe('¥1,234.56')
      expect(formatCurrency('1234.569', { useGrouping: false })).toBe('1234.56')
      expect(formatCurrency(-1234.99, { decimals: 0 })).toBe('-1,234')
      expect(formatCurrency(9999, { decimals: 2, symbol: '$' })).toBe('$9,999.00')
      expect(constructed).toBeLessThanOrEqual(3)
    } finally {
      Intl.NumberFormat = original
    }
  })

  it('保留非法输入、无穷值、负小数及精度错误的行为', () => {
    expect(formatCurrency('x', { placeholder: '?', decimals: -1 })).toBe('')
    expect(formatCurrency(Infinity, { symbol: '€' })).toBe('€∞')
    expect(formatCurrency('-Infinity')).toBe('-∞')
    expect(formatCurrency(-0.001)).toBe('-0.00')
    expect(formatCurrency(-0)).toBe('0.00')
    expect(() => formatCurrency(1, { decimals: -1 })).toThrow(RangeError)
  })

  it('金额和参数变化仍触发计算，占位符仅作用于 hook', () => {
    const amount = ref<number | string | null>(null)
    const options = reactive({ decimals: 3, useGrouping: true, placeholder: '—' })
    const result = useCurrencyFormat(amount, options)
    expect(result.value).toBe('—')
    amount.value = '1234.5678'
    expect(result.value).toBe('1,234.567')
    options.useGrouping = false
    options.decimals = 1
    expect(result.value).toBe('1234.5')
    amount.value = 'invalid'
    expect(result.value).toBe('—')
  })
})
