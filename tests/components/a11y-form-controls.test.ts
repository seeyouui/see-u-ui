import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, defineComponent, h } from 'vue'
import SeeCheckbox from '../../uni_modules/see-u-ui/components/see-checkbox/see-checkbox.vue'
import SeeCheckboxGroup from '../../uni_modules/see-u-ui/components/see-checkbox-group/see-checkbox-group.vue'
import SeeRadio from '../../uni_modules/see-u-ui/components/see-radio/see-radio.vue'
import SeeRadioGroup from '../../uni_modules/see-u-ui/components/see-radio-group/see-radio-group.vue'
import SeeSlider from '../../uni_modules/see-u-ui/components/see-slider/see-slider.vue'
import SeeNavbar from '../../uni_modules/see-u-ui/components/see-navbar/see-navbar.vue'
import SeeForm from '../../uni_modules/see-u-ui/components/see-form/see-form.vue'
import SeeFormItem from '../../uni_modules/see-u-ui/components/see-form-item/see-form-item.vue'
import SeeModal from '../../uni_modules/see-u-ui/components/see-modal/see-modal.vue'
import SeeTabs from '../../uni_modules/see-u-ui/components/see-tabs/see-tabs.vue'
import SeeTabPane from '../../uni_modules/see-u-ui/components/see-tab-pane/see-tab-pane.vue'

describe('a11y form controls', () => {
  it('SeeCheckbox exposes role=checkbox and aria-checked', async () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: true, label: '同意' } })
    const root = wrapper.find('.see-checkbox')
    expect(root.attributes('role')).toBe('checkbox')
    expect(root.attributes('aria-checked')).toBe('true')
    await wrapper.setProps({ modelValue: false })
    expect(wrapper.find('.see-checkbox').attributes('aria-checked')).toBe('false')
  })

  it('SeeCheckbox reports mixed when indeterminate', () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: false, isIndeterminate: true } })
    expect(wrapper.find('.see-checkbox').attributes('aria-checked')).toBe('mixed')
  })

  it('SeeCheckboxGroup has role=group', () => {
    const wrapper = mount(SeeCheckboxGroup, { props: { modelValue: [] } })
    expect(wrapper.find('.see-checkbox-group').attributes('role')).toBe('group')
  })

  it('SeeRadio / SeeRadioGroup expose radiogroup semantics', () => {
    const wrapper = mount(SeeRadioGroup, {
      props: { modelValue: 'a' },
      slots: {
        default: () => [h(SeeRadio, { label: 'a' }), h(SeeRadio, { label: 'b' })]
      },
      global: {
        components: { SeeRadio }
      }
    })
    expect(wrapper.find('.see-radio-group').attributes('role')).toBe('radiogroup')
    const radios = wrapper.findAll('.see-radio')
    expect(radios.length).toBeGreaterThanOrEqual(1)
    expect(radios[0].attributes('role')).toBe('radio')
    expect(radios[0].attributes('aria-checked')).toBe('true')
  })

  it('SeeSlider thumbs expose role=slider and value bounds', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 40, min: 0, max: 100 } })
    const thumb = wrapper.find('.see-slider__thumb')
    expect(thumb.attributes('role')).toBe('slider')
    expect(thumb.attributes('aria-valuemin')).toBe('0')
    expect(thumb.attributes('aria-valuemax')).toBe('100')
    expect(thumb.attributes('aria-valuenow')).toBe('40')
  })

  it('SeeNavbar is a banner with labeled actions', () => {
    const wrapper = mount(SeeNavbar, {
      props: { title: '首页', leftText: '返回', rightText: '分享' }
    })
    expect(wrapper.find('.see-navbar').attributes('role')).toBe('banner')
    expect(wrapper.find('.see-navbar__left').attributes('role')).toBe('button')
    expect(wrapper.find('.see-navbar__left').attributes('aria-label')).toBe('返回')
    expect(wrapper.find('.see-navbar__right').attributes('aria-label')).toBe('分享')
    expect(wrapper.find('.see-navbar__title').attributes('role')).toBe('heading')
  })

  it('SeeForm / SeeFormItem expose form and invalid state', async () => {
    const model = { name: '' }
    const wrapper = mount(SeeForm, {
      props: {
        model,
        rules: { name: [{ required: true, message: '必填' }] }
      },
      slots: {
        default: () => h(SeeFormItem, { label: '姓名', field: 'name', isRequired: true }, () => 'field')
      },
      global: { components: { SeeFormItem } }
    })
    expect(wrapper.find('.see-form').attributes('role')).toBe('form')
    const item = wrapper.find('.see-form-item')
    expect(item.attributes('aria-required')).toBe('true')
    expect(item.attributes('aria-invalid')).toBe('false')
  })

  it('SeeModal buttons expose role=button and busy/disabled', async () => {
    const wrapper = mount(SeeModal, {
      props: {
        show: true,
        title: '确认',
        content: '内容',
        confirmText: '确定',
        cancelText: '取消',
        isConfirmLoading: true
      },
      global: {
        stubs: {
          // Keep popup content rendered for assertions
          SeePopup: {
            template: '<div class="see-popup-stub"><slot /></div>',
            props: ['show']
          }
        }
      }
    })
    const cancel = wrapper.find('.see-modal__btn--cancel')
    const confirm = wrapper.find('.see-modal__btn--confirm')
    expect(cancel.attributes('role')).toBe('button')
    expect(cancel.attributes('aria-label')).toBe('取消')
    expect(confirm.attributes('role')).toBe('button')
    expect(confirm.attributes('aria-label')).toBe('确定')
    expect(confirm.attributes('aria-busy')).toBe('true')
    expect(confirm.attributes('aria-disabled')).toBe('true')
  })

  it('SeeTabs exposes tablist / tab / tabpanel roles', async () => {
    const Host = defineComponent({
      components: { SeeTabs, SeeTabPane },
      template: `
        <SeeTabs model-value="a">
          <SeeTabPane name="a" title="标签A">A</SeeTabPane>
          <SeeTabPane name="b" title="标签B">B</SeeTabPane>
        </SeeTabs>
      `
    })
    const wrapper = mount(Host)
    await nextTick()
    await nextTick()
    expect(wrapper.find('.see-tabs__nav').attributes('role')).toBe('tablist')
    const tabs = wrapper.findAll('.see-tabs__tab')
    expect(tabs.length).toBe(2)
    expect(tabs[0].attributes('role')).toBe('tab')
    expect(tabs[0].attributes('aria-selected')).toBe('true')
    expect(tabs[1].attributes('aria-selected')).toBe('false')
    const panels = wrapper.findAll('.see-tab-pane')
    expect(panels.length).toBeGreaterThanOrEqual(1)
    expect(panels[0].attributes('role')).toBe('tabpanel')
  })
})
