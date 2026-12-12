import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import SeeBarrage from '../../uni_modules/see-u-ui/components/see-barrage/see-barrage.vue'

describe('barrage list p24', () => {
  afterEach(() => {
    // noop
  })

  it('does not re-push on item text mutation; appends on push', async () => {
    const list = reactive([{ text: 'a' }, { text: 'b' }])
    const wrapper = mount(SeeBarrage, {
      props: { list: list as any, autoPlay: true, rows: 2, duration: 5000 }
    })
    await nextTick()
    expect(wrapper.findAll('.see-barrage__item').length).toBe(2)

    for (let i = 0; i < 40; i++) {
      list[0].text = 'a-' + i
      await nextTick()
    }
    const afterMut = wrapper.findAll('.see-barrage__item').length
    console.log('barrage after text mut', { afterMut })
    expect(afterMut).toBe(2)

    list.push({ text: 'c' })
    await nextTick()
    const afterPush = wrapper.findAll('.see-barrage__item').length
    console.log('barrage after push', { afterPush })
    expect(afterPush).toBe(3)

    // replace list ref via props
    await wrapper.setProps({ list: [{ text: 'x' }, { text: 'y' }, { text: 'z' }] })
    await nextTick()
    const afterReplace = wrapper.findAll('.see-barrage__item').length
    console.log('barrage after replace', { afterReplace })
    expect(afterReplace).toBe(6)
    wrapper.unmount()
  })
})
