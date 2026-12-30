/**
 * SeeCircleProgress 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端 progressbar 语义、状态变化事件、非法 percentage / duration / size / strokeWidth 回退与过大环宽限制
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCircleProgress from '../../uni_modules/see-u-ui/components/see-circle-progress/see-circle-progress.vue'

describe('SeeCircleProgress (MP-WEIXIN)', () => {
  it('渲染 progressbar 语义与中心百分比', () => {
    const w = mount(SeeCircleProgress, { props: { percentage: 42 } })
    const root = w.find('.see-circle-progress')
    expect(root.attributes('role')).toBe('progressbar')
    expect(root.attributes('aria-valuemin')).toBe('0')
    expect(root.attributes('aria-valuemax')).toBe('100')
    expect(root.attributes('aria-valuenow')).toBe('42')
    expect(w.find('.see-circle-progress__text').text()).toBe('42%')
  })

  it('进度变化触发 onChange，到达 100 触发 onComplete，卸载不抛错', async () => {
    const w = mount(SeeCircleProgress, { props: { percentage: 20 } })
    await w.setProps({ percentage: 100 })
    expect(w.emitted('onChange')?.at(-1)).toEqual([100])
    expect(w.emitted('onComplete')).toHaveLength(1)
    expect(() => w.unmount()).not.toThrow()
  })

  it('percentage 为 NaN 时显示 0，aria-valuenow 不为 NaN', () => {
    const w = mount(SeeCircleProgress, { props: { percentage: NaN } as any })
    expect(w.find('.see-circle-progress').attributes('aria-valuenow')).toBe('0')
    expect(w.text()).not.toContain('NaN')
  })

  it('非法 duration / size / strokeWidth 回退默认值', () => {
    const w = mount(SeeCircleProgress, {
      props: { percentage: 50, duration: NaN, size: 'abc', strokeWidth: '-4rpx' } as any
    })
    expect(w.find('.see-circle-progress').attributes('style')).toContain('width: 160rpx')
    expect(w.find('.see-circle-progress__inner').attributes('style')).toContain('inset: 12rpx')
    expect(w.find('.see-circle-progress__bar--right').attributes('style')).toContain('transition-duration: 300ms')
  })

  it('环宽不小于半径时被限制，内圆不会消失', () => {
    const w = mount(SeeCircleProgress, { props: { percentage: 50, size: '160rpx', strokeWidth: '160rpx' } })
    const inset = Number((w.find('.see-circle-progress__inner').attributes('style') || '').match(/inset: ([\d.]+)rpx/)?.[1])
    expect(inset).toBeGreaterThan(0)
    expect(inset).toBeLessThan(80)
  })
})
