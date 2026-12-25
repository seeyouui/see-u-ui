/**
 * SeeArea 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端选择、确认、取消、工具栏与选项的 tabindex、非数组 options、null 选项、
 * 非对象 areaList、非数组 modelValue、非法 columnsNum，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeArea from '../../uni_modules/see-u-ui/components/see-area/see-area.vue'
import type { AreaOption } from '../../uni_modules/see-u-ui/components/see-area/type'

const tree: AreaOption[] = [
  {
    text: '浙江省',
    value: '33',
    children: [
      {
        text: '杭州市',
        value: '3301',
        children: [
          { text: '西湖区', value: '330106' },
          { text: '余杭区', value: '330110' }
        ]
      }
    ]
  },
  {
    text: '北京市',
    value: '11',
    children: [{ text: '北京市', value: '1101', children: [{ text: '朝阳区', value: '110105' }] }]
  }
]
const mountArea = (props: Record<string, unknown> = {}) =>
  mount(SeeArea, {
    props: { show: true, options: tree, ...props } as never,
    global: {
      stubs: {
        SeePopup: { name: 'SeePopup', props: ['show'], template: '<div class="stub-popup" v-if="show"><slot /></div>' }
      }
    }
  })
const texts = (w: ReturnType<typeof mountArea>) => w.findAll('.see-area__item').map((i) => i.text())

describe('SeeArea (MP-WEIXIN)', () => {
  it('选择省份后更新后续列，确认返回选中码', async () => {
    const w = mountArea()
    const beijing = w.findAll('.see-area__item').find((n) => n.text().includes('北京市'))
    await beijing!.trigger('tap')
    expect(w.text()).toContain('朝阳区')
    await w.find('.see-area__confirm').trigger('tap')
    expect((w.emitted('onConfirm')?.[0]?.[0] as { codes: string[] }).codes).toEqual(['11', '1101', '110105'])
    expect(w.emitted('update:show')?.[0]).toEqual([false])
  })

  it('取消触发 onCancel 并关闭', async () => {
    const w = mountArea()
    await w.find('.see-area__cancel').trigger('tap')
    expect(w.emitted('onCancel')).toBeTruthy()
    expect(w.emitted('update:show')?.[0]).toEqual([false])
  })

  it('工具栏按钮可聚焦，每列选项使用 roving tabindex', () => {
    const w = mountArea()
    expect(w.find('.see-area__cancel').attributes('tabindex')).toBe('0')
    expect(w.find('.see-area__confirm').attributes('tabindex')).toBe('0')
    expect(w.findAll('.see-area__item').map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '0', '0', '-1'])
  })

  it('options 非数组、含 null 选项或 children 非数组时安全渲染', () => {
    expect(texts(mountArea({ options: 'x' }))).toEqual(['-', '-', '-'])
    expect(texts(mountArea({ options: null }))).toEqual(['-', '-', '-'])
    expect(texts(mountArea({ options: [null, ...tree] }))).toEqual(['浙江省', '北京市', '杭州市', '西湖区', '余杭区'])
    expect(texts(mountArea({ options: [{ text: 'a', value: 1, children: 'x' }] }))).toEqual(['a', '-', '-'])
  })

  it('areaList 非对象时回退到 options，modelValue 非数组时按未选择处理', () => {
    expect(texts(mountArea({ areaList: 'x' }))).toEqual(['浙江省', '北京市', '杭州市', '西湖区', '余杭区'])
    expect(texts(mountArea({ modelValue: '33' }))).toEqual(['浙江省', '北京市', '杭州市', '西湖区', '余杭区'])
  })

  it('columnsNum 非法、越界或为小数时归一化', () => {
    expect(mountArea({ columnsNum: NaN }).findAll('.see-area__column')).toHaveLength(3)
    expect(mountArea({ columnsNum: 0 }).findAll('.see-area__column')).toHaveLength(2)
    expect(mountArea({ columnsNum: 5 }).findAll('.see-area__column')).toHaveLength(3)
    expect(mountArea({ columnsNum: 2.5 }).findAll('.see-area__column')).toHaveLength(2)
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mountArea()
    w.findAll('.see-area__item')[1].element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(w.emitted('onChange')).toBeUndefined()
    w.find('.see-area').element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(w.emitted('onCancel')).toBeUndefined()
  })
})
