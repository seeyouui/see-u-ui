/** Tiny HSV/HEX helpers for SeeColorPicker */

export interface Hsv {
  h: number // 0-360
  s: number // 0-100
  v: number // 0-100
  a: number // 0-1
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function parseHex(input: string): { r: number; g: number; b: number; a: number } | null {
  if (!input) return null
  let hex = input.trim().replace(/^#/, '')
  if (hex.length === 3)
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('')
  if (hex.length === 4)
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('')
  if (hex.length === 6) hex += 'ff'
  if (hex.length !== 8 || /[^0-9a-fA-F]/.test(hex)) return null
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
    a: parseInt(hex.slice(6, 8), 16) / 255
  }
}

export function rgbToHsv(r: number, g: number, b: number, a = 1): Hsv {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  const s = max === 0 ? 0 : (d / max) * 100
  const v = max * 100
  return { h, s, v, a }
}

export function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  s /= 100
  v /= 100
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  let rp = 0
  let gp = 0
  let bp = 0
  if (h < 60) {
    rp = c
    gp = x
  } else if (h < 120) {
    rp = x
    gp = c
  } else if (h < 180) {
    gp = c
    bp = x
  } else if (h < 240) {
    gp = x
    bp = c
  } else if (h < 300) {
    rp = x
    bp = c
  } else {
    rp = c
    bp = x
  }
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255)
  }
}

export function toHex(r: number, g: number, b: number, a = 1, withAlpha = false): string {
  const h = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')
  const base = '#' + h(r) + h(g) + h(b)
  if (!withAlpha || a >= 1) return base
  return base + h(a * 255)
}

export function hexFromHsv(hsv: Hsv, withAlpha = false): string {
  const { r, g, b } = hsvToRgb(hsv.h, hsv.s, hsv.v)
  return toHex(r, g, b, hsv.a, withAlpha)
}

export function hsvFromHex(hex: string, fallback: Hsv = { h: 210, s: 70, v: 100, a: 1 }): Hsv {
  const rgb = parseHex(hex)
  if (!rgb) return { ...fallback }
  const next = rgbToHsv(rgb.r, rgb.g, rgb.b, rgb.a)
  // 灰色/黑色没有色相信息，纯黑也没有饱和度信息：沿用 fallback 中的值，
  // 避免拖到黑/白/灰或外部回写灰色时色相条、饱和度游标跳回 0
  if (next.s === 0) next.h = fallback.h
  if (next.v === 0) {
    next.h = fallback.h
    next.s = fallback.s
  }
  return next
}
