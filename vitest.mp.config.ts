import { createVitestConfig } from './vitest.config.ts'

// 微信小程序平台：条件编译走非 H5 分支，复用核心交互断言。
export default createVitestConfig('MP-WEIXIN')
