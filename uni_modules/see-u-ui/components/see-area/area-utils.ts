import type { AreaList, AreaOption } from './type'

/** 保留 Object.entries 的顺序。短编码（含空字符串）仍按原始前缀匹配。 */
function byPrefix(source: Record<string, string>, width: 2 | 4) {
  const entries = Object.entries(source || {})
  const groups = new Map<string, typeof entries>()
  for (const entry of entries) {
    const prefix = entry[0].slice(0, width)
    const group = groups.get(prefix)
    if (group) group.push(entry)
    else groups.set(prefix, [entry])
  }
  return (code: string) => (code.length < width ? entries.filter(([key]) => key.startsWith(code)) : groups.get(code.slice(0, width)) || [])
}

/** 将 Vant areaList 转为树 */
export function areaListToOptions(areaList: AreaList, columnsNum: 2 | 3 = 3): AreaOption[] {
  const provinces = Object.entries(areaList.province_list || {})
  if (!provinces.length) return []
  const cities = byPrefix(areaList.city_list, 2)
  let counties: ReturnType<typeof byPrefix> | undefined
  return provinces.map(([value, text]) => ({
    text,
    value,
    children: cities(value).map(([cityCode, cityName]) => {
      const city: AreaOption = { text: cityName, value: cityCode, children: undefined }
      if (columnsNum === 3) {
        counties ??= byPrefix(areaList.county_list, 4)
        city.children = counties(cityCode).map(([value, text]) => ({ text, value }))
      }
      return city
    })
  }))
}

export function findOptionPath(options: AreaOption[], codes: (string | number)[]): AreaOption[] {
  const path: AreaOption[] = []
  let level = options
  for (const code of codes) {
    const hit = level.find((o) => String(o.value) === String(code))
    if (!hit) break
    path.push(hit)
    level = hit.children || []
  }
  return path
}

export function buildColumns(options: AreaOption[], selected: (string | number)[], columnsNum: 2 | 3): AreaOption[][] {
  const cols: AreaOption[][] = []
  let level = options
  for (let i = 0; i < columnsNum; i++) {
    cols.push(level.length ? level : [{ text: '-', value: '', disabled: true }])
    const code = selected[i]
    const hit = level.find((o) => String(o.value) === String(code)) || level[0]
    level = hit?.children || []
  }
  return cols
}

export function normalizeSelection(options: AreaOption[], codes: (string | number)[], columnsNum: 2 | 3): (string | number)[] {
  const next: (string | number)[] = []
  let level = options
  for (let i = 0; i < columnsNum; i++) {
    if (!level.length) break
    const prefer = codes[i]
    const hit = level.find((o) => String(o.value) === String(prefer) && !o.disabled) || level.find((o) => !o.disabled) || level[0]
    next.push(hit.value)
    level = hit.children || []
  }
  return next
}
