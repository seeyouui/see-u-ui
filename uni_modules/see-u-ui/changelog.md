## 未发布

- fix(tooltip): cancel pending show timer on longpress release, clamp oversized bounds, add a11y and MP-WEIXIN tests

- fix(popup): cancel enter timer/rAF on close/unmount, guard scroll-lock per instance, and add MP-WEIXIN tests

- feat(input-tag): add SeeInputTag multi-tag input component with delimiter, max, deduplication and suggestions

- perf(area): sync selection without deep watch on option labels (perf P25)

- perf(barrage): append list by ref/length instead of deep watch (perf P24)

- perf(tour): skip remasure on content-only steps edits (perf P23)

- perf(anchor): coalesce H5 scroll active picking via rAF (perf P22)

- perf(tabs): coalesce scrollable nav scrollLeft updates via rAF (perf P21)

- perf(img-cropper): coalesce pinch/pan touchmove updates via rAF (perf P20)

- perf(image-preview): coalesce pinch/pan touchmove updates via rAF (perf P19)

- perf(color-picker): coalesce drag touchmove updates via rAF (perf P18)

- perf(slider): coalesce drag touchmove updates via rAF (perf P17)

- perf(floating-panel): coalesce drag touchmove height updates via rAF (perf P16)

- perf(floating-bubble): coalesce drag touchmove updates via rAF (perf P15)

- perf(tree): implement optional isVirtual window for large expanded trees (perf P14)

- perf(index-list): optional isVirtual window for large lists (perf P13)

- fix(select): drop boxSizing from virtual option styles so vue-tsc passes (P12b)

- perf(select): virtualize flat option lists over 50 (perf P12)

- perf(picker): window large column option nodes on open (perf P11)

- perf(locale): drop empty message modules from zh-CN/en aggregators (perf P10)

- perf(locale): move page-only message keys into locale-demo (perf P9)

- perf(locale): strip `*.demo.*` keys from production messages; demo app loads locale-demo (perf P8)

- perf(calendar/table): drop unnecessary deep watchers on modelValue/pagination (perf P7)

- perf(fab): coalesce drag touchmove updates via rAF (perf P6)

- perf(drag/swipe-action): coalesce touchmove updates via rAF (perf P5)

- perf(pull-refresh): coalesce touchmove distance updates via rAF (perf P4)

- fix(table): restore height-gated auto-virtual (compat; revert no-height auto from P3)

- perf(table): auto-enable row virtualization for large data when height/maxHeight set (perf P2)

- note(table): P3 no-height auto-virtual was reverted for layout compatibility

- chore(perf): add mount/size benchmark harness + baseline (perf P1)

- feat(indicator): 新增 SeeIndicator 指示器（dots/line/number、可点击） round 129

- test(mp): Footer / TimeSelect MP suites; drop unused nextTick in Footer unit test (round 128)

- feat(time-select): 新增 SeeTimeSelect 时间段选择（step/minTime/maxTime/popup） round 127

- feat(footer): 新增 SeeFooter 页脚（links/copyright/extra/fixed/safe-area） round 126

- feat(pagination): interactive page-size options; docs/demo Pagination+CountDown; MP suites Drawer/Descriptions/Affix/CheckList (round 125)

- feat(drawer): 新增 SeeDrawer 抽屉（left/right、title/footer、size、beforeClose） round 124

- fix(waterfall): shortest distribute + global click index + resetLoading (round 123)

- docs(demo): CityLocate mode toolbar + older EN docs parity (round 122)

- test(mp): Popconfirm / Barcode MP suites (round 121)

- feat(barcode): 新增 SeeBarcode Code128 条形码（SVG / 可读文字 / 静区） round 120

- feat(popconfirm): 新增 SeePopconfirm 气泡确认框（Popover + 确认/取消 / beforeClose） round 119

- feat(descriptions): 新增 SeeDescriptions 描述列表（多列/边框/水平垂直） round 118

- test(image/config): add dedicated unit suites for SeeImage and SeeConfig round 117

- feat(affix): 新增 SeeAffix 固钉（offsetTop/offsetBottom/container/scroll-view） round 116

- docs(demo): Cell demo wraps sections in SeeCellGroup (round 115)

- feat(check-list): 新增 SeeCheckList 可勾选列表（单选/多选/max/inset） round 114

- test(mp): Tabs / Navbar / CellGroup MP suites (round 113)

- feat(cell-group): 新增 SeeCellGroup 单元格分组（title/inset/border） round 112

- test(mp): Anchor / Empty MP suites (round 111)

- fix(empty): render image prop; wire 15 entry-missing components into install/index (round 110)
- docs(demo): enrich Empty / Link / Box demos (round 110)

- perf(bundle): tree-shaking DX — split install entry, SeeYouUIResolver, sideEffects (round 109)

- feat(anchor): 新增 SeeAnchor 锚点导航（点击定位/滚动高亮） round 108

- test(mp): 增加 Statistic / Breadcrumb MP 套件 round 107

- feat(breadcrumb): 新增 SeeBreadcrumb 面包屑（to/href/分隔符/折叠） round 106

- feat(statistic): 新增 SeeStatistic 统计数值（标题/前缀后缀/精度/动画/趋势） round 105

> > - <Badge type="tip" text="优化" /> MP 套件：Lazyload / Filter / Drag / FixedNav（round 104）
> > - <Badge type="tip" text="新增" /> 新增 Filter 筛选面板：多分组单选/多选、重置与确认（round 103）
> > - <Badge type="tip" text="新增" /> 新增 Lazyload 懒加载：进入视口再渲染插槽，支持 offset / 占位高度 / unload（round 102）
> > - <Badge type="tip" text="优化" /> 单元测试：Link / Text；清理 Avatar stub 与 LoadMore/Album lint（round 101）
> > - <Badge type="tip" text="优化" /> 单元测试：Input / Tag / Badge 套件（round 100）
> > - <Badge type="tip" text="新增" /> 新增 Drag 拖拽容器：轴向限制、边界与松手吸边（round 99）
> > - <Badge type="tip" text="新增" /> 新增 FixedNav 悬浮导航：贴边展开收起、遮罩与插槽（round 98）
> > - <Badge type="tip" text="新增" /> 新增 Album 相册：宫格布局、+N 角标、联动 ImagePreview（round 74）

> > - <Badge type="tip" text="新增" /> 新增 Transition 过渡动画：fade / slide / zoom 等声明式显隐动效（round 73）

> > - <Badge type="tip" text="优化" /> 主题：暗色阴影加深；FloatingBubble / FloatingPanel / Tour / Highlight 改用 --see-\*-shadow / --see-highlight-mark-color 令牌（round 72）

> > - <Badge type="tip" text="优化" /> Avatar / AvatarGroup / Tour：前景色改用 --see-dark-text；Avatar 主色回退值与组件库统一为 #3c9cff

> > - <Badge type="tip" text="新增" /> 新增 Highlight 文本高亮：多关键词、大小写、自动转义与自定义高亮样式

> > - <Badge type="tip" text="新增" /> 新增 FloatingBubble 浮动气泡：可拖拽、轴向限制、松手吸边、受控 offset

> > - <Badge type="tip" text="新增" /> 新增 ContactEdit 联系人编辑：姓名/电话/默认联系人，保存与删除

> > - <Badge type="tip" text="新增" /> 新增 AddressEdit 地址编辑：姓名/电话/地区/详细地址/邮编/默认地址，保存与删除

> > - <Badge type="tip" text="优化" /> Cascader：isClearable 清除、separator 分隔符、isCloseOnSelectLeaf 叶子自动确认开关、onClear / clear()

> > - <Badge type="tip" text="新增" /> Fab：可拖拽（isDraggable）、轴向限制、松手吸边（isMagnet）与 onDragEnd

> > - <Badge type="tip" text="新增" /> 新增 Sku 商品规格：规格树库存联动、数量步进、加入购物车/立即购买弹层

> > - <Badge type="tip" text="新增" /> ImagePreview：双击/捏合缩放、maxZoom/doubleTapZoom、缩放时禁用滑动，onScale 事件

> > - <Badge type="tip" text="优化" /> CircleProgress：新增 fillColor / textColor / textSize / startPosition（top|right|bottom|left），演示页补齐起始方位、填充与逆时针

> > - <Badge type="tip" text="新增" /> 新增 PasswordInput 密码输入框：基于 SeeCode 薄封装，默认遮罩与数字键盘

> > - <Badge type="tip" text="新增" /> 新增 CouponList 优惠券列表：可用/不可用 Tab、选中、空状态，内嵌 SeeCoupon

> > - <Badge type="tip" text="新增" /> 新增 ContactList 联系人列表：选中、默认标签、编辑与新建

> > - <Badge type="tip" text="新增" /> 新增 ContactCard 联系人卡片：添加态 / 编辑态、可点击编辑、无障碍 role

> > - <Badge type="tip" text="优化" /> 更多彩色表面文字色改为 `--see-dark-text`（Coupon/Table/Steps/Tabbar/Tabs/Toast/Tag/Calendar 等）

> > - <Badge type="tip" text="新增" /> 新增 Barrage 弹幕：多通道、颜色/速度、list 与 add() 动态投放

> > - <Badge type="tip" text="新增" /> 新增 RollingText 翻滚文本：数字/字符翻滚动画，支持方向、停止顺序与手动 start()

> > - <Badge type="tip" text="新增" /> 新增 Area 省市区选择：支持 areaList / 树形 options、2/3 列、确认返回码路径与文案

> > - <Badge type="tip" text="新增" /> 新增 AddressList 地址列表：选中、默认标签、不可配送分组、编辑与新增

> > - <Badge type="tip" text="新增" /> 新增 GoodsAction 商品导航：图标按钮（徽标/红点）+ 主操作按钮，安全区与固定底部

> > - <Badge type="tip" text="新增" /> 新增 SubmitBar 提交订单栏：合计金额、提示文案、提交按钮、安全区与固定底部

> > - <Badge type="tip" text="优化" /> AI registry / web-types：props 独立 `default` 字段；`@default` 支持引号内空格（如 CSS var()）

> > - <Badge type="tip" text="优化" /> 主题语义别名补齐（text-color / fill-color / skeleton 等），暗色模式可随 CSS 变量切换；Image/Badge/Fab/Sidebar/Signature/Coupon 硬编码色改为主题 token

> > - <Badge type="tip" text="优化" /> pages/tests vue-tsc 清零：演示页原生 button 类型、SwipeAction primary、Table pagination 默认值推断；CI 增加 typecheck:all

> > - <Badge type="tip" text="新增" /> 新增 PullRefresh 下拉刷新：自定义文案/插槽、阻尼与触发距离、成功态，支持 v-model:refreshing / finish()

> > - <Badge type="tip" text="新增" /> 新增 Signature 签名板：笔触颜色/宽度、清空与导出

> > - <Badge type="tip" text="新增" /> 新增 ShareSheet 分享面板：宫格渠道、一维/多行选项、取消按钮（基于 Popup）

> > - <Badge type="tip" text="新增" /> 新增 Sidebar 侧边导航：徽标/红点、禁用项、选中指示条与自定义宽度/颜色

> > - <Badge type="tip" text="新增" /> 新增 Fab 悬浮按钮：贴边位置、主题色、尺寸/形状、图标文字与自定义插槽

> > - <Badge type="tip" text="新增" /> 新增 CircleProgress 环形进度条：状态色、自定义直径/环宽、中心文案插槽，CSS 半环跨端实现

> > - <Badge type="tip" text="新增" /> 新增 Space 间距组件：水平/垂直方向、small/middle/large 与自定义尺寸、对齐、换行、子项拉伸

> > - <Badge type="tip" text="新增" /> 无障碍增强：Tabs / TabPane / Modal 按钮 / Checkbox(Group) / Radio(Group) / Slider / Navbar / Form / FormItem 补齐 role 与常用 aria

> > - <Badge type="tip" text="新增" /> 无障碍基础：Switch / Button / LoadingPage / NoNetwork / Empty / Overlay / Popup 补齐 role 与常用 aria 属性（H5 屏幕阅读器可用；小程序端按平台能力渐进增强）

> > - <Badge type="tip" text="优化" /> test:mp 用例扩展：覆盖 NoNetwork（uni 网络 API / tap）、LoadingPage isShowMessage、SkeletonGlobal rows

> > - <Badge type="warning" text="修复" /> AI registry 解析：多行 JSDoc 中 `@default` 不再覆盖属性说明，`llms-full` / web-types / MCP 可同时保留描述与默认值
