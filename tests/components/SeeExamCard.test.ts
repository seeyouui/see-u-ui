import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeExamCard from '../../uni_modules/see-u-ui/components/see-exam-card/see-exam-card.vue'

const base = {
  title: '前端开发工程师认证',
  subject: '前端开发',
  examCode: 'EX20261226001',
  startTime: '2026-12-26 09:00',
  endTime: '2026-12-26 11:00',
  duration: 120,
  questionCount: 100,
  passScore: 60,
  status: 'upcoming' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

const buttonsOf = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.see-exam-card__button-text').map((n) => n.text())

describe('SeeExamCard', () => {
  it('renders title, subject, code, times, duration, question count and pass score', () => {
    const wrapper = mount(SeeExamCard, { props: base })
    expect(wrapper.find('.see-exam-card__title').text()).toBe('前端开发工程师认证')
    expect(wrapper.find('.see-exam-card__subject').text()).toBe('前端开发')
    expect(wrapper.find('.see-exam-card__no').text()).toBe('Exam code EX20261226001')
    expect(wrapper.find('.see-exam-card__start .see-exam-card__meta-text').text()).toBe('2026-12-26 09:00')
    expect(wrapper.find('.see-exam-card__end .see-exam-card__meta-text').text()).toBe('2026-12-26 11:00')
    expect(wrapper.find('.see-exam-card__duration .see-exam-card__meta-text').text()).toBe('120 min')
    expect(wrapper.find('.see-exam-card__questions .see-exam-card__meta-text').text()).toBe('100 questions')
    expect(wrapper.find('.see-exam-card__score').exists()).toBe(false)
    expect(wrapper.find('.see-exam-card__pass-score .see-exam-card__meta-text').text()).toBe('60')
    expect(wrapper.classes()).toContain('see-exam-card--upcoming')
    expect(wrapper.find('.see-exam-card__status').text()).toBe('Upcoming')
    expect(buttonsOf(wrapper)).toEqual(['View details', 'Remind me'])
    expect((wrapper.vm as any).status).toBe('upcoming')
  })

  it('formats duration, question count and scores and hides optional fields', () => {
    const str = mount(SeeExamCard, { props: { ...base, duration: '90', questionCount: '45.9', score: '52.5' } })
    expect(str.find('.see-exam-card__duration .see-exam-card__meta-text').text()).toBe('90 min')
    expect(str.find('.see-exam-card__questions .see-exam-card__meta-text').text()).toBe('45 questions')
    expect(str.find('.see-exam-card__score-text').text()).toBe('52.5')
    const text = mount(SeeExamCard, { props: { ...base, duration: '不限时', questionCount: '若干', score: '优秀' } })
    expect(text.find('.see-exam-card__duration .see-exam-card__meta-text').text()).toBe('不限时')
    expect(text.find('.see-exam-card__questions .see-exam-card__meta-text').text()).toBe('若干')
    expect(text.find('.see-exam-card__score-text').text()).toBe('优秀')
    const zero = mount(SeeExamCard, { props: { ...base, score: 0, duration: 0 } })
    expect(zero.find('.see-exam-card__score-text').text()).toBe('0')
    expect(zero.find('.see-exam-card__duration .see-exam-card__meta-text').text()).toBe('0 min')
    for (const bad of ['', -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const w = mount(SeeExamCard, { props: { ...base, duration: bad, questionCount: bad, score: bad, passScore: bad } })
      expect(w.find('.see-exam-card__info-row').exists()).toBe(false)
      expect(w.find('.see-exam-card__score-row').exists()).toBe(false)
    }
    const empty = mount(SeeExamCard, { props: { title: '考试' } })
    expect(empty.find('.see-exam-card__subject').exists()).toBe(false)
    expect(empty.find('.see-exam-card__no-row').exists()).toBe(false)
    expect(empty.find('.see-exam-card__time-row').exists()).toBe(false)
    expect(empty.find('.see-exam-card__info-row').exists()).toBe(false)
    expect(empty.find('.see-exam-card__score-row').exists()).toBe(false)
    const endOnly = mount(SeeExamCard, { props: { title: '考试', endTime: '11:00' } })
    expect(endOnly.find('.see-exam-card__time-row').exists()).toBe(true)
    expect(endOnly.find('.see-exam-card__start').exists()).toBe(false)
    const questionsOnly = mount(SeeExamCard, { props: { title: '考试', questionCount: 10 } })
    expect(questionsOnly.find('.see-exam-card__info-row').exists()).toBe(true)
    expect(questionsOnly.find('.see-exam-card__duration').exists()).toBe(false)
    const invalid = mount(SeeExamCard, { props: { title: '考试', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-exam-card--upcoming')
    expect((invalid.vm as any).status).toBe('upcoming')
  })

  it('copies exam code and emits onCopy on success only', async () => {
    const wrapper = mount(SeeExamCard, { props: base })
    await wrapper.find('.see-exam-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('EX20261226001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['EX20261226001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeExamCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-exam-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeExamCard, { props: { ...base, copyText: '复制编号' } })
    expect(custom.find('.see-exam-card__copy-text').text()).toBe('复制编号')
  })

  it('upcoming shows detail and remind; card tap emits onClick', async () => {
    const wrapper = mount(SeeExamCard, { props: base })
    const buttons = wrapper.findAll('.see-exam-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['upcoming']])
    expect(wrapper.emitted('onRemind')).toEqual([['upcoming']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.remind()
    vm.detail()
    vm.enter()
    vm.report()
    vm.retake()
    expect(wrapper.emitted('onRemind')).toHaveLength(2)
    expect(wrapper.emitted('onDetail')).toHaveLength(2)
    expect(wrapper.emitted('onEnter')).toBeUndefined()
    expect(wrapper.emitted('onReport')).toBeUndefined()
    expect(wrapper.emitted('onRetake')).toBeUndefined()
    const custom = mount(SeeExamCard, { props: { ...base, detailText: '详情', remindText: '提醒' } })
    expect(buttonsOf(custom)).toEqual(['详情', '提醒'])
  })

  it('ongoing shows enter; passed shows report; grading shows detail', async () => {
    const ongoing = mount(SeeExamCard, { props: { ...base, status: 'ongoing' } })
    expect(ongoing.classes()).toContain('see-exam-card--ongoing')
    expect(ongoing.find('.see-exam-card__status').text()).toBe('Ongoing')
    expect(buttonsOf(ongoing)).toEqual(['Enter exam'])
    await ongoing.find('.see-exam-card__button').trigger('tap')
    expect(ongoing.emitted('onEnter')).toEqual([['ongoing']])
    expect(ongoing.emitted('onClick')).toBeUndefined()
    let vm = ongoing.vm as any
    vm.enter()
    vm.remind()
    vm.detail()
    expect(ongoing.emitted('onEnter')).toHaveLength(2)
    expect(ongoing.emitted('onRemind')).toBeUndefined()
    expect(ongoing.emitted('onDetail')).toBeUndefined()
    const customEnter = mount(SeeExamCard, { props: { ...base, status: 'ongoing', enterText: '开始答题' } })
    expect(buttonsOf(customEnter)).toEqual(['开始答题'])

    const passed = mount(SeeExamCard, { props: { ...base, status: 'passed', score: 88 } })
    expect(passed.classes()).toContain('see-exam-card--passed')
    expect(passed.find('.see-exam-card__status').text()).toBe('Passed')
    expect(passed.find('.see-exam-card__score-text').text()).toBe('88')
    expect(buttonsOf(passed)).toEqual(['View report'])
    await passed.find('.see-exam-card__button').trigger('tap')
    expect(passed.emitted('onReport')).toEqual([['passed']])
    expect(passed.emitted('onClick')).toBeUndefined()
    vm = passed.vm as any
    vm.report()
    vm.retake()
    vm.enter()
    expect(passed.emitted('onReport')).toHaveLength(2)
    expect(passed.emitted('onRetake')).toBeUndefined()
    expect(passed.emitted('onEnter')).toBeUndefined()

    const grading = mount(SeeExamCard, { props: { ...base, status: 'grading' } })
    expect(grading.classes()).toContain('see-exam-card--grading')
    expect(grading.find('.see-exam-card__status').text()).toBe('Grading')
    expect(buttonsOf(grading)).toEqual(['View details'])
    await grading.find('.see-exam-card__button').trigger('tap')
    expect(grading.emitted('onDetail')).toEqual([['grading']])
    expect(grading.emitted('onClick')).toBeUndefined()
    vm = grading.vm as any
    vm.detail()
    vm.report()
    vm.retake()
    expect(grading.emitted('onDetail')).toHaveLength(2)
    expect(grading.emitted('onReport')).toBeUndefined()
    expect(grading.emitted('onRetake')).toBeUndefined()
  })

  it('failed shows report and retake; missed shows detail and retake', async () => {
    const failed = mount(SeeExamCard, { props: { ...base, status: 'failed', score: 52 } })
    expect(failed.classes()).toContain('see-exam-card--failed')
    expect(failed.find('.see-exam-card__status').text()).toBe('Failed')
    let buttons = failed.findAll('.see-exam-card__button')
    expect(buttonsOf(failed)).toEqual(['View report', 'Retake'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(failed.emitted('onReport')).toEqual([['failed']])
    expect(failed.emitted('onRetake')).toEqual([['failed']])
    expect(failed.emitted('onDetail')).toBeUndefined()
    expect(failed.emitted('onClick')).toBeUndefined()
    let vm = failed.vm as any
    vm.report()
    vm.retake()
    vm.detail()
    expect(failed.emitted('onReport')).toHaveLength(2)
    expect(failed.emitted('onRetake')).toHaveLength(2)
    expect(failed.emitted('onDetail')).toBeUndefined()

    const missed = mount(SeeExamCard, { props: { ...base, status: 'missed' } })
    expect(missed.classes()).toContain('see-exam-card--missed')
    expect(missed.find('.see-exam-card__status').text()).toBe('Missed')
    buttons = missed.findAll('.see-exam-card__button')
    expect(buttonsOf(missed)).toEqual(['View details', 'Retake'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(missed.emitted('onDetail')).toEqual([['missed']])
    expect(missed.emitted('onRetake')).toEqual([['missed']])
    expect(missed.emitted('onReport')).toBeUndefined()
    expect(missed.emitted('onClick')).toBeUndefined()
    vm = missed.vm as any
    vm.retake()
    vm.report()
    vm.remind()
    expect(missed.emitted('onRetake')).toHaveLength(2)
    expect(missed.emitted('onReport')).toBeUndefined()
    expect(missed.emitted('onRemind')).toBeUndefined()
    const custom = mount(SeeExamCard, { props: { ...base, status: 'failed', reportText: '报告', retakeText: '补考' } })
    expect(buttonsOf(custom)).toEqual(['报告', '补考'])
    const hidden = mount(SeeExamCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-exam-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeExamCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-exam-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    for (const b of wrapper.findAll('.see-exam-card__button')) await b.trigger('tap')
    const vm = wrapper.vm as any
    vm.remind()
    vm.detail()
    vm.copy()
    expect(wrapper.emitted('onRemind')).toBeUndefined()
    expect(wrapper.emitted('onDetail')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-exam-card__copy').exists()).toBe(false)
    const cases: Array<[string, string[]]> = [
      ['ongoing', ['enter']],
      ['passed', ['report']],
      ['grading', ['detail']],
      ['failed', ['report', 'retake']],
      ['missed', ['detail', 'retake']]
    ]
    for (const [status, methods] of cases) {
      const w = mount(SeeExamCard, { props: { ...base, status: status as any, isDisabled: true } })
      for (const b of w.findAll('.see-exam-card__button')) await b.trigger('tap')
      for (const m of methods) (w.vm as any)[m]()
      for (const ev of ['onEnter', 'onReport', 'onDetail', 'onRetake', 'onRemind']) expect(w.emitted(ev)).toBeUndefined()
    }
    const aria = mount(SeeExamCard, { props: { ...base, ariaLabel: '我的考试' } })
    expect(aria.attributes('aria-label')).toBe('我的考试')
    const auto = mount(SeeExamCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Exam 前端开发工程师认证 EX20261226001 Upcoming')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-exam-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-exam-card__copy').attributes('role')).toBe('button')
  })
})
