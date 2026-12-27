/** 金额、计数、显示精度分别保留原有的缺省值和截断规则。 */
export function toAmount(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? Math.max(0, n) : 0
}

export const toCount = (value: unknown) => Math.floor(toAmount(value))

export function cardDecimals(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(4, Math.max(0, Math.floor(n))) : 2
}

/** 可选数值还可以是「免费」「未知」等展示文本。空值不应当被当作数字零。 */
export function parseNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string' || !value.trim()) return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export function formatCardValue(value: unknown, format: (n: number) => string): string {
  const n = parseNumber(value)
  if (n !== null) return n < 0 ? '' : format(n)
  return typeof value === 'string' ? value.trim() : ''
}

export function hasLevel(value: unknown): boolean {
  return value != null && String(value).trim() !== '' && !(typeof value === 'number' && !Number.isFinite(value))
}

export function clampPercent(value: unknown): number | null {
  const n = parseNumber(value)
  return n === null ? null : Math.round(Math.min(100, Math.max(0, n)))
}
