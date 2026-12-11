import type { AreaList, AreaOption } from './type'

/** 将 Vant areaList 转为树 */
export function areaListToOptions(areaList: AreaList, columnsNum: 2 | 3 = 3): AreaOption[] {
  const provinces: AreaOption[] = []
  const provinceEntries = Object.entries(areaList.province_list || {})
  for (const [pCode, pName] of provinceEntries) {
    const province: AreaOption = { text: pName, value: pCode, children: [] }
    const cityPrefix = String(pCode).slice(0, 2)
    for (const [cCode, cName] of Object.entries(areaList.city_list || {})) {
      if (!String(cCode).startsWith(cityPrefix)) continue
      const city: AreaOption = { text: cName, value: cCode, children: columnsNum === 3 ? [] : undefined }
      if (columnsNum === 3) {
        const countyPrefix = String(cCode).slice(0, 4)
        for (const [dCode, dName] of Object.entries(areaList.county_list || {})) {
          if (!String(dCode).startsWith(countyPrefix)) continue
          city.children!.push({ text: dName, value: dCode })
        }
      }
      province.children!.push(city)
    }
    provinces.push(province)
  }
  return provinces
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
