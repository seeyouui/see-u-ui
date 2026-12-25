import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeClinicCard from '../../uni_modules/see-u-ui/components/see-clinic-card/see-clinic-card.vue'

const base = {
  hospital: '市第一人民医院',
  department: '心血管内科',
  doctorName: '王医生',
  doctorTitle: '主任医师',
  queueNo: 'A012',
  patientName: '张三',
  appointmentTime: '2026-12-26 09:30',
  room: '门诊楼 3F 305',
  fee: 25,
  status: 'booked' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

const buttonsOf = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.see-clinic-card__button-text').map((n) => n.text())

describe('SeeClinicCard', () => {
  it('renders hospital, department, doctor, queue number, patient, time, room and fee', () => {
    const wrapper = mount(SeeClinicCard, { props: base })
    expect(wrapper.find('.see-clinic-card__hospital').text()).toBe('市第一人民医院')
    expect(wrapper.find('.see-clinic-card__department').text()).toBe('心血管内科')
    expect(wrapper.find('.see-clinic-card__doctor-name').text()).toBe('王医生')
    expect(wrapper.find('.see-clinic-card__doctor-title').text()).toBe('主任医师')
    expect(wrapper.find('.see-clinic-card__no').text()).toBe('Queue number A012')
    expect(wrapper.find('.see-clinic-card__patient .see-clinic-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-clinic-card__time .see-clinic-card__meta-text').text()).toBe('2026-12-26 09:30')
    expect(wrapper.find('.see-clinic-card__room .see-clinic-card__meta-text').text()).toBe('门诊楼 3F 305')
    expect(wrapper.find('.see-clinic-card__fee-text').text()).toBe('¥25.00')
    expect(wrapper.classes()).toContain('see-clinic-card--booked')
    expect(wrapper.find('.see-clinic-card__status').text()).toBe('Booked')
    expect(buttonsOf(wrapper)).toEqual(['Cancel', 'Check in'])
    expect((wrapper.vm as any).status).toBe('booked')
  })

  it('formats fee and hides optional fields', () => {
    const str = mount(SeeClinicCard, { props: { ...base, fee: '12.5' } })
    expect(str.find('.see-clinic-card__fee-text').text()).toBe('¥12.50')
    const dollar = mount(SeeClinicCard, { props: { ...base, fee: '12.5', currency: '$' } })
    expect(dollar.find('.see-clinic-card__fee-text').text()).toBe('$12.50')
    const text = mount(SeeClinicCard, { props: { ...base, fee: '医保结算' } })
    expect(text.find('.see-clinic-card__fee-text').text()).toBe('医保结算')
    const zero = mount(SeeClinicCard, { props: { ...base, fee: 0 } })
    expect(zero.find('.see-clinic-card__fee-text').text()).toBe('¥0.00')
    for (const fee of ['', -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const bad = mount(SeeClinicCard, { props: { ...base, fee } })
      expect(bad.find('.see-clinic-card__fee').exists()).toBe(false)
    }
    const empty = mount(SeeClinicCard, { props: { hospital: '医院' } })
    expect(empty.find('.see-clinic-card__department').exists()).toBe(false)
    expect(empty.find('.see-clinic-card__no-row').exists()).toBe(false)
    expect(empty.find('.see-clinic-card__doctor').exists()).toBe(false)
    expect(empty.find('.see-clinic-card__patient').exists()).toBe(false)
    expect(empty.find('.see-clinic-card__time-row').exists()).toBe(false)
    expect(empty.find('.see-clinic-card__fee').exists()).toBe(false)
    const titleOnly = mount(SeeClinicCard, { props: { hospital: '医院', doctorTitle: '主治医师' } })
    expect(titleOnly.find('.see-clinic-card__doctor').exists()).toBe(true)
    expect(titleOnly.find('.see-clinic-card__doctor-name').exists()).toBe(false)
    const roomOnly = mount(SeeClinicCard, { props: { hospital: '医院', room: '2F 201' } })
    expect(roomOnly.find('.see-clinic-card__time-row').exists()).toBe(true)
    expect(roomOnly.find('.see-clinic-card__time').exists()).toBe(false)
    const invalid = mount(SeeClinicCard, { props: { hospital: '医院', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-clinic-card--booked')
    expect((invalid.vm as any).status).toBe('booked')
  })

  it('copies queue number and emits onCopy on success only', async () => {
    const wrapper = mount(SeeClinicCard, { props: base })
    await wrapper.find('.see-clinic-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('A012')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['A012']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeClinicCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-clinic-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeClinicCard, { props: { ...base, copyText: '复制号码' } })
    expect(custom.find('.see-clinic-card__copy-text').text()).toBe('复制号码')
  })

  it('booked shows cancel and check-in; card tap emits onClick', async () => {
    const wrapper = mount(SeeClinicCard, { props: base })
    const buttons = wrapper.findAll('.see-clinic-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([['booked']])
    expect(wrapper.emitted('onCheckIn')).toEqual([['booked']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.cancel()
    vm.checkIn()
    vm.viewQueue()
    vm.report()
    vm.rebook()
    expect(wrapper.emitted('onCancel')).toHaveLength(2)
    expect(wrapper.emitted('onCheckIn')).toHaveLength(2)
    expect(wrapper.emitted('onViewQueue')).toBeUndefined()
    expect(wrapper.emitted('onReport')).toBeUndefined()
    expect(wrapper.emitted('onRebook')).toBeUndefined()
    const custom = mount(SeeClinicCard, { props: { ...base, cancelText: '取消', checkInText: '到院签到' } })
    expect(buttonsOf(custom)).toEqual(['取消', '到院签到'])
  })

  it('waiting shows view queue and inProgress shows detail', async () => {
    const waiting = mount(SeeClinicCard, { props: { ...base, status: 'waiting' } })
    expect(waiting.classes()).toContain('see-clinic-card--waiting')
    expect(waiting.find('.see-clinic-card__status').text()).toBe('Waiting')
    expect(buttonsOf(waiting)).toEqual(['View queue'])
    await waiting.find('.see-clinic-card__button').trigger('tap')
    expect(waiting.emitted('onViewQueue')).toEqual([['waiting']])
    expect(waiting.emitted('onClick')).toBeUndefined()
    let vm = waiting.vm as any
    vm.viewQueue()
    vm.checkIn()
    vm.cancel()
    expect(waiting.emitted('onViewQueue')).toHaveLength(2)
    expect(waiting.emitted('onCheckIn')).toBeUndefined()
    expect(waiting.emitted('onCancel')).toBeUndefined()
    const customQueue = mount(SeeClinicCard, { props: { ...base, status: 'waiting', viewQueueText: '排队' } })
    expect(buttonsOf(customQueue)).toEqual(['排队'])

    const progress = mount(SeeClinicCard, { props: { ...base, status: 'inProgress' } })
    expect(progress.classes()).toContain('see-clinic-card--inProgress')
    expect(progress.find('.see-clinic-card__status').text()).toBe('In progress')
    expect(buttonsOf(progress)).toEqual(['View details'])
    await progress.find('.see-clinic-card__button').trigger('tap')
    expect(progress.emitted('onDetail')).toEqual([['inProgress']])
    expect(progress.emitted('onClick')).toBeUndefined()
    vm = progress.vm as any
    vm.viewQueue()
    vm.rebook()
    vm.report()
    expect(progress.emitted('onViewQueue')).toBeUndefined()
    expect(progress.emitted('onRebook')).toBeUndefined()
    expect(progress.emitted('onReport')).toBeUndefined()
  })

  it('completed shows rebook and report; canceled and missed show detail and rebook', async () => {
    const completed = mount(SeeClinicCard, { props: { ...base, status: 'completed' } })
    expect(completed.classes()).toContain('see-clinic-card--completed')
    expect(completed.find('.see-clinic-card__status').text()).toBe('Completed')
    let buttons = completed.findAll('.see-clinic-card__button')
    expect(buttonsOf(completed)).toEqual(['Rebook', 'View report'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(completed.emitted('onRebook')).toEqual([['completed']])
    expect(completed.emitted('onReport')).toEqual([['completed']])
    expect(completed.emitted('onClick')).toBeUndefined()
    expect(completed.emitted('onDetail')).toBeUndefined()
    let vm = completed.vm as any
    vm.rebook()
    vm.report()
    vm.checkIn()
    expect(completed.emitted('onRebook')).toHaveLength(2)
    expect(completed.emitted('onReport')).toHaveLength(2)
    expect(completed.emitted('onCheckIn')).toBeUndefined()
    const custom = mount(SeeClinicCard, { props: { ...base, status: 'completed', rebookText: '再约', reportText: '报告' } })
    expect(buttonsOf(custom)).toEqual(['再约', '报告'])

    for (const status of ['canceled', 'missed'] as const) {
      const wrapper = mount(SeeClinicCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-clinic-card--' + status)
      expect(wrapper.find('.see-clinic-card__status').text()).toBe(status === 'canceled' ? 'Canceled' : 'Missed')
      buttons = wrapper.findAll('.see-clinic-card__button')
      expect(buttonsOf(wrapper)).toEqual(['View details', 'Rebook'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(wrapper.emitted('onDetail')).toEqual([[status]])
      expect(wrapper.emitted('onRebook')).toEqual([[status]])
      expect(wrapper.emitted('onClick')).toBeUndefined()
      vm = wrapper.vm as any
      vm.rebook()
      vm.report()
      vm.viewQueue()
      expect(wrapper.emitted('onRebook')).toHaveLength(2)
      expect(wrapper.emitted('onReport')).toBeUndefined()
      expect(wrapper.emitted('onViewQueue')).toBeUndefined()
    }
    const customDetail = mount(SeeClinicCard, { props: { ...base, status: 'missed', detailText: '详情' } })
    expect(buttonsOf(customDetail)).toEqual(['详情', 'Rebook'])
    const hidden = mount(SeeClinicCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-clinic-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeClinicCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-clinic-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    for (const b of wrapper.findAll('.see-clinic-card__button')) await b.trigger('tap')
    const vm = wrapper.vm as any
    vm.cancel()
    vm.checkIn()
    vm.copy()
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    expect(wrapper.emitted('onCheckIn')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-clinic-card__copy').exists()).toBe(false)
    const cases: Array<[string, string[]]> = [
      ['waiting', ['viewQueue']],
      ['completed', ['rebook', 'report']],
      ['canceled', ['rebook']],
      ['missed', ['rebook']]
    ]
    for (const [status, methods] of cases) {
      const w = mount(SeeClinicCard, { props: { ...base, status: status as any, isDisabled: true } })
      for (const b of w.findAll('.see-clinic-card__button')) await b.trigger('tap')
      for (const m of methods) (w.vm as any)[m]()
      for (const ev of ['onViewQueue', 'onRebook', 'onReport', 'onDetail']) expect(w.emitted(ev)).toBeUndefined()
    }
    const progress = mount(SeeClinicCard, { props: { ...base, status: 'inProgress', isDisabled: true } })
    await progress.find('.see-clinic-card__button').trigger('tap')
    expect(progress.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeClinicCard, { props: { ...base, ariaLabel: '我的挂号' } })
    expect(aria.attributes('aria-label')).toBe('我的挂号')
    const auto = mount(SeeClinicCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Clinic 市第一人民医院 心血管内科 A012 Booked')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-clinic-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-clinic-card__copy').attributes('role')).toBe('button')
  })
})
