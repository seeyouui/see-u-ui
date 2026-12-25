/**
 * SeeCityLocate 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、按钮语义、非法数据容错、历史记录解析与卸载后忽略异步定位回调
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import SeeCityLocate from '@/uni_modules/see-u-ui/components/see-city-locate/see-city-locate.vue'
import { builtinCities, defaultHotCities } from '@/uni_modules/see-u-ui/components/see-city-locate/city-data'
import { createI18n } from '@/uni_modules/see-u-ui/locale'

const uniAny = (globalThis as any).uni as Record<string, any>

describe('SeeCityLocate (MP-WEIXIN)', () => {
  let origGetLocation: unknown
  let origGetStorage: unknown
  let origSetStorage: unknown
  let origShowModal: unknown
  let origOpenSetting: unknown

  beforeEach(() => {
    createI18n({ locale: 'zh-CN' })
    origGetLocation = uniAny.getLocation
    origGetStorage = uniAny.getStorageSync
    origSetStorage = uniAny.setStorageSync
    origShowModal = uniAny.showModal
    origOpenSetting = uniAny.openSetting
    uniAny.getStorageSync = vi.fn(() => '')
    uniAny.setStorageSync = vi.fn()
  })

  afterEach(() => {
    uniAny.getLocation = origGetLocation
    uniAny.getStorageSync = origGetStorage
    uniAny.setStorageSync = origSetStorage
    uniAny.showModal = origShowModal
    uniAny.openSetting = origOpenSetting
  })

  it('基础渲染并提供按钮无障碍语义', () => {
    const w = mount(SeeCityLocate)
    expect(w.find('.see-city-locate__location-city').attributes('role')).toBe('button')
    expect(w.find('.see-city-locate__location-city').attributes('tabindex')).toBe('0')
    expect(w.find('.see-city-locate__hot-item').attributes('role')).toBe('button')
    expect(w.find('.see-city-locate__city-item').attributes('role')).toBe('button')
    expect(w.find('.see-city-locate__nav-item').attributes('role')).toBe('button')
  })

  it('点击热门城市触发选择并更新 aria-pressed', async () => {
    const w = mount(SeeCityLocate)
    const first = w.find('.see-city-locate__hot-item')
    await first.trigger('tap')
    expect(w.emitted('onSelect')?.[0]?.[0]).toEqual(defaultHotCities[0])
    expect(w.emitted('update:modelValue')?.[0]?.[0]).toEqual(defaultHotCities[0])
    expect(first.attributes('aria-pressed')).toBe('true')
  })

  it('非数组或包含 null 条目的 hotCities 与 cities 安全渲染', () => {
    const wNull = mount(SeeCityLocate, { props: { hotCities: null, cities: null } as never })
    expect(wNull.findAll('.see-city-locate__hot-item').length).toBe(defaultHotCities.length)
    expect(wNull.findAll('.see-city-locate__city-item').length).toBe(builtinCities.length)

    const wMixed = mount(SeeCityLocate, {
      props: { hotCities: [null, builtinCities[0]], cities: [null, { id: 1 }, builtinCities[0]] } as never
    })
    expect(wMixed.findAll('.see-city-locate__hot-item')).toHaveLength(1)
    expect(wMixed.findAll('.see-city-locate__city-item')).toHaveLength(1)
  })

  it('历史缓存含 null 条目、非数组或对象数组时安全加载并规范化 maxHistory', async () => {
    uniAny.getStorageSync = vi.fn(() => JSON.stringify([null, { id: 'bad' }, ...builtinCities.slice(0, 4)]))
    const w = mount(SeeCityLocate, { props: { maxHistory: 2.8 } })
    await flushPromises()
    expect(w.findAll('.see-city-locate__history-item')).toHaveLength(2)

    uniAny.getStorageSync = vi.fn(() => JSON.stringify({ invalid: true }))
    const wObj = mount(SeeCityLocate)
    await flushPromises()
    expect(wObj.find('.see-city-locate__history').exists()).toBe(false)

    uniAny.getStorageSync = vi.fn(() => builtinCities.slice(0, 3))
    const wNeg = mount(SeeCityLocate, { props: { maxHistory: -2 } })
    await flushPromises()
    expect(wNeg.findAll('.see-city-locate__history-item')).toHaveLength(3)
  })

  it('卸载后忽略延迟返回的定位成功、失败与权限弹窗回调', async () => {
    let successCb: ((res: { latitude: number; longitude: number }) => void) | undefined
    let failCb: ((err: { errMsg: string }) => void) | undefined
    uniAny.getLocation = vi.fn((opts: { success?: typeof successCb; fail?: typeof failCb }) => {
      successCb = opts.success
      failCb = opts.fail
    })
    const showModal = vi.fn()
    uniAny.showModal = showModal

    const w = mount(SeeCityLocate)
    await w.find('.see-city-locate__location-city').trigger('tap')
    w.unmount()
    successCb?.({ latitude: 39.9042, longitude: 116.4074 })
    failCb?.({ errMsg: 'getLocation:fail auth deny' })
    expect(w.emitted('onLocate')).toBeFalsy()
    expect(w.emitted('onLocateError')).toBeFalsy()
    expect(showModal).not.toHaveBeenCalled()
  })

  it('权限弹窗确认回调在卸载后不调用 openSetting', async () => {
    let modalSuccess: ((res: { confirm: boolean }) => void) | undefined
    uniAny.getLocation = vi.fn((opts: { fail?: (err: { errMsg: string }) => void }) => {
      opts.fail?.({ errMsg: 'getLocation:fail auth deny' })
    })
    uniAny.showModal = vi.fn((opts: { success?: typeof modalSuccess }) => {
      modalSuccess = opts.success
    })
    const openSetting = vi.fn()
    uniAny.openSetting = openSetting

    const w = mount(SeeCityLocate)
    await w.find('.see-city-locate__location-city').trigger('tap')
    expect(w.emitted('onLocateError')).toHaveLength(1)
    w.unmount()
    modalSuccess?.({ confirm: true })
    expect(openSetting).not.toHaveBeenCalled()
  })
})
