import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import SeeTour from '../../uni_modules/see-u-ui/components/see-tour/see-tour.vue'

function stubUni(onExec?: () => void) {
  vi.stubGlobal('uni', {
    createSelectorQuery: () => {
      const q: any = {
        in: () => q,
        select: () => q,
        selectViewport: () => q,
        boundingClientRect: () => q,
        scrollOffset: (cb?: any) => {
          if (typeof cb === 'function') cb({ scrollTop: 0 })
          return q
        },
        exec: (cb?: any) => {
          onExec?.()
          cb?.([{ left: 10, top: 20, width: 100, height: 40 }])
          return Promise.resolve([{ left: 10, top: 20, width: 100, height: 40 }])
        }
      }
      return q
    },
    pageScrollTo: vi.fn((opt: any) => {
      opt?.success?.()
    }),
    getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
  })
}

const settle = async () => {
  for (let i = 0; i < 8; i++) await nextTick()
  await new Promise((r) => setTimeout(r, 40))
  for (let i = 0; i < 4; i++) await nextTick()
}

describe('tour steps p23', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('skips remasure on content-only mutations but refreshes when element changes', async () => {
    let execCount = 0
    stubUni(() => {
      execCount++
    })

    const steps = reactive([
      { element: '#a', content: 'one' },
      { element: '#b', content: 'two' }
    ])
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps: steps as any }
    })
    await settle()
    execCount = 0

    for (let i = 0; i < 40; i++) {
      steps[0].content = 'mut-' + i
      await nextTick()
    }
    await settle()
    const afterContent = execCount
    console.log('tour after content-only', { execCount: afterContent })
    // before (deep:true): ~80; after identity: 0 (allow tiny async noise)
    expect(afterContent).toBeLessThan(5)

    const beforeElement = execCount
    steps[0].element = '#a2'
    await settle()
    console.log('tour after element change', { execCount, delta: execCount - beforeElement })
    expect(execCount).toBeGreaterThan(beforeElement)
    wrapper.unmount()
  })
})
