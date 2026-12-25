import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCityLocate from '../../uni_modules/see-u-ui/components/see-city-locate/see-city-locate.vue'
import { builtinCities, defaultHotCities } from '../../uni_modules/see-u-ui/components/see-city-locate/city-data'
import { createI18n } from '../../uni_modules/see-u-ui/locale'

describe('SeeCityLocate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // 城市名称随语言切换；本组用例断言中文城市名，显式指定 zh-CN（H5 下 jsdom 默认语言为 en-US）
    createI18n({ locale: 'zh-CN' })
  })

  it('基础渲染', () => {
    const wrapper = mount(SeeCityLocate)
    expect(wrapper.find('.see-city-locate').exists()).toBe(true)
  })

  it('搜索框显示', () => {
    const wrapper = mount(SeeCityLocate, {
      props: { isShowSearch: true }
    })
    expect(wrapper.find('.see-city-locate__search').exists()).toBe(true)
  })

  it('搜索框隐藏', () => {
    const wrapper = mount(SeeCityLocate, {
      props: { isShowSearch: false }
    })
    expect(wrapper.find('.see-city-locate__search').exists()).toBe(false)
  })

  it('定位区域显示', () => {
    const wrapper = mount(SeeCityLocate, {
      props: { isShowLocation: true }
    })
    expect(wrapper.find('.see-city-locate__location').exists()).toBe(true)
  })

  it('定位区域隐藏', () => {
    const wrapper = mount(SeeCityLocate, {
      props: { isShowLocation: false }
    })
    expect(wrapper.find('.see-city-locate__location').exists()).toBe(false)
  })

  it('热门城市渲染', () => {
    const wrapper = mount(SeeCityLocate)
    expect(wrapper.find('.see-city-locate__hot').exists()).toBe(true)
    expect(wrapper.text()).toContain('北京')
    expect(wrapper.text()).toContain('上海')
  })

  it('自定义热门城市', () => {
    const customHot = [
      { id: 'custom1', name: '自定义1', level: 'city' as const },
      { id: 'custom2', name: '自定义2', level: 'city' as const }
    ]
    const wrapper = mount(SeeCityLocate, {
      props: { hotCities: customHot }
    })
    expect(wrapper.text()).toContain('自定义1')
    expect(wrapper.text()).toContain('自定义2')
  })

  it('城市列表渲染', () => {
    const wrapper = mount(SeeCityLocate)
    expect(wrapper.text()).toContain('北京')
    expect(wrapper.text()).toContain('上海')
    expect(wrapper.text()).toContain('广州')
  })

  it('按字母分组', () => {
    const wrapper = mount(SeeCityLocate)
    // 应该有分组标题
    expect(wrapper.findAll('.see-city-locate__group-header').length).toBeGreaterThan(0)
  })

  it('右侧索引导航条', () => {
    const wrapper = mount(SeeCityLocate)
    expect(wrapper.find('.see-city-locate__nav').exists()).toBe(true)
    expect(wrapper.findAll('.see-city-locate__nav-item').length).toBeGreaterThan(0)
  })

  it('点击城市触发 onSelect', async () => {
    const wrapper = mount(SeeCityLocate)
    await wrapper.find('.see-city-locate__city-item').trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeTruthy()
  })

  it('点击热门城市触发 onSelect', async () => {
    const wrapper = mount(SeeCityLocate)
    await wrapper.find('.see-city-locate__hot-item').trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeTruthy()
  })

  it('自定义城市数据', () => {
    const customCities = [
      { id: 'c1', name: '城市A', firstLetter: 'A', level: 'city' as const },
      { id: 'c2', name: '城市B', firstLetter: 'B', level: 'city' as const }
    ]
    const wrapper = mount(SeeCityLocate, {
      props: { cities: customCities }
    })
    expect(wrapper.text()).toContain('城市A')
    expect(wrapper.text()).toContain('城市B')
  })

  it('自定义搜索占位文字', () => {
    const wrapper = mount(SeeCityLocate, {
      props: { searchPlaceholder: '输入城市名' }
    })
    const input = wrapper.find('.see-city-locate__search-input')
    expect(input.attributes('placeholder')).toBe('输入城市名')
  })

  it('自定义定位文字', () => {
    const wrapper = mount(SeeCityLocate, {
      props: { locateText: '获取位置...' }
    })
    expect(wrapper.text()).toContain('获取位置...')
  })

  it('空城市数据不崩溃', () => {
    const wrapper = mount(SeeCityLocate, {
      props: { cities: [], hotCities: [] }
    })
    expect(wrapper.find('.see-city-locate').exists()).toBe(true)
  })

  it('最近访问区域显示', () => {
    const wrapper = mount(SeeCityLocate, {
      props: { isShowHistory: true }
    })
    // 初始状态没有最近访问
    expect(wrapper.find('.see-city-locate__history').exists()).toBe(false)
  })

  it('内置城市数据加载', () => {
    expect(builtinCities.length).toBeGreaterThan(0)
    expect(defaultHotCities.length).toBeGreaterThan(0)
  })

  it('城市数据包含必要字段', () => {
    const city = builtinCities[0]
    expect(city).toHaveProperty('id')
    expect(city).toHaveProperty('name')
    expect(city).toHaveProperty('pinyin')
    expect(city).toHaveProperty('firstLetter')
    expect(city).toHaveProperty('level')
  })

  it('英文环境下显示英文城市名', () => {
    createI18n({ locale: 'en' })
    const wrapper = mount(SeeCityLocate)
    expect(wrapper.text()).toContain('Beijing')
  })
})

// ===== Batch 26 regression: keyboard activation, invalid lists & history, unmount locate guard =====
describe('SeeCityLocate regression (batch 26)', () => {
  const uniAny = (globalThis as any).uni as Record<string, any>
  let origGetLocation: unknown
  let origGetStorage: unknown
  let origSetStorage: unknown

  beforeEach(() => {
    createI18n({ locale: 'zh-CN' })
    origGetLocation = uniAny.getLocation
    origGetStorage = uniAny.getStorageSync
    origSetStorage = uniAny.setStorageSync
    uniAny.getStorageSync = vi.fn(() => '')
    uniAny.setStorageSync = vi.fn()
  })

  it('gives locate, hot, history, city and nav items button semantics and tabindex', async () => {
    uniAny.getStorageSync = vi.fn(() => JSON.stringify([builtinCities[0]]))
    const w = mount(SeeCityLocate)
    await w.vm.$nextTick()
    for (const sel of [
      '.see-city-locate__location-city',
      '.see-city-locate__hot-item',
      '.see-city-locate__history-item',
      '.see-city-locate__city-item',
      '.see-city-locate__nav-item'
    ]) {
      const el = w.find(sel)
      expect(el.attributes('role'), sel).toBe('button')
      expect(el.attributes('tabindex'), sel).toBe('0')
    }
    uniAny.getStorageSync = origGetStorage
    uniAny.setStorageSync = origSetStorage
  })

  it('activates hot city, city item and locate button with Enter or Space, prevents Space scroll and ignores repeats', async () => {
    const getLocation = vi.fn()
    uniAny.getLocation = getLocation
    const w = mount(SeeCityLocate)

    const preventSpace = vi.fn()
    await w.find('.see-city-locate__hot-item').trigger('keydown', { key: ' ', preventDefault: preventSpace })
    expect(preventSpace).toHaveBeenCalledTimes(1)
    expect(w.emitted('onSelect')?.[0]?.[0]).toEqual(defaultHotCities[0])

    await w.find('.see-city-locate__hot-item').trigger('keydown', { key: 'Enter', repeat: true })
    await w.find('.see-city-locate__hot-item').trigger('keydown', { key: 'a' })
    expect(w.emitted('onSelect')).toHaveLength(1)

    await w.find('.see-city-locate__city-item').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onSelect')).toHaveLength(2)

    await w.find('.see-city-locate__location-city').trigger('keydown', { key: 'Enter' })
    expect(getLocation).toHaveBeenCalledTimes(1)

    uniAny.getLocation = origGetLocation
  })

  it('renders safely when hotCities or cities is not an array or contains null entries', () => {
    const wNull = mount(SeeCityLocate, { props: { hotCities: null, cities: 'bad' } as never })
    expect(wNull.findAll('.see-city-locate__hot-item').length).toBe(defaultHotCities.length)
    expect(wNull.findAll('.see-city-locate__city-item').length).toBe(builtinCities.length)

    const wEntries = mount(SeeCityLocate, {
      props: {
        hotCities: [null, { id: 'x' }, builtinCities[0]],
        cities: [null, { name: 'no-id' }, builtinCities[0]]
      } as never
    })
    expect(wEntries.findAll('.see-city-locate__hot-item')).toHaveLength(1)
    expect(wEntries.findAll('.see-city-locate__city-item')).toHaveLength(1)
  })

  it('handles non-array or null-entry cached history and normalizes invalid maxHistory', async () => {
    uniAny.getStorageSync = vi.fn(() => JSON.stringify([null, { id: 'missing-name' }, ...builtinCities.slice(0, 5)]))
    const w = mount(SeeCityLocate, { props: { maxHistory: 2.7 } })
    await w.vm.$nextTick()
    expect(w.findAll('.see-city-locate__history-item')).toHaveLength(2)

    const wNaN = mount(SeeCityLocate, { props: { maxHistory: NaN } })
    await wNaN.vm.$nextTick()
    expect(wNaN.findAll('.see-city-locate__history-item')).toHaveLength(5)

    const wNeg = mount(SeeCityLocate, { props: { maxHistory: -1 } })
    await wNeg.vm.$nextTick()
    expect(wNeg.findAll('.see-city-locate__history-item')).toHaveLength(5)

    uniAny.getStorageSync = vi.fn(() => '{"not":"array"}')
    const wBad = mount(SeeCityLocate)
    await wBad.vm.$nextTick()
    expect(wBad.find('.see-city-locate__history').exists()).toBe(false)

    uniAny.getStorageSync = origGetStorage
    uniAny.setStorageSync = origSetStorage
  })

  it('ignores async locate callbacks after unmount and deduplicates concurrent locate calls', async () => {
    let successCb: ((res: { latitude: number; longitude: number }) => void) | undefined
    const getLocation = vi.fn((opts: { success?: typeof successCb }) => {
      successCb = opts.success
    })
    uniAny.getLocation = getLocation

    const w = mount(SeeCityLocate)
    await w.find('.see-city-locate__location-city').trigger('tap')
    await w.find('.see-city-locate__location-city').trigger('tap')
    expect(getLocation).toHaveBeenCalledTimes(1)

    w.unmount()
    successCb?.({ latitude: 39.9042, longitude: 116.4074 })
    expect(w.emitted('onLocate')).toBeFalsy()

    uniAny.getLocation = origGetLocation
  })
})
