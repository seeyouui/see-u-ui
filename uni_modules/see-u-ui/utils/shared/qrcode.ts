/**
 * Compact QR Code encoder (byte mode, versions 1–10).
 * Dependency-free for cross-platform uni-app rendering.
 */

export type QrErrorLevel = 'L' | 'M' | 'Q' | 'H'

const BYTE_CAPACITY: Record<QrErrorLevel, number[]> = {
  L: [17, 32, 53, 78, 106, 134, 154, 192, 230, 271],
  M: [14, 26, 42, 62, 84, 106, 122, 152, 180, 213],
  Q: [11, 20, 32, 46, 60, 74, 86, 108, 130, 151],
  H: [7, 14, 24, 34, 44, 58, 64, 84, 98, 119]
}

/** [ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] */
const ECC_TABLE: Record<QrErrorLevel, number[][]> = {
  L: [
    [7, 1, 19, 0, 0],
    [10, 1, 34, 0, 0],
    [15, 1, 55, 0, 0],
    [20, 1, 80, 0, 0],
    [26, 1, 108, 0, 0],
    [18, 2, 68, 0, 0],
    [20, 2, 78, 0, 0],
    [24, 2, 97, 0, 0],
    [30, 2, 116, 0, 0],
    [18, 2, 68, 2, 69]
  ],
  M: [
    [10, 1, 16, 0, 0],
    [16, 1, 28, 0, 0],
    [26, 1, 44, 0, 0],
    [18, 2, 32, 0, 0],
    [24, 2, 43, 0, 0],
    [16, 4, 27, 0, 0],
    [18, 4, 31, 0, 0],
    [22, 2, 38, 2, 39],
    [22, 3, 36, 2, 37],
    [26, 4, 43, 1, 44]
  ],
  Q: [
    [13, 1, 13, 0, 0],
    [22, 1, 22, 0, 0],
    [18, 2, 17, 0, 0],
    [26, 2, 24, 0, 0],
    [18, 2, 15, 2, 16],
    [24, 4, 19, 0, 0],
    [18, 2, 14, 4, 15],
    [22, 4, 18, 2, 19],
    [20, 4, 16, 4, 17],
    [24, 6, 19, 2, 20]
  ],
  H: [
    [17, 1, 9, 0, 0],
    [28, 1, 16, 0, 0],
    [22, 2, 13, 0, 0],
    [16, 4, 9, 0, 0],
    [22, 2, 11, 2, 12],
    [28, 4, 15, 0, 0],
    [26, 4, 13, 1, 14],
    [26, 4, 14, 2, 15],
    [24, 4, 12, 4, 13],
    [28, 6, 15, 2, 16]
  ]
}

const ALIGNMENT_POS: number[][] = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]]

const FORMAT_INFO = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976, 0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0, 0x355f, 0x3068,
  0x3f31, 0x3a06, 0x24b4, 0x2183, 0x2eda, 0x2bed, 0x1689, 0x13be, 0x1ce7, 0x19d0, 0x0762, 0x0255, 0x0d0c, 0x083b
]

const ECC_LEVEL_BITS: Record<QrErrorLevel, number> = { L: 1, M: 0, Q: 3, H: 2 }

const EXP: number[] = new Array(512)
const LOG: number[] = new Array(256)
;(() => {
  let x = 1
  for (let i = 0; i < 255; i++) {
    EXP[i] = x
    LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]
})()

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return EXP[LOG[a] + LOG[b]]
}

function rsGenerator(ecLen: number): number[] {
  let g = [1]
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(g.length + 1).fill(0)
    for (let j = 0; j < g.length; j++) {
      next[j] ^= g[j]
      next[j + 1] ^= gfMul(g[j], EXP[i])
    }
    g = next
  }
  return g
}

function rsEncode(data: number[], ecLen: number): number[] {
  const gen = rsGenerator(ecLen)
  const res = data.concat(new Array(ecLen).fill(0))
  for (let i = 0; i < data.length; i++) {
    const coef = res[i]
    if (coef === 0) continue
    for (let j = 0; j < gen.length; j++) {
      res[i + j] ^= gfMul(gen[j], coef)
    }
  }
  return res.slice(data.length)
}

function toUtf8(text: string): number[] {
  const out: number[] = []
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c < 0x80) out.push(c)
    else if (c < 0x800) {
      out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f))
    } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < text.length) {
      const c2 = text.charCodeAt(++i)
      const cp = 0x10000 + ((c & 0x3ff) << 10) + (c2 & 0x3ff)
      out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f))
    } else {
      out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f))
    }
  }
  return out
}

function chooseVersion(len: number, level: QrErrorLevel): number {
  const caps = BYTE_CAPACITY[level]
  for (let v = 1; v <= 10; v++) {
    if (len <= caps[v - 1]) return v
  }
  throw new Error('QR value too long for versions 1–10 at ECC ' + level)
}

function encodeData(utf8: number[], version: number, level: QrErrorLevel): number[] {
  const [ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] = ECC_TABLE[level][version - 1]
  const totalData = g1Blocks * g1Data + g2Blocks * g2Data
  const ccBits = version <= 9 ? 8 : 16
  const bits: number[] = []
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1)
  }
  pushBits(0b0100, 4)
  pushBits(utf8.length, ccBits)
  for (const b of utf8) pushBits(b, 8)
  const maxBits = totalData * 8
  const term = Math.min(4, maxBits - bits.length)
  for (let i = 0; i < term; i++) bits.push(0)
  while (bits.length % 8 !== 0) bits.push(0)
  const dataCodes: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0
    for (let j = 0; j < 8; j++) v = (v << 1) | (bits[i + j] || 0)
    dataCodes.push(v)
  }
  const pads = [0xec, 0x11]
  let pi = 0
  while (dataCodes.length < totalData) {
    dataCodes.push(pads[pi % 2])
    pi++
  }
  const blocks: { data: number[]; ec: number[] }[] = []
  let offset = 0
  for (let i = 0; i < g1Blocks; i++) {
    const d = dataCodes.slice(offset, offset + g1Data)
    offset += g1Data
    blocks.push({ data: d, ec: rsEncode(d, ecPerBlock) })
  }
  for (let i = 0; i < g2Blocks; i++) {
    const d = dataCodes.slice(offset, offset + g2Data)
    offset += g2Data
    blocks.push({ data: d, ec: rsEncode(d, ecPerBlock) })
  }
  const result: number[] = []
  const maxD = Math.max(g1Data, g2Data)
  for (let i = 0; i < maxD; i++) {
    for (const b of blocks) if (i < b.data.length) result.push(b.data[i])
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const b of blocks) result.push(b.ec[i])
  }
  return result
}

function moduleSize(version: number): number {
  return 21 + (version - 1) * 4
}

function placeFinders(mod: number[][], size: number) {
  const draw = (row: number, col: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r
        const cc = col + c
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue
        const inFinder = r >= 0 && r <= 6 && c >= 0 && c <= 6
        if (inFinder) {
          const dark = r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          mod[rr][cc] = dark ? 1 : 0
        } else {
          mod[rr][cc] = 0
        }
      }
    }
  }
  draw(0, 0)
  draw(0, size - 7)
  draw(size - 7, 0)
}

function placeAlignments(mod: number[][], version: number) {
  const pos = ALIGNMENT_POS[version - 1]
  if (!pos.length) return
  const size = mod.length
  for (const r of pos) {
    for (const c of pos) {
      if ((r < 9 && c < 9) || (r < 9 && c > size - 10) || (r > size - 10 && c < 9)) continue
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          mod[r + dr][c + dc] = Math.max(Math.abs(dr), Math.abs(dc)) !== 1 ? 1 : 0
        }
      }
    }
  }
}

function placeTiming(mod: number[][]) {
  const size = mod.length
  for (let i = 8; i < size - 8; i++) {
    const v = i % 2 === 0 ? 1 : 0
    if (mod[6][i] === -1) mod[6][i] = v
    if (mod[i][6] === -1) mod[i][6] = v
  }
}

function reserveFormat(mod: number[][]) {
  const size = mod.length
  for (let i = 0; i < 9; i++) {
    if (mod[8][i] === -1) mod[8][i] = 0
    if (mod[i][8] === -1) mod[i][8] = 0
  }
  for (let i = 0; i < 8; i++) {
    if (mod[8][size - 1 - i] === -1) mod[8][size - 1 - i] = 0
    if (mod[size - 1 - i][8] === -1) mod[size - 1 - i][8] = 0
  }
  mod[size - 8][8] = 1
}

function applyMask(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0
    case 1:
      return r % 2 === 0
    case 2:
      return c % 3 === 0
    case 3:
      return (r + c) % 3 === 0
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    default:
      return false
  }
}

function placeData(mod: number[][], data: number[], mask: number) {
  const size = mod.length
  let bitIdx = 0
  const totalBits = data.length * 8
  let upward = true
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--
    for (let i = 0; i < size; i++) {
      const row = upward ? size - 1 - i : i
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc
        if (mod[row][c] !== -1) continue
        let bit = 0
        if (bitIdx < totalBits) {
          bit = (data[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1
          bitIdx++
        }
        if (applyMask(mask, row, c)) bit ^= 1
        mod[row][c] = bit
      }
    }
    upward = !upward
  }
}

function placeFormat(mod: number[][], level: QrErrorLevel, mask: number) {
  const bits = FORMAT_INFO[(ECC_LEVEL_BITS[level] << 3) | mask]
  const size = mod.length
  for (let i = 0; i < 15; i++) {
    const bit = (bits >> (14 - i)) & 1
    // vertical near left
    if (i < 6) mod[i][8] = bit
    else if (i < 8) mod[i + 1][8] = bit
    else mod[size - 15 + i][8] = bit
    // horizontal
    if (i < 8) mod[8][size - 1 - i] = bit
    else if (i === 8) mod[8][7] = bit
    else mod[8][14 - i] = bit
  }
  mod[size - 8][8] = 1
}

function penalty(mod: number[][]): number {
  const size = mod.length
  let score = 0
  for (let r = 0; r < size; r++) {
    let run = 1
    for (let c = 1; c < size; c++) {
      if (mod[r][c] === mod[r][c - 1]) {
        run++
        if (run === 5) score += 3
        else if (run > 5) score++
      } else run = 1
    }
  }
  for (let c = 0; c < size; c++) {
    let run = 1
    for (let r = 1; r < size; r++) {
      if (mod[r][c] === mod[r - 1][c]) {
        run++
        if (run === 5) score += 3
        else if (run > 5) score++
      } else run = 1
    }
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = mod[r][c]
      if (v === mod[r][c + 1] && v === mod[r + 1][c] && v === mod[r + 1][c + 1]) score += 3
    }
  }
  const countPat = (a: number[]) => {
    const s = a.join('')
    let n = 0
    for (const p of ['10111010000', '00001011101']) {
      let idx = 0
      while ((idx = s.indexOf(p, idx)) !== -1) {
        n++
        idx++
      }
    }
    return n
  }
  for (let r = 0; r < size; r++) score += countPat(mod[r]) * 40
  for (let c = 0; c < size; c++) {
    const col: number[] = []
    for (let r = 0; r < size; r++) col.push(mod[r][c])
    score += countPat(col) * 40
  }
  let dark = 0
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (mod[r][c]) dark++
  const pct = (dark * 100) / (size * size)
  score += Math.floor(Math.abs(pct - 50) / 5) * 10
  return score
}

/** Encode text into a QR module matrix (true = dark). */
export function encodeQrMatrix(value: string, errorLevel: QrErrorLevel = 'M'): boolean[][] {
  const text = value ?? ''
  const utf8 = toUtf8(text)
  const version = chooseVersion(utf8.length, errorLevel)
  const size = moduleSize(version)
  const data = encodeData(utf8, version, errorLevel)
  let best: number[][] | null = null
  let bestScore = Infinity
  for (let mask = 0; mask < 8; mask++) {
    const mod: number[][] = Array.from({ length: size }, () => Array(size).fill(-1))
    placeFinders(mod, size)
    placeAlignments(mod, version)
    placeTiming(mod)
    reserveFormat(mod)
    placeData(mod, data, mask)
    placeFormat(mod, errorLevel, mask)
    const s = penalty(mod)
    if (s < bestScore) {
      bestScore = s
      best = mod
    }
  }
  return (best as number[][]).map((row) => row.map((v) => v === 1))
}

export function matrixToSvg(matrix: boolean[][], options: { size?: number; color?: string; backgroundColor?: string; margin?: number } = {}): string {
  const { size = 160, color = '#000000', backgroundColor = '#ffffff', margin = 2 } = options
  const n = matrix.length
  const dim = n + margin * 2
  const parts: string[] = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      dim +
      ' ' +
      dim +
      '" width="' +
      size +
      '" height="' +
      size +
      '" shape-rendering="crispEdges">',
    '<rect width="' + dim + '" height="' + dim + '" fill="' + backgroundColor + '"/>',
    '<g fill="' + color + '">'
  ]
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (matrix[y][x]) {
        parts.push('<rect x="' + (x + margin) + '" y="' + (y + margin) + '" width="1" height="1"/>')
      }
    }
  }
  parts.push('</g></svg>')
  return parts.join('')
}

export function svgToDataUrl(svg: string): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
