/**
 * SeeBarrage 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、暂停态、animationend 移除、非法 rows/duration/height 回退、非数组 list 与 null 条目、add() 容错
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBarrage from '../../uni_modules/see-u-ui/components/see-barrage/see-barrage.vue'

const items = (w: ReturnType<typeof mount>) => w.findAll('.see-barrage__item')

describe('SeeBarrage (MP-WEIXIN)', () => {
  it('渲染 list 弹幕，animationend 后移除并触发 onEnd', async () => {
    const w = mount(SeeBarrage, { props: { list: [{ text: '甲' }, { text: '乙' }], rows: 2 } })
    expect(w.find('.see-barrage').attributes('role')).toBe('marquee')
    expect(items(w)).toHaveLength(2)
    expect(items(w)[1].attributes('style')).toContain('top: 120rpx')
    await items(w)[0].trigger('animationend')
    expect(items(w).map((i) => i.text())).toEqual(['乙'])
    expect(w.emitted('onEnd')).toHaveLength(1)
  })

  it('isPaused 切换暂停样式，add() 可追加字符串弹幕', async () => {
    const w = mount(SeeBarrage, { props: { list: [{ text: '甲' }], isPaused: true } })
    expect(items(w)[0].classes()).toContain('see-barrage__item--paused')
    await w.setProps({ isPaused: false })
    expect(items(w)[0].classes()).not.toContain('see-barrage__item--paused')
    ;(w.vm as any).add('丙')
    await w.vm.$nextTick()
    expect(items(w).map((i) => i.text())).toEqual(['甲', '丙'])
  })

  it('非法 rows / duration / height 回退默认值', () => {
    for (const bad of [NaN, Infinity, 0, -1]) {
      const w = mount(SeeBarrage, { props: { list: [{ text: '甲' }], rows: bad, duration: bad, height: bad } as any })
      const style = items(w)[0].attributes('style') || ''
      expect(style, String(bad)).toContain('height: 60rpx')
      expect(style, String(bad)).toContain('animation-duration: 8000ms')
      expect(w.find('.see-barrage').attributes('style'), String(bad)).toContain('height: 240rpx')
    }
  })

  it('非数组 list 视为空，null 条目与 null 的 add() 被忽略', async () => {
    for (const list of [null, 'abc', { length: 2 }]) {
      const w = mount(SeeBarrage, { props: { list } as any })
      expect(items(w), String(list)).toHaveLength(0)
    }
    const w = mount(SeeBarrage, { props: { list: [null, { text: '甲' }, null] } as any })
    expect(items(w).map((i) => i.text())).toEqual(['甲'])
    expect(() => (w.vm as any).add(null)).not.toThrow()
    await w.vm.$nextTick()
    expect(items(w)).toHaveLength(1)
  })

  it('autoPlay 由 false 变为 true 时补投 list', async () => {
    const w = mount(SeeBarrage, { props: { autoPlay: false, list: [{ text: '甲' }] } })
    expect(items(w)).toHaveLength(0)
    await w.setProps({ autoPlay: true })
    expect(items(w)).toHaveLength(1)
  })
})
