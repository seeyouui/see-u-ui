import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createScopedSelectorQuery } from '../../uni_modules/see-u-ui/utils/shared/selectorQuery'

describe('createScopedSelectorQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('无 instance 时仍返回 query，且不调用 in', () => {
    const query = createScopedSelectorQuery(null)
    expect(query).toBeTruthy()
    expect(query.in).not.toHaveBeenCalled()
  })

  it('有 proxy 时对 proxy 调用 in（而非内部 instance）', () => {
    const proxy = { __proxy: true }
    const instance = { proxy } as any
    const query = createScopedSelectorQuery(instance)
    expect(query.in).toHaveBeenCalledTimes(1)
    expect(query.in).toHaveBeenCalledWith(proxy)
  })

  it('instance 无 proxy 时不调用 in', () => {
    const query = createScopedSelectorQuery({ proxy: null } as any)
    expect(query.in).not.toHaveBeenCalled()
  })
})
