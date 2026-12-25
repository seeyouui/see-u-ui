import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeExamCard from '../../uni_modules/see-u-ui/components/see-exam-card/see-exam-card.vue'

describe('SeeExamCard (MP-WEIXIN)', () => {
  it('renders upcoming exam with detail and remind buttons and switches statuses', async () => {
    const wrapper = mount(SeeExamCard, {
      props: {
        title: 'MP 前端开发工程师认证',
        subject: '前端开发',
        examCode: 'EX20261226001',
        startTime: '2026-12-26 09:00',
        endTime: '2026-12-26 11:00',
        duration: 120,
        questionCount: 100,
        passScore: 60,
        status: 'upcoming'
      }
    })
    expect((wrapper.vm as any).status).toBe('upcoming')
    expect(wrapper.find('.see-exam-card__status').text()).toBe('未开始')
    expect(wrapper.find('.see-exam-card__no').text()).toBe('考试编号 EX20261226001')
    expect(wrapper.find('.see-exam-card__duration .see-exam-card__meta-text').text()).toBe('120 分钟')
    expect(wrapper.find('.see-exam-card__questions .see-exam-card__meta-text').text()).toBe('100 题')
    let buttons = wrapper.findAll('.see-exam-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '提醒我'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['upcoming']])
    expect(wrapper.emitted('onRemind')).toEqual([['upcoming']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'ongoing' })
    expect(wrapper.find('.see-exam-card__status').text()).toBe('进行中')
    buttons = wrapper.findAll('.see-exam-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['进入考试'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onEnter')).toEqual([['ongoing']])
    await wrapper.setProps({ status: 'grading' })
    expect(wrapper.find('.see-exam-card__status').text()).toBe('阅卷中')
    expect(wrapper.findAll('.see-exam-card__button').map((b) => b.text())).toEqual(['查看详情'])
    wrapper.unmount()
  })

  it('renders passed, failed and missed exams with report and retake buttons', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeExamCard, {
      props: { title: 'MP 安全生产知识考核', examCode: 'EX20261220002', score: 88, passScore: 60, status: 'passed' }
    })
    expect(wrapper.find('.see-exam-card__status').text()).toBe('已通过')
    expect(wrapper.find('.see-exam-card__score-text').text()).toBe('88')
    let buttons = wrapper.findAll('.see-exam-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看报告'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onReport')).toEqual([['passed']])
    await wrapper.setProps({ status: 'failed', score: '52.5' })
    expect(wrapper.find('.see-exam-card__status').text()).toBe('未通过')
    expect(wrapper.find('.see-exam-card__score-text').text()).toBe('52.5')
    buttons = wrapper.findAll('.see-exam-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看报告', '重新考试'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReport')).toEqual([['passed'], ['failed']])
    expect(wrapper.emitted('onRetake')).toEqual([['failed']])
    await wrapper.setProps({ status: 'missed' })
    expect(wrapper.find('.see-exam-card__status').text()).toBe('缺考')
    buttons = wrapper.findAll('.see-exam-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '重新考试'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onRetake')).toEqual([['failed'], ['missed']])
    await wrapper.find('.see-exam-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['EX20261220002']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.findAll('.see-exam-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onRetake')).toHaveLength(2)
    expect(wrapper.find('.see-exam-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
