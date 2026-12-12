/**
 * Dependency-free Code128 (subset B) barcode encoder + SVG renderer.
 */

/** Code 0–105 patterns (6 widths). Stop (106) handled separately. */
const PATTERNS: number[][] = [
  [2, 1, 2, 2, 2, 2],
  [2, 2, 2, 1, 2, 2],
  [2, 2, 2, 2, 2, 1],
  [1, 2, 1, 2, 2, 3],
  [1, 2, 1, 3, 2, 2],
  [1, 3, 1, 2, 2, 2],
  [1, 2, 2, 2, 1, 3],
  [1, 2, 2, 3, 1, 2],
  [1, 3, 2, 2, 1, 2],
  [2, 2, 1, 2, 1, 3],
  [2, 2, 1, 3, 1, 2],
  [2, 3, 1, 2, 1, 2],
  [1, 1, 2, 2, 3, 2],
  [1, 2, 2, 1, 3, 2],
  [1, 2, 2, 2, 3, 1],
  [1, 1, 3, 2, 2, 2],
  [1, 2, 3, 1, 2, 2],
  [1, 2, 3, 2, 2, 1],
  [2, 2, 3, 2, 1, 1],
  [2, 2, 1, 1, 3, 2],
  [2, 2, 1, 2, 3, 1],
  [2, 1, 3, 2, 1, 2],
  [2, 2, 3, 1, 1, 2],
  [3, 1, 2, 1, 3, 1],
  [3, 1, 1, 2, 2, 2],
  [3, 2, 1, 1, 2, 2],
  [3, 2, 1, 2, 2, 1],
  [3, 1, 2, 2, 1, 2],
  [3, 2, 2, 1, 1, 2],
  [3, 2, 2, 2, 1, 1],
  [2, 1, 2, 1, 2, 3],
  [2, 1, 2, 3, 2, 1],
  [2, 3, 2, 1, 2, 1],
  [1, 1, 1, 3, 2, 3],
  [1, 3, 1, 1, 2, 3],
  [1, 3, 1, 3, 2, 1],
  [1, 1, 2, 3, 1, 3],
  [1, 3, 2, 1, 1, 3],
  [1, 3, 2, 3, 1, 1],
  [2, 1, 1, 3, 1, 3],
  [2, 3, 1, 1, 1, 3],
  [2, 3, 1, 3, 1, 1],
  [1, 1, 2, 1, 3, 3],
  [1, 1, 2, 3, 3, 1],
  [1, 3, 2, 1, 3, 1],
  [1, 1, 3, 1, 2, 3],
  [1, 1, 3, 3, 2, 1],
  [1, 3, 3, 1, 2, 1],
  [3, 1, 3, 1, 2, 1],
  [2, 1, 1, 3, 3, 1],
  [2, 3, 1, 1, 3, 1],
  [2, 1, 3, 1, 1, 3],
  [2, 1, 3, 3, 1, 1],
  [2, 1, 3, 1, 3, 1],
  [3, 1, 1, 1, 2, 3],
  [3, 1, 1, 3, 2, 1],
  [3, 3, 1, 1, 2, 1],
  [3, 1, 2, 1, 1, 3],
  [3, 1, 2, 3, 1, 1],
  [3, 3, 2, 1, 1, 1],
  [3, 1, 4, 1, 1, 1],
  [2, 2, 1, 4, 1, 1],
  [4, 3, 1, 1, 1, 1],
  [1, 1, 1, 2, 2, 4],
  [1, 1, 1, 4, 2, 2],
  [1, 2, 1, 1, 2, 4],
  [1, 2, 1, 4, 2, 1],
  [1, 4, 1, 1, 2, 2],
  [1, 4, 1, 2, 2, 1],
  [1, 1, 2, 2, 1, 4],
  [1, 1, 2, 4, 1, 2],
  [1, 2, 2, 1, 1, 4],
  [1, 2, 2, 4, 1, 1],
  [1, 4, 2, 1, 1, 2],
  [1, 4, 2, 2, 1, 1],
  [2, 4, 1, 2, 1, 1],
  [2, 2, 1, 1, 1, 4],
  [4, 1, 3, 1, 1, 1],
  [2, 4, 1, 1, 1, 2],
  [1, 3, 4, 1, 1, 1],
  [1, 1, 1, 2, 4, 2],
  [1, 2, 1, 1, 4, 2],
  [1, 2, 1, 2, 4, 1],
  [1, 1, 4, 2, 1, 2],
  [1, 2, 4, 1, 1, 2],
  [1, 2, 4, 2, 1, 1],
  [4, 1, 1, 2, 1, 2],
  [4, 2, 1, 1, 1, 2],
  [4, 2, 1, 2, 1, 1],
  [2, 1, 2, 1, 4, 1],
  [2, 1, 4, 1, 2, 1],
  [4, 1, 2, 1, 2, 1],
  [1, 1, 1, 1, 4, 3],
  [1, 1, 1, 3, 4, 1],
  [1, 3, 1, 1, 4, 1],
  [1, 1, 4, 1, 1, 3],
  [1, 1, 4, 3, 1, 1],
  [4, 1, 1, 1, 1, 3],
  [4, 1, 1, 3, 1, 1],
  [1, 1, 3, 1, 4, 1],
  [1, 1, 4, 1, 3, 1],
  [3, 1, 1, 1, 4, 1],
  [4, 1, 1, 1, 3, 1],
  [2, 1, 1, 4, 1, 2],
  [2, 1, 1, 2, 1, 4],
  [2, 1, 1, 2, 3, 2]
]

const STOP_PATTERN = [2, 3, 3, 1, 1, 1, 2]
const START_B = 104

export type BarcodeFormat = 'code128'

/** Encode text as Code128B module widths (bar/space alternating, starts with bar). */
export function encodeCode128B(value: string): number[] {
  const text = value ?? ''
  const codes: number[] = [START_B]
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c < 32 || c > 126) {
      throw new Error('Code128B supports ASCII 32-126 only')
    }
    codes.push(c - 32)
  }
  let checksum = START_B
  for (let i = 1; i < codes.length; i++) {
    checksum += codes[i]! * i
  }
  codes.push(checksum % 103)

  const widths: number[] = []
  for (const code of codes) {
    const pat = PATTERNS[code]
    if (!pat) throw new Error('Invalid Code128 symbol ' + code)
    for (const w of pat) widths.push(w)
  }
  for (const w of STOP_PATTERN) widths.push(w)
  return widths
}

export function barsToSvg(
  widths: number[],
  options: { width?: number; height?: number; color?: string; backgroundColor?: string; quietZone?: number } = {}
): string {
  const height = options.height ?? 80
  const color = options.color ?? '#000000'
  const backgroundColor = options.backgroundColor ?? '#ffffff'
  const quiet = options.quietZone ?? 10
  const totalModules = widths.reduce((a, b) => a + b, 0) + quiet * 2
  const width = options.width ?? Math.max(Math.round(totalModules * 2), 120)
  const moduleW = width / totalModules
  let x = quiet * moduleW
  const rects: string[] = []
  let isBar = true
  for (const w of widths) {
    const rw = w * moduleW
    if (isBar) {
      rects.push('<rect x="' + x.toFixed(2) + '" y="0" width="' + rw.toFixed(2) + '" height="' + height + '" fill="' + color + '"/>')
    }
    x += rw
    isBar = !isBar
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="0 0 ' +
    width +
    ' ' +
    height +
    '" shape-rendering="crispEdges">' +
    '<rect width="100%" height="100%" fill="' +
    backgroundColor +
    '"/>' +
    rects.join('') +
    '</svg>'
  )
}

export function svgToDataUrl(svg: string): string {
  // Encode as utf-8 data URL (works in H5 / 小程序 image src)
  const encoded = encodeURIComponent(svg).replace(/%20/g, ' ')
  return 'data:image/svg+xml;charset=utf-8,' + encoded
}
