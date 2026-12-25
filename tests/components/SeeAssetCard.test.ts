import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAssetCard from '../../uni_modules/see-u-ui/components/see-asset-card/see-asset-card.vue'

const base = {
  name: 'MacBook Pro 14',
  assetCode: 'ZC202612250001',
  category: '电子设备',
  model: 'M4 Pro / 24GB',
  custodian: '张三',
  department: '研发部',
  location: '总部大楼 3F-A12',
  purchaseDate: '2026-03-18',
  value: 16999,
  status: 'inUse' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeAssetCard', () => {
  it('renders name, code, category, model, custodian, department, location, purchase date and value', () => {
    const wrapper = mount(SeeAssetCard, { props: base })
    expect(wrapper.find('.see-asset-card__name').text()).toBe('MacBook Pro 14')
    expect(wrapper.find('.see-asset-card__no').text()).toBe('Asset code ZC202612250001')
    expect(wrapper.find('.see-asset-card__category').text()).toBe('Category：电子设备')
    expect(wrapper.find('.see-asset-card__model').text()).toBe('Model：M4 Pro / 24GB')
    expect(wrapper.find('.see-asset-card__custodian .see-asset-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-asset-card__department .see-asset-card__meta-text').text()).toBe('研发部')
    expect(wrapper.find('.see-asset-card__location .see-asset-card__meta-text').text()).toBe('总部大楼 3F-A12')
    expect(wrapper.find('.see-asset-card__purchase-date .see-asset-card__meta-text').text()).toBe('2026-03-18')
    expect(wrapper.find('.see-asset-card__value-text').text()).toBe('¥16,999.00')
    expect(wrapper.classes()).toContain('see-asset-card--inUse')
    expect(wrapper.find('.see-asset-card__status').text()).toBe('In use')
    expect(wrapper.findAll('.see-asset-card__button-text').map((n) => n.text())).toEqual(['Repair', 'Return'])
    expect((wrapper.vm as any).status).toBe('inUse')
  })

  it('hides optional fields when empty and formats value variants', () => {
    const wrapper = mount(SeeAssetCard, { props: { name: '资产' } })
    expect(wrapper.find('.see-asset-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-asset-card__tags').exists()).toBe(false)
    expect(wrapper.find('.see-asset-card__custodian').exists()).toBe(false)
    expect(wrapper.find('.see-asset-card__department').exists()).toBe(false)
    expect(wrapper.find('.see-asset-card__location').exists()).toBe(false)
    expect(wrapper.find('.see-asset-card__purchase-date').exists()).toBe(false)
    expect(wrapper.find('.see-asset-card__value').exists()).toBe(false)
    const modelOnly = mount(SeeAssetCard, { props: { name: '资产', model: 'X1' } })
    expect(modelOnly.find('.see-asset-card__tags').exists()).toBe(true)
    expect(modelOnly.find('.see-asset-card__category').exists()).toBe(false)
    expect(modelOnly.find('.see-asset-card__model').text()).toBe('Model：X1')
    const str = mount(SeeAssetCard, { props: { name: '资产', value: '18,499' } })
    expect(str.find('.see-asset-card__value-text').text()).toBe('¥18,499.00')
    const usd = mount(SeeAssetCard, { props: { name: '资产', value: 1234.5, currency: '$' } })
    expect(usd.find('.see-asset-card__value-text').text()).toBe('$1,234.50')
    const text = mount(SeeAssetCard, { props: { name: '资产', value: '待评估' } })
    expect(text.find('.see-asset-card__value-text').text()).toBe('待评估')
    const zero = mount(SeeAssetCard, { props: { name: '资产', value: 0 } })
    expect(zero.find('.see-asset-card__value-text').text()).toBe('¥0.00')
    const invalid = mount(SeeAssetCard, { props: { name: '资产', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-asset-card--inUse')
    expect((invalid.vm as any).status).toBe('inUse')
  })

  it('copies asset code and emits onCopy on success only', async () => {
    const wrapper = mount(SeeAssetCard, { props: base })
    await wrapper.find('.see-asset-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('ZC202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['ZC202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeAssetCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-asset-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeAssetCard, { props: { ...base, copyText: '复制编码' } })
    expect(custom.find('.see-asset-card__copy-text').text()).toBe('复制编码')
  })

  it('in use and lent out show repair and return buttons with status; card tap emits onClick', async () => {
    for (const status of ['inUse', 'lentOut'] as const) {
      const w = mount(SeeAssetCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-asset-card--' + status)
      const buttons = w.findAll('.see-asset-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['Repair', 'Return'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(w.emitted('onRepair')).toEqual([[status]])
      expect(w.emitted('onReturn')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      await w.trigger('tap')
      expect(w.emitted('onClick')).toHaveLength(1)
      const vm = w.vm as any
      vm.repair()
      vm.returnAsset()
      vm.claim()
      vm.borrow()
      expect(w.emitted('onRepair')).toHaveLength(2)
      expect(w.emitted('onReturn')).toHaveLength(2)
      expect(w.emitted('onClaim')).toBeUndefined()
      expect(w.emitted('onBorrow')).toBeUndefined()
    }
    const lent = mount(SeeAssetCard, { props: { ...base, status: 'lentOut' } })
    expect(lent.find('.see-asset-card__status').text()).toBe('Lent out')
    const custom = mount(SeeAssetCard, { props: { ...base, repairText: '申请维修', returnText: '交回' } })
    expect(custom.findAll('.see-asset-card__button-text').map((n) => n.text())).toEqual(['申请维修', '交回'])
  })

  it('idle shows borrow and claim buttons', async () => {
    const wrapper = mount(SeeAssetCard, { props: { ...base, status: 'idle' } })
    expect(wrapper.classes()).toContain('see-asset-card--idle')
    expect(wrapper.find('.see-asset-card__status').text()).toBe('Idle')
    const buttons = wrapper.findAll('.see-asset-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Borrow', 'Claim'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onBorrow')).toEqual([[]])
    expect(wrapper.emitted('onClaim')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.borrow()
    vm.claim()
    vm.repair()
    vm.returnAsset()
    expect(wrapper.emitted('onBorrow')).toHaveLength(2)
    expect(wrapper.emitted('onClaim')).toHaveLength(2)
    expect(wrapper.emitted('onRepair')).toBeUndefined()
    expect(wrapper.emitted('onReturn')).toBeUndefined()
    const custom = mount(SeeAssetCard, { props: { ...base, status: 'idle', borrowText: '申请借用', claimText: '申请领用' } })
    expect(custom.findAll('.see-asset-card__button-text').map((n) => n.text())).toEqual(['申请借用', '申请领用'])
  })

  it('maintenance and scrapped show detail button with status', async () => {
    const statuses = ['maintenance', 'scrapped'] as const
    const labels = ['Maintenance', 'Scrapped']
    for (const [i, status] of statuses.entries()) {
      const w = mount(SeeAssetCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-asset-card--' + status)
      expect(w.find('.see-asset-card__status').text()).toBe(labels[i])
      const buttons = w.findAll('.see-asset-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['View details'])
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.claim()
      vm.repair()
      vm.returnAsset()
      expect(w.emitted('onClaim')).toBeUndefined()
      expect(w.emitted('onRepair')).toBeUndefined()
      expect(w.emitted('onReturn')).toBeUndefined()
    }
    const custom = mount(SeeAssetCard, { props: { ...base, status: 'scrapped', detailText: '详情' } })
    expect(custom.find('.see-asset-card__button-text').text()).toBe('详情')
    const hidden = mount(SeeAssetCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-asset-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeAssetCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-asset-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const buttons = wrapper.findAll('.see-asset-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    ;(wrapper.vm as any).repair()
    ;(wrapper.vm as any).returnAsset()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onRepair')).toBeUndefined()
    expect(wrapper.emitted('onReturn')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-asset-card__copy').exists()).toBe(false)
    const di = mount(SeeAssetCard, { props: { ...base, status: 'idle', isDisabled: true } })
    const ib = di.findAll('.see-asset-card__button')
    await ib[0].trigger('tap')
    await ib[1].trigger('tap')
    ;(di.vm as any).borrow()
    ;(di.vm as any).claim()
    expect(di.emitted('onBorrow')).toBeUndefined()
    expect(di.emitted('onClaim')).toBeUndefined()
    const dm = mount(SeeAssetCard, { props: { ...base, status: 'maintenance', isDisabled: true } })
    await dm.find('.see-asset-card__button').trigger('tap')
    expect(dm.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeAssetCard, { props: { ...base, ariaLabel: '我的资产' } })
    expect(aria.attributes('aria-label')).toBe('我的资产')
    const auto = mount(SeeAssetCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Asset MacBook Pro 14 ZC202612250001 In use')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-asset-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-asset-card__copy').attributes('role')).toBe('button')
  })
})
