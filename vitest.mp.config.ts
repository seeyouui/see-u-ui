import { createVitestConfig } from './vitest.config'

// 微信小程序平台：条件编译走非 H5 分支，只运行 tests/mp 下的用例
export default createVitestConfig('MP-WEIXIN')
