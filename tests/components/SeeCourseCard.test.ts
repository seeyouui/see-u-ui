import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCourseCard from '../../uni_modules/see-u-ui/components/see-course-card/see-course-card.vue'

const base = {
  title: 'Vue 3 从入门到实战',
  courseCode: 'CRS-2026-001',
  instructor: '张老师',
  category: '前端开发',
  schedule: '下次上课 12-28 19:30',
  completedLessons: 6,
  totalLessons: 24,
  status: 'learning' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeCourseCard', () => {
  it('renders title, course code, instructor, category, schedule and progress', () => {
    const wrapper = mount(SeeCourseCard, { props: base })
    expect(wrapper.find('.see-course-card__title').text()).toBe('Vue 3 从入门到实战')
    expect(wrapper.find('.see-course-card__no').text()).toBe('Course code CRS-2026-001')
    expect(wrapper.find('.see-course-card__instructor .see-course-card__meta-text').text()).toBe('张老师')
    expect(wrapper.find('.see-course-card__category').text()).toBe('前端开发')
    expect(wrapper.find('.see-course-card__schedule .see-course-card__meta-text').text()).toBe('下次上课 12-28 19:30')
    expect(wrapper.find('.see-course-card__lessons').text()).toBe('6 / 24 lessons')
    expect(wrapper.find('.see-course-card__percent').text()).toBe('25%')
    expect(wrapper.find('.see-course-card__progress-fill').attributes('style')).toContain('width: 25%')
    expect(wrapper.find('.see-course-card__progress-bar').attributes('aria-valuenow')).toBe('25')
    expect(wrapper.classes()).toContain('see-course-card--learning')
    expect(wrapper.find('.see-course-card__status').text()).toBe('Learning')
    expect(wrapper.findAll('.see-course-card__button-text').map((n) => n.text())).toEqual(['Continue'])
    expect((wrapper.vm as any).status).toBe('learning')
    expect((wrapper.vm as any).progress).toBe(25)
  })

  it('computes, clamps and hides progress and optional fields', () => {
    const str = mount(SeeCourseCard, { props: { ...base, completedLessons: '8', totalLessons: '24' } })
    expect(str.find('.see-course-card__percent').text()).toBe('33%')
    const over = mount(SeeCourseCard, { props: { ...base, completedLessons: 30 } })
    expect(over.find('.see-course-card__lessons').text()).toBe('24 / 24 lessons')
    expect(over.find('.see-course-card__percent').text()).toBe('100%')
    for (const completedLessons of [-3, Number.NaN, 'abc', '']) {
      const bad = mount(SeeCourseCard, { props: { ...base, completedLessons } })
      expect(bad.find('.see-course-card__lessons').text()).toBe('0 / 24 lessons')
      expect(bad.find('.see-course-card__percent').text()).toBe('0%')
    }
    for (const totalLessons of ['', 0, -1, Number.NaN, Number.POSITIVE_INFINITY, 'abc']) {
      const bad = mount(SeeCourseCard, { props: { ...base, totalLessons } })
      expect(bad.find('.see-course-card__progress').exists()).toBe(false)
      expect((bad.vm as any).progress).toBe(0)
    }
    const hidden = mount(SeeCourseCard, { props: { ...base, isShowProgress: false } })
    expect(hidden.find('.see-course-card__progress').exists()).toBe(false)
    const wrapper = mount(SeeCourseCard, { props: { title: '课程' } })
    expect(wrapper.find('.see-course-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-course-card__info').exists()).toBe(false)
    expect(wrapper.find('.see-course-card__schedule').exists()).toBe(false)
    expect(wrapper.find('.see-course-card__progress').exists()).toBe(false)
    const categoryOnly = mount(SeeCourseCard, { props: { title: '课程', category: '设计' } })
    expect(categoryOnly.find('.see-course-card__info').exists()).toBe(true)
    expect(categoryOnly.find('.see-course-card__instructor').exists()).toBe(false)
    const invalid = mount(SeeCourseCard, { props: { title: '课程', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-course-card--notStarted')
    expect((invalid.vm as any).status).toBe('notStarted')
  })

  it('copies course code and emits onCopy on success only', async () => {
    const wrapper = mount(SeeCourseCard, { props: base })
    await wrapper.find('.see-course-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('CRS-2026-001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['CRS-2026-001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeCourseCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-course-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeCourseCard, { props: { ...base, copyText: '复制编号' } })
    expect(custom.find('.see-course-card__copy-text').text()).toBe('复制编号')
  })

  it('notStarted shows start and learning shows continue; card tap emits onClick', async () => {
    const notStarted = mount(SeeCourseCard, { props: { ...base, completedLessons: 0, status: 'notStarted' } })
    expect(notStarted.find('.see-course-card__status').text()).toBe('Not started')
    let buttons = notStarted.findAll('.see-course-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Start'])
    await buttons[0].trigger('tap')
    expect(notStarted.emitted('onStart')).toEqual([['notStarted']])
    expect(notStarted.emitted('onClick')).toBeUndefined()
    await notStarted.trigger('tap')
    expect(notStarted.emitted('onClick')).toHaveLength(1)
    let vm = notStarted.vm as any
    vm.start()
    vm.continue()
    expect(notStarted.emitted('onStart')).toHaveLength(2)
    expect(notStarted.emitted('onContinue')).toBeUndefined()
    const custom = mount(SeeCourseCard, { props: { ...base, status: 'notStarted', startText: '开始' } })
    expect(custom.find('.see-course-card__button-text').text()).toBe('开始')

    const learning = mount(SeeCourseCard, { props: base })
    buttons = learning.findAll('.see-course-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Continue'])
    await buttons[0].trigger('tap')
    expect(learning.emitted('onContinue')).toEqual([['learning']])
    expect(learning.emitted('onClick')).toBeUndefined()
    vm = learning.vm as any
    vm.continue()
    vm.start()
    vm.review()
    vm.certificate()
    vm.renew()
    expect(learning.emitted('onContinue')).toHaveLength(2)
    expect(learning.emitted('onStart')).toBeUndefined()
    expect(learning.emitted('onReview')).toBeUndefined()
    expect(learning.emitted('onCertificate')).toBeUndefined()
    expect(learning.emitted('onRenew')).toBeUndefined()
    const customContinue = mount(SeeCourseCard, { props: { ...base, continueText: '接着学' } })
    expect(customContinue.find('.see-course-card__button-text').text()).toBe('接着学')
  })

  it('completed shows review and certificate buttons', async () => {
    const wrapper = mount(SeeCourseCard, { props: { ...base, completedLessons: 24, status: 'completed' } })
    expect(wrapper.classes()).toContain('see-course-card--completed')
    expect(wrapper.find('.see-course-card__status').text()).toBe('Completed')
    expect(wrapper.find('.see-course-card__percent').text()).toBe('100%')
    const buttons = wrapper.findAll('.see-course-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Review', 'Certificate'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReview')).toEqual([['completed']])
    expect(wrapper.emitted('onCertificate')).toEqual([['completed']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.review()
    vm.certificate()
    vm.start()
    vm.continue()
    vm.renew()
    expect(wrapper.emitted('onReview')).toHaveLength(2)
    expect(wrapper.emitted('onCertificate')).toHaveLength(2)
    expect(wrapper.emitted('onStart')).toBeUndefined()
    expect(wrapper.emitted('onContinue')).toBeUndefined()
    expect(wrapper.emitted('onRenew')).toBeUndefined()
    const custom = mount(SeeCourseCard, { props: { ...base, status: 'completed', reviewText: '回顾', certificateText: '证书' } })
    expect(custom.findAll('.see-course-card__button-text').map((n) => n.text())).toEqual(['回顾', '证书'])
  })

  it('expired shows detail and renew buttons', async () => {
    const wrapper = mount(SeeCourseCard, { props: { ...base, status: 'expired' } })
    expect(wrapper.classes()).toContain('see-course-card--expired')
    expect(wrapper.find('.see-course-card__status').text()).toBe('Expired')
    const buttons = wrapper.findAll('.see-course-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['View details', 'Renew'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['expired']])
    expect(wrapper.emitted('onRenew')).toEqual([['expired']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.renew()
    vm.review()
    vm.continue()
    expect(wrapper.emitted('onRenew')).toHaveLength(2)
    expect(wrapper.emitted('onReview')).toBeUndefined()
    expect(wrapper.emitted('onContinue')).toBeUndefined()
    const custom = mount(SeeCourseCard, { props: { ...base, status: 'expired', detailText: '详情', renewText: '续期' } })
    expect(custom.findAll('.see-course-card__button-text').map((n) => n.text())).toEqual(['详情', '续期'])
    const hidden = mount(SeeCourseCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-course-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeCourseCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-course-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.find('.see-course-card__button').trigger('tap')
    const vm = wrapper.vm as any
    vm.continue()
    vm.copy()
    expect(wrapper.emitted('onContinue')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-course-card__copy').exists()).toBe(false)
    const notStarted = mount(SeeCourseCard, { props: { ...base, status: 'notStarted', isDisabled: true } })
    await notStarted.find('.see-course-card__button').trigger('tap')
    ;(notStarted.vm as any).start()
    expect(notStarted.emitted('onStart')).toBeUndefined()
    const completed = mount(SeeCourseCard, { props: { ...base, status: 'completed', isDisabled: true } })
    const doneButtons = completed.findAll('.see-course-card__button')
    await doneButtons[0].trigger('tap')
    await doneButtons[1].trigger('tap')
    ;(completed.vm as any).review()
    ;(completed.vm as any).certificate()
    expect(completed.emitted('onReview')).toBeUndefined()
    expect(completed.emitted('onCertificate')).toBeUndefined()
    const expired = mount(SeeCourseCard, { props: { ...base, status: 'expired', isDisabled: true } })
    const expiredButtons = expired.findAll('.see-course-card__button')
    await expiredButtons[0].trigger('tap')
    await expiredButtons[1].trigger('tap')
    ;(expired.vm as any).renew()
    expect(expired.emitted('onDetail')).toBeUndefined()
    expect(expired.emitted('onRenew')).toBeUndefined()
    const aria = mount(SeeCourseCard, { props: { ...base, ariaLabel: '我的课程' } })
    expect(aria.attributes('aria-label')).toBe('我的课程')
    const auto = mount(SeeCourseCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Course Vue 3 从入门到实战 CRS-2026-001 Learning')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-course-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-course-card__copy').attributes('role')).toBe('button')
    expect(auto.find('.see-course-card__progress-bar').attributes('role')).toBe('progressbar')
  })
})
