import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'

type NumberInput = MaybeRefOrGetter<number | string | null | undefined>

export interface CurrencyOptions {
  decimals?: number // 保留几位小数，默认 2
  symbol?: string // 货币符号
  placeholder?: string // 占位符
  useGrouping?: boolean // 是否千分位
}

// 仅复用标准精度与分组对应的格式化器，不缓存用户的金额或符号。
const formatters = new Map<string, Intl.NumberFormat>()

/**
 * 纯函数：格式化金额
 */
export function formatCurrency(value: number | string, options: CurrencyOptions = {}): string {
  const { decimals = 2, symbol = '', useGrouping = true } = options

  const rawNum = Number(value)

  if (Number.isNaN(rawNum)) return ''

  // 保留按字符串截断、再由 Intl 补零的规则，兼容没有 roundingMode 的平台。
  const str = rawNum.toString()
  const point = str.indexOf('.')
  const truncatedNum = Number(point < 0 ? str : str.substring(0, point + 1 + decimals))

  const key = Number.isInteger(decimals) && decimals >= 0 && decimals <= 20 && typeof useGrouping === 'boolean' ? `${decimals}/${useGrouping}` : ''
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      style: 'decimal',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping
    })
    if (key) formatters.set(key, formatter)
  }

  const formatted = formatter.format(truncatedNum)

  return symbol ? `${symbol}${formatted}` : formatted
}

/**
 * Vue Hook 封装
 */
export function useCurrencyFormat(amount: NumberInput, options: CurrencyOptions = {}): ComputedRef<string> {
  const { placeholder = '-' } = options

  return computed(() => {
    const val = toValue(amount)

    if (val === null || val === undefined || val === '') {
      return placeholder
    }

    const res = formatCurrency(val as string | number, options)
    return res === '' ? placeholder : res
  })
}
