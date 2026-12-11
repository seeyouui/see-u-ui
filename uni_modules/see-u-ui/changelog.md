## 未发布

> > - <Badge type="tip" text="新增" /> 无障碍基础：Switch / Button / LoadingPage / NoNetwork / Empty / Overlay / Popup 补齐 role 与常用 aria 属性（H5 屏幕阅读器可用；小程序端按平台能力渐进增强）

> > - <Badge type="tip" text="优化" /> test:mp 用例扩展：覆盖 NoNetwork（uni 网络 API / tap）、LoadingPage isShowMessage、SkeletonGlobal rows

> > - <Badge type="warning" text="修复" /> AI registry 解析：多行 JSDoc 中 `@default` 不再覆盖属性说明，`llms-full` / web-types / MCP 可同时保留描述与默认值

> > - <Badge type="tip" text="优化" /> ESLint 警告清零：Icon `size` 默认值、RadioGroup 无用类型导入；演示页与测试中的未使用变量一并清理

> > - <Badge type="tip" text="优化" /> README 补充快速开始：安装、注册、主题、easycom（正确入口 `see-$1.vue`）与最小示例

> > - <Badge type="warning" text="修复" /> SkeletonGlobal 的 `rows` 属性此前未生效；现在按 `rows` 生成默认卡片骨架（自定义默认插槽时不受影响）

> > - <Badge type="warning" text="修复" /> NoNetwork 重试按钮补齐 `@tap`（保留 `@click`），与 Empty 等组件一致；同一手势 tap+click 只触发一次 `onRetry`
> > - <Badge type="tip" text="新增" /> LoadingPage 新增 `isShowMessage`（默认 `true`），可隐藏加载提示文字，仅保留图标

> > - <Badge type="warning" text="修复" /> 跨端崩溃：Sticky 在小程序 / App 端调用不存在的 `uni.onPageScroll` / `uni.offPageScroll`，改用 `@dcloudio/uni-app` 的 `onPageScroll` 页面生命周期；SelectorQuery 增加 `.in(组件实例)`，修复小程序端查不到节点、同页多个 Sticky 互相串位
> > - <Badge type="warning" text="修复" /> 跨端崩溃：Sticky、Toast、Notify、useScrollSpy 在小程序 / App 逻辑层直接调用 `requestAnimationFrame`，新增跨端安全的 `raf` / `cancelRaf` 工具（无 rAF 时回退到 16ms setTimeout）
> > - <Badge type="warning" text="修复" /> Table 文本列排序改用中文拼音排序规则并开启数字感知（"第2项" < "第10项"）
> > - <Badge type="warning" text="修复" /> ScrollList 根节点缺少 `see-scroll-list` 类导致根样式不生效；实现文档已声明但未生效的 `isAnimated`（滚动动画）与 `loadMoreThreshold`（触底阈值）属性
> > - <Badge type="warning" text="修复" /> 文档默认值与实现不一致：LoadingIcon `size` 默认值为 `100rpx`，Overlay `background` 默认值为 `var(--see-overlay-bg)`
> > - <Badge type="warning" text="修复" /> 跨端崩溃：useLockScroll / resetLockScroll 在小程序 / App 端直接访问 document，改为仅在 H5 操作 DOM（其他端只维护锁定计数）；ScratchCard 的 pageX 兜底分支使用 `window?.` 访问未声明的 window 同样会抛错，改用 typeof 判断
> > - <Badge type="warning" text="修复" /> SkeletonGlobal 的 `bgColor` / `highlightColor` 属性此前完全未生效；现在传入即覆盖，未传入沿用主题变量（适配暗色模式），默认值文档同步更正
> > - <Badge type="tip" text="优化" /> 工程化：新增 GitHub Actions CI（lint / format / 单测），修复 `pnpm install --frozen-lockfile` 失败、ESLint 报错，单测由 44 个失败修复为全部通过

## 1.3.3

> > - <Badge type="warning" text="修复" /> 修复中英文侧边栏中 Badge 组件的错误跳转链接
> > - <Badge type="tip" text="新增" /> 补全 Icon 组件的中英文官方文档，替换原有 TODO 占位内容
> > - <Badge type="tip" text="新增" /> 新增 Badge 组件的完整中英文使用文档
> > - <Badge type="tip" text="新增" /> 新增组件库说明文档 llms.txt

## 1.3.2（2026-07-13）

> > - <Badge type="warning" text="修复" /> 安全：修复 Parse（H5 v-html 接入白名单+协议校验）、useHtmlParser（on\* 属性绕过）、Markdown（highlight 回调注入）三处 XSS
> > - <Badge type="warning" text="修复" /> 跨端崩溃：Popup（document/rAF 守卫）、IndexList（rAF）、Modal（命令式响应式）、useGesture（H5 守卫）
> > - <Badge type="warning" text="修复" /> v-model/受控：Cascader、Tree、CityLocate 接线与回显
> > - <Badge type="warning" text="修复" /> 表单校验：useForm 误置 success、FormItem change/blur 自动校验、CheckboxGroup/RadioGroup formContext.props 路径
> > - <Badge type="warning" text="修复" /> Input 小数输入、Navbar 显隐、Tabbar 安全区占位、Sticky 吸顶卡死、Tabs 指示器偏移、NoticeBar 图标、Toast/Notify 单例重复弹、Button onTap+ripple、Config 监听器泄漏、Upload 状态机、Image src 重置、Waterfall 加载更多

## 1.3.1（2026-06-11）

> > - <Badge type="tip" text="新增" /> Parse 富文本解析器组件（跨平台 HTML 富文本解析与渲染，内置 XSS 安全过滤/图片预览/链接拦截/tagStyle 注入；H5 使用 v-html 直接渲染，App/小程序使用 rich-text + parsed nodes）
> > - <Badge type="tip" text="新增" /> Markdown 文本解析组件（零依赖 GFM 子集纯字符串解析器：标题/强调/链接/图片/代码块/列表/任务列表/引用/水平线/表格/自动链接/反斜杠转义，内部委托 see-parse 渲染并复用其 XSS 过滤、图片预览、链接拦截能力）
> > - <Badge type="tip" text="新增" /> useHtmlParser 工具 Hook（导出 parseHtml / stripHtml / sanitizeHtml / extractImgSrc 四个纯函数）
> > - <Badge type="tip" text="新增" /> useMarkdownParser 工具 Hook（导出 markdownToHtml / stripMarkdown / extractMarkdownImages 三个纯函数）

## 1.1.0（2026-06-05）

> > - <Badge type="tip" text="新增" /> Form 表单组件（支持 validate/reset/clearValidate/scrollToField）
> > - <Badge type="tip" text="新增" /> FormItem 表单项组件（支持 label/校验状态/错误信息展示）
> > - <Badge type="tip" text="新增" /> Input 输入框组件（支持 clearable/password/formatter/prefix/suffix/count）
> > - <Badge type="tip" text="新增" /> Textarea 文本域组件（支持 autoHeight/wordLimit/clearable）
> > - <Badge type="tip" text="新增" /> Checkbox 复选框组件（支持 Group/全选半选/min/max 限制）
> > - <Badge type="tip" text="新增" /> Radio 单选框组件（支持 Group/行内排列/边框模式）
> > - <Badge type="tip" text="新增" /> Switch 开关选择器组件（支持自定义值/颜色/文字描述）
> > - <Badge type="tip" text="新增" /> Rate 评分组件（支持半星/自定义图标/清除评分）
> > - <Badge type="tip" text="新增" /> Slider 滑动选择器组件（支持范围选择/垂直模式/步长刻度）
> > - <Badge type="tip" text="新增" /> NumberBox 步进器组件（支持步长/小数位数/长按连续增减）
> > - <Badge type="tip" text="新增" /> Search 搜索组件（支持圆角方形/操作按钮/自定义插槽）
> > - <Badge type="tip" text="新增" /> Select 选择器组件（支持单选多选/搜索过滤/远程搜索/分组）
> > - <Badge type="tip" text="新增" /> Picker 选择器组件（支持单列/多列/联动模式）
> > - <Badge type="tip" text="新增" /> Cascader 级联选择器组件（支持无限级/懒加载）
> > - <Badge type="tip" text="新增" /> DatetimePicker 日期选择器组件（支持 date/time/datetime/year-month/month-day）
> > - <Badge type="tip" text="新增" /> Upload 上传组件（支持图片/视频/文件/多选/压缩/自定义上传）
> > - <Badge type="tip" text="新增" /> Code 验证码输入框组件（支持自动聚焦/粘贴/遮罩/光标动画）
> > - <Badge type="tip" text="新增" /> Keyboard 键盘组件（支持数字/身份证/完整键盘/安全键盘）
> > - <Badge type="tip" text="新增" /> useForm Hook（表单管理）
> > - <Badge type="tip" text="新增" /> useField Hook（字段管理）
> > - <Badge type="tip" text="新增" /> 表单验证引擎（支持同步/异步校验、内置规则、自定义校验器）

## 1.0.13（2025-12-14）

> > - <Badge type="info" text="修改" /> 部分组件中的 JsDoc
> > - <Badge type="info" text="修改" /> Dcloud 中README.md
> > - <Badge type="tip" text="新增" /> Link 组件 Props 中的 size 属性
> > - <Badge type="tip" text="新增" /> Text 组件 Props 中的 size 属性
> > - <Badge type="tip" text="新增" /> Icon 图标组件示例
> > - <Badge type="tip" text="新增" /> Icon 图标组件

## 1.0.10（2025-12-07）

上传dcloud插件市场

## 1.0.11

测试 GitHub Action 自动拉取最新 npm 包

## 1.0.12

测试 GitHub Action 自动拉取最新 npm 包
