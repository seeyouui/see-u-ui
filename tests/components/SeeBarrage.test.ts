import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBarrage from '../../uni_modules/see-u-ui/components/see-barrage/see-barrage.vue'

describe('SeeBarrage', () => {
  it('renders list items into tracks', () => {
    const wrapper = mount(SeeBarrage, {
      props: {
        list: [{ text: '你好' }, { text: 'SeeYouUI', color: '#3c9cff' }],
        rows: 3,
        autoPlay: true
      }
    })
    expect(wrapper.find('.see-barrage').attributes('role')).toBe('marquee')
    expect(wrapper.findAll('.see-barrage__item').length).toBe(2)
    expect(wrapper.text()).toContain('SeeYouUI')
  })

  it('exposes add to append barrage', async () => {
    const wrapper = mount(SeeBarrage, {
      props: { list: [], autoPlay: false }
    })
    const vm = wrapper.vm as unknown as { add: (item: string | { text: string; color?: string; speed?: number }) => void }
    vm.add('动态弹幕')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('动态弹幕')
    vm.add({ text: '带颜色', color: 'red' })
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.see-barrage__item').length).toBe(2)
  })

  it('applies paused class when isPaused', () => {
    const wrapper = mount(SeeBarrage, {
      props: { list: [{ text: '暂停' }], isPaused: true }
    })
    expect(wrapper.find('.see-barrage__item--paused').exists()).toBe(true)
  })
})

describe('SeeBarrage regressions', () => {
  const items = (w: ReturnType<typeof mount>) => w.findAll('.see-barrage__item')
  const styleOf = (w: ReturnType<typeof mount>, i = 0) => items(w)[i].attributes('style') || ''

  it('skips null, undefined and primitive list entries without throwing', () => {
    const wrapper = mount(SeeBarrage, { props: { list: [null, { text: 'a' }, undefined, 3, { text: 'b' }] } as any })
    expect(items(wrapper).map((i) => i.text())).toEqual(['a', 'b'])
  })

  it('treats a non-array list as empty', () => {
    for (const list of ['abc', { 0: { text: 'a' }, length: 1 }, 5]) {
      const wrapper = mount(SeeBarrage, { props: { list } as any })
      expect(items(wrapper), JSON.stringify(list)).toHaveLength(0)
    }
  })

  it('ignores null or undefined add() arguments and accepts strings', async () => {
    const wrapper = mount(SeeBarrage, { props: { autoPlay: false } })
    const vm = wrapper.vm as any
    expect(() => vm.add(null)).not.toThrow()
    expect(() => vm.add(undefined)).not.toThrow()
    vm.add('hello')
    await wrapper.vm.$nextTick()
    expect(items(wrapper).map((i) => i.text())).toEqual(['hello'])
  })

  it('falls back to 4 rows for NaN, infinite, zero, negative or null rows and floors fractional rows', () => {
    for (const rows of [NaN, Infinity, -Infinity, 0, -2, null]) {
      const wrapper = mount(SeeBarrage, { props: { list: [{ text: 'a' }], rows } as any })
      expect(styleOf(wrapper), String(rows)).toContain('height: 60rpx')
      expect(styleOf(wrapper), String(rows)).toContain('top: 0rpx')
    }
    const frac = mount(SeeBarrage, { props: { list: [{ text: 'a' }, { text: 'b' }, { text: 'c' }], rows: 2.7 } as any })
    expect(items(frac).map((i) => (i.attributes('style') || '').match(/top: ([^;]+)/)?.[1])).toEqual(['0rpx', '120rpx', '0rpx'])
  })

  it('falls back to the default duration for NaN, infinite, zero, negative or null duration', () => {
    for (const duration of [NaN, Infinity, -Infinity, 0, -5, null]) {
      const wrapper = mount(SeeBarrage, { props: { list: [{ text: 'a' }], duration } as any })
      expect(styleOf(wrapper), String(duration)).toContain('animation-duration: 8000ms')
    }
  })

  it('falls back to the default height and font size for invalid values', () => {
    for (const height of [NaN, Infinity, 0, -10, null]) {
      const wrapper = mount(SeeBarrage, { props: { list: [{ text: 'a' }], height } as any })
      expect(wrapper.find('.see-barrage').attributes('style'), String(height)).toContain('height: 240rpx')
      expect(styleOf(wrapper), String(height)).toContain('height: 60rpx')
    }
    for (const fontSize of [NaN, Infinity, 0, -1, null]) {
      const wrapper = mount(SeeBarrage, { props: { list: [{ text: 'a' }], fontSize } as any })
      expect(items(wrapper)[0].find('text').attributes('style'), String(fontSize)).toContain('font-size: 28rpx')
    }
  })

  it('uses speed 1 for infinite, NaN or non-positive item speed', () => {
    for (const speed of [Infinity, NaN, -1, 0]) {
      const wrapper = mount(SeeBarrage, { props: { list: [{ text: 'a', speed }] } as any })
      expect(styleOf(wrapper), String(speed)).toContain('animation-duration: 8000ms')
    }
    const fast = mount(SeeBarrage, { props: { list: [{ text: 'a', speed: 2 }] } })
    expect(styleOf(fast)).toContain('animation-duration: 4000ms')
  })

  it('pushes pending list items when autoPlay turns from false to true', async () => {
    const wrapper = mount(SeeBarrage, { props: { autoPlay: false, list: [{ text: 'a' }, { text: 'b' }] } })
    expect(items(wrapper)).toHaveLength(0)
    await wrapper.setProps({ autoPlay: true })
    expect(items(wrapper).map((i) => i.text())).toEqual(['a', 'b'])
    await wrapper.setProps({ autoPlay: false })
    await wrapper.setProps({ autoPlay: true })
    expect(items(wrapper)).toHaveLength(2)
  })

  it('keeps duplicate ids independent when one item ends', async () => {
    const wrapper = mount(SeeBarrage, {
      props: {
        list: [
          { text: 'a', id: 1 },
          { text: 'b', id: 1 }
        ]
      }
    })
    expect(items(wrapper)).toHaveLength(2)
    await items(wrapper)[0].trigger('animationend')
    expect(items(wrapper).map((i) => i.text())).toEqual(['b'])
    expect(wrapper.emitted('onEnd')).toHaveLength(1)
  })

  it('pauses and resumes via isPaused and removes an item on animation end', async () => {
    const wrapper = mount(SeeBarrage, { props: { list: [{ text: 'a' }], isPaused: true } })
    expect(items(wrapper)[0].classes()).toContain('see-barrage__item--paused')
    await wrapper.setProps({ isPaused: false })
    expect(items(wrapper)[0].classes()).not.toContain('see-barrage__item--paused')
    await items(wrapper)[0].trigger('animationend')
    expect(items(wrapper)).toHaveLength(0)
    expect((wrapper.emitted('onEnd')?.[0]?.[0] as any).text).toBe('a')
  })

  it('ignores add() after unmount', () => {
    const wrapper = mount(SeeBarrage, { props: { list: [{ text: 'a' }] } })
    const vm = wrapper.vm as any
    wrapper.unmount()
    expect(() => vm.add('late')).not.toThrow()
  })
})
