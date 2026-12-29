<p align="center">
  <a href="https://seeuui.cn/" target="_blank" rel="noopener noreferrer">
    <img width="180" src="https://raw.githubusercontent.com/GmhLovEDM/bolgImage/main/seeui.png" alt="SeeYouUI logo">
  </a>
</p>
<br/>
<p align="center">
  <a href="https://www.npmjs.com/package/see-u-ui"><img src="https://img.shields.io/npm/v/see-u-ui.svg" alt="npm package"></a>
  <a href="https://github.com/seeyouui/see-u-ui/actions/workflows/ci.yml"><img src="https://github.com/seeyouui/see-u-ui/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/seeyouui/see-u-ui/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="license"></a>
  <!-- <a href="https://nodejs.org/en/about/previous-releases"><img src="https://img.shields.io/node/v/vite.svg" alt="node compatibility"></a> -->
  <a href="https://github.com/seeyouui/see-u-ui"><img src="https://img.shields.io/badge/github-seeyouui%2Fsee--u--ui-black" alt="GitHub"></a>
    <br />
  <a href="https://twitter.com/GmhLovEDM"><img src="https://img.shields.io/badge/Twitter-GmhLovEDM-blue" alt="Twitter"></a>
</p>

# SeeYouUI

## [官方文档：(https://www.seeuui.cn/)](https://seeuui.cn/)

## 特性

- 🧩 200+ 个组件（主库），希望让你少写点代码。
- 🔍 支持 TypeScript，提供完整的类型定义文件。
- 🔧 全链路开发和设计工具体系。
- 🔨 深入每个细节的主题定制能力。
- 🔑 完善的文档和示例，帮助您快速上手。

## 快速开始

完整步骤见 [官方文档 · 安装](https://www.seeuui.cn/install.html) 与 [配置](https://www.seeuui.cn/config.html)。下面是最小可用配置。

### 1. 安装

```bash
# npm
npm i see-u-ui
# 或 pnpm / yarn
pnpm add see-u-ui
```

也支持从 [DCloud 插件市场](https://ext.dcloud.net.cn/plugin?id=26088) 导入到 `uni_modules/see-u-ui`。需要 SCSS（`sass` + `sass-loader@10`）。

克隆 [see-u-ui-project](https://github.com/seeyouui/see-u-ui-project) 模板后先运行 `npm ci`。模板使用锁定的 npm 版本，可用组件以安装包为准。体验主库当前示例可克隆 [see-u-ui-cli](https://github.com/seeyouui/see-u-ui-cli)，运行 `pnpm install --frozen-lockfile` 和 `pnpm dev:h5`。

### 2. 注册（main.js / main.ts）

使用 easycom 时可直接跳至主题配置。下例用于全量注册。已发布的 npm 1.3.3 在小程序端请使用 easycom，H5 全量注册时请参考模板的 [骨架屏兼容入口](https://github.com/seeyouui/see-u-ui-project/blob/main/utils/hooks/useSkeletonGlobal.ts)。

```js
import { createSSRApp } from 'vue'
import App from './App.vue'
import SeeYouUI from 'see-u-ui'

export function createApp() {
  const app = createSSRApp(App)
  app.use(SeeYouUI)
  return { app }
}
```

### 3. 全局主题（App.vue）

在不带 `scoped` 的 `<style lang="scss">` 中按安装方式选择一个路径，只引入一次。需要静态 SCSS 变量时，可在 `uni.scss` 中引入同目录的 `index.scss`。

```scss
/* npm */
@import 'see-u-ui/src/theme.scss';
/* uni_modules */
/* @import '@/uni_modules/see-u-ui/theme.scss'; */
```

### 4. easycom（pages.json）

嵌套子组件的精确匹配放在通用规则之前。配置后模板里可直接写 `<see-button>`。

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^see-layout-item$": "see-u-ui/src/components/see-layout/see-layout-item.vue",
      "^see-grid-item$": "see-u-ui/src/components/see-grid/see-grid-item.vue",
      "^see-collapse-item$": "see-u-ui/src/components/see-collapse/see-collapse-item.vue",
      "^see-goods-action-icon$": "see-u-ui/src/components/see-goods-action/see-goods-action-icon.vue",
      "^see-goods-action-button$": "see-u-ui/src/components/see-goods-action/see-goods-action-button.vue",
      "^see-(.*)": "see-u-ui/src/components/see-$1/see-$1.vue"
    }
  }
}
```

`uni_modules` 安装时把前缀换成 `@/uni_modules/see-u-ui/components/...`（入口文件名同样是 `see-$1.vue`，不是 `index.vue`）。

### 5. 按需引入（Tree-Shaking）

使用 `import { SeeButton } from 'see-u-ui'` 具名导入组件。使用本地源码时，在 Vite 配置文件中通过相对路径导入解析器，例如 `./uni_modules/see-u-ui/resolver`。从最新源码构建的 npm 开发包可从 `see-u-ui/resolver` 导入 `SeeYouUIResolver`。已发布的 `1.3.3` 不含解析器，建议使用 easycom。详见[配置指南](https://www.seeuui.cn/config)。

### 6. 使用

```vue
<template>
  <see-button title="主要按钮" type="primary" />
</template>
```

## 本地开发

主库推荐使用 Node.js 26.13.1 或更高的 26.x 版本和 pnpm 12.31.0。依赖安装请遵循 `packageManager` 和锁文件。Vue 类型检查和组件元数据生成使用 TypeScript 6 的编译器 API，uni-app 及其类型按 Vue 3 正式版配套安装。

```bash
pnpm install          # 安装依赖（CI 使用 --frozen-lockfile）
pnpm test:run         # 运行单元测试（默认模拟 H5，可用 UNI_PLATFORM=MP-WEIXIN 切换条件编译平台）
pnpm lint:check       # ESLint 检查
pnpm test:mp          # 微信小程序条件编译，运行 tests/mp 及共享的表单、表格和树交互用例
pnpm format:check     # Prettier 格式检查
```

组件源码位于 `uni_modules/see-u-ui`，演示页面位于 `pages/`，可直接用 HBuilderX 运行到 H5 / 小程序 / App。每个 PR 都会由 GitHub Actions 自动执行上述检查。

性能复测见 [基准说明](scripts/perf/PERF.md)。`pnpm perf:interactions` 测量挂载后交互，`pnpm perf:utils` 测量树与金额格式化。

## 关于 PR

我们 **真诚、迫切、由衷地欢迎** 你提交任何形式的 [Pull Request](https://github.com/seeyouui/see-u-ui/pulls) 来一起完善 SeeYouUI 组件库。

无论是修个 typo、补一句注释、提个小优化，还是提交一个超棒的新功能——**都对我们来说无比重要**。
你的每一次贡献，真的都会让这个项目变得更好。

更多说明请参阅我们的 [贡献指南](https://www.seeuui.cn/contributing.html) 🙏❤️

## 社区

- QQ 一群：[792613113](https://qun.qq.com/universal-share/share?ac=1&authKey=P2tlNsOAS4mvQS0Q8V%2BdjBtgYusIkYXU7c63TgJab8l8%2BxZvwwga1kbJozS2gQC6&busi_data=eyJncm91cENvZGUiOiI3OTI2MTMxMTMiLCJ0b2tlbiI6IjVPK3pHUStkZVBNck5QMVFYRnRSZmlMeUlsZkVuVnZZemkxS25sOWFBT2pmeXFERFBQazUvTVZPRU5hbU0xT1YiLCJ1aW4iOiIxMjY1OTAzMTU5In0%3D&data=BIQGz4XNkPWHqdHMLLCiD-S9ZXFGmy1bACPq32ZzaJ8tWNRRXn5Mmw5ki6rR1ID-R7Azxu4wNHLl6eaLdeS7_w&svctype=4&tempid=h5_group_info)
- 钉钉一群：[160655009037](https://qr.dingtalk.com/action/joingroup?code=v1,k1,nVryX8WJ3cP/UkIbFU2KwhIdefjMJ5j1SEi6Y5bAC6k=&_dt_no_comment=1&origin=11)
- Discord 大群：[点击进入](https://discord.gg/c3KdbBZS)

## 许可

SeeYouUI 组件库 基于 [MIT 协议](https://opensource.org/license/MIT) 开源协议，意味着您无需支付任何费用，也无需授权，即可将 SeeYouUI 应用到您的产品中。

注意：这并不意味着您可以将 SeeYouUI 应用到非法的领域，比如涉及赌博，暴力等方面。如因此产生纠纷或法律问题，SeeYouUI 相关方不承担任何责任。
