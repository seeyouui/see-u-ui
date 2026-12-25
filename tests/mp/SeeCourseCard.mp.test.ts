import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCourseCard from '../../uni_modules/see-u-ui/components/see-course-card/see-course-card.vue'

describe('SeeCourseCard (MP-WEIXIN)', () => {
  it('renders learning course with continue button and progress', async () => {
    const wrapper = mount(SeeCourseCard, {
      props: {
        title: 'MP Vue 3 课程',
        courseCode: 'CRS1',
        instructor: '张老师',
        category: '前端开发',
        schedule: '下次上课 12-28 19:30',
        completedLessons: 6,
        totalLessons: 24,
        status: 'learning'
      }
    })
    expect((wrapper.vm as any).status).toBe('learning')
    expect((wrapper.vm as any).progress).toBe(25)
    expect(wrapper.find('.see-course-card__status').text()).toBe('学习中')
    expect(wrapper.find('.see-course-card__no').text()).toBe('课程编号 CRS1')
    expect(wrapper.find('.see-course-card__lessons').text()).toBe('6 / 24 课时')
    expect(wrapper.find('.see-course-card__percent').text()).toBe('25%')
    const buttons = wrapper.findAll('.see-course-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['继续学习'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onContinue')).toEqual([['learning']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'notStarted', completedLessons: 0 })
    expect(wrapper.find('.see-course-card__status').text()).toBe('未开始')
    expect(wrapper.findAll('.see-course-card__button').map((b) => b.text())).toEqual(['开始学习'])
    await wrapper.find('.see-course-card__button').trigger('tap')
    expect(wrapper.emitted('onStart')).toEqual([['notStarted']])
    wrapper.unmount()
  })

  it('shows review and certificate when completed, renew when expired, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeCourseCard, {
      props: { title: 'MP TypeScript 课程', courseCode: 'CRS2', completedLessons: 18, totalLessons: 18, status: 'completed' }
    })
    expect(wrapper.find('.see-course-card__status').text()).toBe('已完成')
    expect(wrapper.find('.see-course-card__percent').text()).toBe('100%')
    let buttons = wrapper.findAll('.see-course-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['复习', '查看证书'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReview')).toEqual([['completed']])
    expect(wrapper.emitted('onCertificate')).toEqual([['completed']])
    await wrapper.setProps({ status: 'expired' })
    expect(wrapper.find('.see-course-card__status').text()).toBe('已过期')
    buttons = wrapper.findAll('.see-course-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '续费'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['expired']])
    expect(wrapper.emitted('onRenew')).toEqual([['expired']])
    await wrapper.find('.see-course-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['CRS2']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.findAll('.see-course-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onRenew')).toHaveLength(1)
    expect(wrapper.find('.see-course-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
