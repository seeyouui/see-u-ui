import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeUpload from '../../uni_modules/see-u-ui/components/see-upload/see-upload.vue'

describe('SeeUpload', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      chooseImage: vi.fn(),
      chooseVideo: vi.fn(),
      previewImage: vi.fn()
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders add button by default', () => {
    const wrapper = mount(SeeUpload, { props: { uploadText: '上传图片' } })
    expect(wrapper.find('.see-upload__add').exists()).toBe(true)
    expect(wrapper.text()).toContain('上传图片')
  })

  it('renders file list items from modelValue', () => {
    const wrapper = mount(SeeUpload, {
      props: {
        modelValue: [{ id: '1', url: 'https://www.seeuui.cn/logo.png', status: 'done', name: 'logo.png' }]
      }
    })
    expect(wrapper.findAll('.see-upload__item').length).toBe(1)
    expect(wrapper.find('.see-upload__image').exists()).toBe(true)
  })

  it('hides add button when maxCount reached', () => {
    const wrapper = mount(SeeUpload, {
      props: {
        maxCount: 1,
        modelValue: [{ id: '1', url: 'https://www.seeuui.cn/logo.png', status: 'done' }]
      }
    })
    expect(wrapper.find('.see-upload__add').exists()).toBe(false)
  })

  it('shows delete control and emits on remove', async () => {
    const wrapper = mount(SeeUpload, {
      props: {
        modelValue: [{ id: '1', url: 'https://www.seeuui.cn/logo.png', status: 'done' }],
        isDeletable: true
      }
    })
    const del = wrapper.find('.see-upload__delete')
    expect(del.exists()).toBe(true)
    await del.trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    const next = wrapper.emitted('update:modelValue')?.[0]?.[0] as unknown[]
    expect(Array.isArray(next) && next.length === 0).toBe(true)
  })

  it('applies disabled class and hides interactions intent', () => {
    const wrapper = mount(SeeUpload, { props: { isDisabled: true } })
    expect(wrapper.classes()).toContain('is-disabled')
  })

  it('applies size class', () => {
    const wrapper = mount(SeeUpload, { props: { size: 'small' } })
    expect(wrapper.classes()).toContain('see-upload--small')
  })

  it('exposes chooseFile', () => {
    const wrapper = mount(SeeUpload)
    expect(typeof (wrapper.vm as any).chooseFile).toBe('function')
  })

  describe('H5 取消选择与 clearFiles blob 回收', () => {
    it('clearFiles 应 revoke blob: URL 并清空列表', () => {
      const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
      const wrapper = mount(SeeUpload, {
        props: {
          modelValue: [
            { id: '1', url: 'blob:https://example.com/aaa', status: 'done', type: 'image/png' },
            { id: '2', url: 'https://cdn.example.com/b.png', status: 'done', type: 'image/png' }
          ]
        }
      })
      ;(wrapper.vm as any).clearFiles()
      expect(revokeSpy).toHaveBeenCalledWith('blob:https://example.com/aaa')
      expect(revokeSpy).toHaveBeenCalledTimes(1)
      expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual([])
      revokeSpy.mockRestore()
    })

    it('accept=file 时取消文件选择应 settle 为空列表且移除残留 input', async () => {
      const created: HTMLInputElement[] = []
      const realCreate = document.createElement.bind(document)
      const createSpy = vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
        const el = realCreate(tag)
        if (tag === 'input') {
          created.push(el as HTMLInputElement)
          // 模拟浏览器：click 后触发 cancel
          const origClick = el.click.bind(el)
          el.click = () => {
            origClick()
            el.dispatchEvent(new Event('cancel'))
          }
        }
        return el
      }) as any)

      const wrapper = mount(SeeUpload, { props: { accept: 'file' } })
      await (wrapper.vm as any).chooseFile()
      await nextTick()

      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(created.every((el) => !el.parentNode)).toBe(true)
      createSpy.mockRestore()
    })

    it('删除与上传按钮包含 role="button" 无障碍属性', () => {
      const wrapper = mount(SeeUpload, {
        props: {
          uploadText: '添加',
          modelValue: [{ id: '1', url: 'https://www.seeuui.cn/logo.png', status: 'done', type: 'image/png' }]
        }
      })
      expect(wrapper.find('.see-upload__add').attributes('role')).toBe('button')
      expect(wrapper.find('.see-upload__delete').attributes('role')).toBe('button')
    })
  })
})
