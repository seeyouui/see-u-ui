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

- 🧩 100+个组件（即将），希望让你少写点代码。
- 🔍 支持 TypeScript，提供完整的类型定义文件。
- 🔧 全链路开发和设计工具体系。
- 🔨 深入每个细节的主题定制能力。
- 🔑 完善的文档和示例，帮助您快速上手。

## 本地开发

```bash
pnpm install          # 安装依赖（CI 使用 --frozen-lockfile）
pnpm test:run         # 运行单元测试（默认模拟 H5，可用 UNI_PLATFORM=MP-WEIXIN 切换条件编译平台）
pnpm lint:check       # ESLint 检查
pnpm test:mp          # 以微信小程序平台条件编译运行 tests/mp 下的跨端用例
pnpm format:check     # Prettier 格式检查
```

组件源码位于 `uni_modules/see-u-ui`，演示页面位于 `pages/`，可直接用 HBuilderX 运行到 H5 / 小程序 / App。每个 PR 都会由 GitHub Actions 自动执行上述检查。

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
