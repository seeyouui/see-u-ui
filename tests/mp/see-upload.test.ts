/**
 * SeeUpload 微信小程序（MP-WEIXIN）专项测试
 * 验证 chooseMedia / compressImage 分支、取消选择、maxCount、自定义上传与进度钳制
 */
import { describe, it, expect, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeUpload from '../../uni_modules/see-u-ui/components/see-upload/see-upload.vue'

describe('SeeUpload (MP-WEIXIN)', () => {
  it('渲染删除/上传按钮的无障碍属性', () => {
    const wrapper = mount(SeeUpload, {
      props: {
        uploadText: '上传图片',
        modelValue: [{ id: '1', url: 'https://www.seeuui.cn/logo.png', status: 'done', type: 'image/png' }]
      }
    })
    expect(wrapper.find('.see-upload__add').attributes('role')).toBe('button')
    expect(wrapper.find('.see-upload__add').attributes('aria-label')).toBe('上传图片')
    expect(wrapper.find('.see-upload__delete').attributes('role')).toBe('button')
  })

  it('用户取消 chooseImage 时 resolve 空列表且不抛错', async () => {
    ;(uni as any).chooseImage = vi.fn((opts: any) => {
      opts.fail?.({ errMsg: 'chooseImage:fail cancel' })
    })

    const wrapper = mount(SeeUpload, { props: { accept: 'image' } })
    await (wrapper.vm as any).chooseFile()
    await nextTick()
    expect(wrapper.emitted('onError')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('accept=media 时走 uni.chooseMedia（MP-WEIXIN）并写入文件列表', async () => {
    const chooseMedia = vi.fn((opts: any) => {
      void Promise.resolve(
        opts.success({
          tempFiles: [
            { tempFilePath: 'wxfile://tmp/a.jpg', size: 1024, fileType: 'image' },
            {
              tempFilePath: 'wxfile://tmp/b.mp4',
              size: 2048,
              fileType: 'video',
              thumbTempFilePath: 'wxfile://tmp/b-thumb.jpg'
            }
          ]
        })
      ).catch(() => undefined)
    })
    ;(uni as any).chooseMedia = chooseMedia

    const wrapper = mount(SeeUpload, { props: { accept: 'media', isMultiple: true, maxCount: 9 } })
    await (wrapper.vm as any).chooseFile()
    await nextTick()

    expect(chooseMedia).toHaveBeenCalled()
    const list = wrapper.emitted('update:modelValue')?.[0]?.[0] as any[]
    expect(list).toHaveLength(2)
    expect(list[0].type).toBe('image/jpeg')
    expect(list[1].type).toBe('video/mp4')
    expect(list[1].thumb).toBe('wxfile://tmp/b-thumb.jpg')
  })

  it('isCompress=true 时对图片调用 uni.compressImage，失败回退原路径', async () => {
    const compressImage = vi.fn((opts: any) => {
      opts.fail?.({ errMsg: 'compressImage:fail' })
    })
    ;(uni as any).compressImage = compressImage
    ;(uni as any).chooseImage = vi.fn((opts: any) => {
      void Promise.resolve(
        opts.success({
          tempFilePaths: ['wxfile://tmp/raw.png'],
          tempFiles: [{ path: 'wxfile://tmp/raw.png', size: 500, type: 'image/png' }]
        })
      ).catch(() => undefined)
    })

    const wrapper = mount(SeeUpload, { props: { accept: 'image', isCompress: true } })
    await (wrapper.vm as any).chooseFile()
    await nextTick()

    expect(compressImage).toHaveBeenCalled()
    const list = wrapper.emitted('update:modelValue')?.[0]?.[0] as any[]
    expect(list[0].url).toBe('wxfile://tmp/raw.png')
  })

  it('达到 maxCount 后 chooseFile 直接返回空且不再调用 uni API', async () => {
    const chooseImage = vi.fn()
    const chooseMedia = vi.fn()
    ;(uni as any).chooseImage = chooseImage
    ;(uni as any).chooseMedia = chooseMedia

    const wrapper = mount(SeeUpload, {
      props: {
        maxCount: 1,
        modelValue: [{ id: '1', url: 'wxfile://done.png', status: 'done', type: 'image/png' }]
      }
    })
    await (wrapper.vm as any).chooseFile()
    expect(chooseImage).not.toHaveBeenCalled()
    expect(chooseMedia).not.toHaveBeenCalled()
  })

  it('自定义 upload 失败时标记 error 状态并触发 onError', async () => {
    ;(uni as any).chooseImage = vi.fn((opts: any) => {
      void Promise.resolve(
        opts.success({
          tempFilePaths: ['wxfile://tmp/x.png'],
          tempFiles: [{ path: 'wxfile://tmp/x.png', size: 10, type: 'image/png' }]
        })
      ).catch(() => undefined)
    })

    const uploadFn = vi.fn(async () => {
      throw new Error('network down')
    })
    const wrapper = mount(SeeUpload, { props: { accept: 'image', upload: uploadFn } })
    await (wrapper.vm as any).chooseFile()
    await nextTick()

    expect(uploadFn).toHaveBeenCalled()
    expect(wrapper.emitted('onError')?.[0]?.[0]).toMatchObject({ message: 'network down' })
    const list = (wrapper.vm as any).getFileList() as any[]
    expect(list[0].status).toBe('error')
  })

  it('进度条宽度对 NaN/越界 progress 钳制到 0-100', () => {
    const wrapper = mount(SeeUpload, {
      props: {
        modelValue: [
          { id: '1', url: 'wxfile://a.png', status: 'uploading', type: 'image/png', progress: 150 },
          { id: '2', url: 'wxfile://b.png', status: 'uploading', type: 'image/png', progress: Number.NaN }
        ]
      }
    })
    const bars = wrapper.findAll('.see-upload__progress-bar')
    expect(bars[0].attributes('style')).toContain('width: 100%')
    expect(bars[1].attributes('style')).toContain('width: 0%')
  })
})
