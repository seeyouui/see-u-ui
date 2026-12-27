# SeeYouUI 组件库 · AI 协作规则

本项目使用 **SeeYouUI (see-u-ui)** —— 基于 uni-app + Vue3 + TypeScript 的跨端组件库。生成代码时请遵循以下约定。

## 核心约定

- **标签前缀**：所有组件以 `see-` 开头，如 `<see-button>`、`<see-input>`。
- **组件名**：PascalCase，如 `SeeButton`、`SeeInput`。
- **布尔属性**：以 `is` 前缀命名，如 `isDisabled`、`isReadonly`、`isClearable`、`isHollow`。
- **事件**：模板绑定名统一 kebab-case，内部 emit `onXxx` 对应模板 `@on-xxx`，如 `<see-input @on-change="fn" />`；个别原生语义事件保持原名，如 `<see-button @click="fn" />`。
- **双向绑定**：表单类组件支持 `v-model`，如 `<see-input v-model="value" />`。

## 引入方式

```ts
// 全局注册（main.ts）
import SeeYouUI from 'see-u-ui'
app.use(SeeYouUI)

// 或按需引入
import { SeeButton, SeeInput } from 'see-u-ui'
```

> uni_modules 用户配置 easycom 后可在模板中直接使用 `<see-xxx>`，编译器会按需导入组件。

## 组件清单（213 个）

### 基础组件

- `<see-album>` — 图片宫格相册，支持单图/多图布局、最大展示数与 +N 角标，点击可联动 ImagePreview 全屏预览。 例：`<see-album :urls="urls" />`
- `<see-avatar>` — 用户头像：支持图片、文字首字母与图标占位，可配置尺寸与圆形/方形形状，适合列表与个人中心。 例：`<see-avatar src="https://www.seeuui.cn/logo.png" />`
- `<see-avatar-group>` — 叠放展示多个头像，超出 max 显示 +N 溢出徽标，适合协作成员与评论列表。 例：`<see-avatar-group :avatars="[{ text: 'A' }, { text: 'B' }, { src: 'https://www.seeuui.cn/logo.png' }]" />`
- `<see-badge>` — 徽标数组件，用于显示未读消息数量、状态提示等，支持圆点/数字两种形式、主题色、最大值溢出、绝对定位与显隐动画 例：`<see-badge :value="5" type="error"></see-badge>`
- `<see-barcode>` — 依赖无关的 Code128（子集 B）条形码：SVG 跨端渲染，支持尺寸/颜色/静区与可读文字，适合物流单号、商品编码与票务核销。 例：`<see-barcode value="SEE-U-UI-2026" />`
- `<see-button>` — 基于 uni-app button 二次封装，支持 5 种预置类型、4 种尺寸、镂空、水波纹与自定义颜色。 例：`<see-button title="默认按钮" />`
- `<see-config>` — 全局配置注入组件，作为应用根容器提供主题（明暗）、主题色 CSS 变量与全局骨架屏能力，内容通过默认插槽渲染 例：`<see-config>`
- `<see-highlight>` — 按关键词高亮文本片段，支持多关键词、大小写、自动转义与自定义高亮样式，适合搜索结果与关键词标注。 例：`<see-highlight source-string="欢迎使用 SeeYouUI 组件库" keywords="SeeYouUI" />`
- `<see-icon>` — 图标组件，支持 Unicode 字符、图片路径、自定义图标字体等 例：`<see-icon name="checkmark" />`
- `<see-image>` — 基于 uni-app image 二次封装的图片组件，集成加载动画、错误占位、点击预览、遮罩层与淡入效果 例：`<see-image src="https://www.seeuui.cn/logo.png" width="80px" height="80px" :radius="8" />`
- `<see-link>` — 超链接文本组件，支持预置主题色、自定义颜色与下划线，点击可跳转 http/tel/mailto（小程序端复制链接到剪贴板） 例：`<see-link text="这是SeeYouUI的官方文档" type="primary" href="https://www.seeuui.cn" />`
- `<see-qrcode>` — 依赖无关的二维码：字节模式 + L/M/Q/H 纠错，SVG 渲染跨端，支持尺寸/颜色/边距/中心图标，适合分享链接、付款码与邀请码。 例：`<see-qrcode value="https://www.seeuui.cn" />`
- `<see-tag>` — 标签组件，用于标记与分类，支持 6 种主题类型、dark/light/plain 三种效果、大小、圆角、可关闭与自定义颜色，文本通过默认插槽传入 例：`<see-tag>默认</see-tag>`
- `<see-text>` — 多功能文本组件，通过 mode 处理普通文本/链接/电话/日期/时间距今/金额，并支持数字滚动与打字机效果 例：`<see-text text="我的愿望是世界上没有加班" type="primary"></see-text>`
- `<see-text-ellipsis>` — 对长文本按行数省略，支持展开/收起与首/中/尾省略位置，适合列表摘要、详情导读等场景。 例：`<see-text-ellipsis content="这是一段很长的文本，超出一行后会省略并显示展开按钮。" />`
- `<see-transition>` — 声明式进入/离开过渡，内置 fade / slide / zoom 等动画，基于 useTransition，适合包裹任意内容做显隐动效。 例：`<see-transition :show="show" name="fade">`

### 表单组件

- `<see-agreement>` — 协议勾选行：复选框 + 前缀文案 + 可点击的协议链接，支持 shake 提示未勾选，常用于登录、注册与下单确认。 例：`<see-agreement v-model="agreed" :links="[{ text: '《用户协议》' }, { text: '《隐私政策》' }]" />`
- `<see-amount-input>` — 金额输入框：默认联动 SeeNumberKeyboard（decimal），支持货币符号、小数位、最大/最小值与清空。 例：`<see-amount-input v-model="amount" is-clearable />`
- `<see-auto-complete>` — 自动补全输入框：支持静态过滤与异步防抖联想、匹配片段高亮、H5 键盘导航、自定义选项插槽与全端兼容。 例：`<see-auto-complete v-model="keyword" :options="options" is-clearable />`
- `<see-calendar>` — 日历,支持单选/多选/范围三种选择模式,可设最小最大日期、自定义格子文案、月份水印及底部确认按钮 例：`<see-calendar v-model="date" mode="single" @on-confirm="handleConfirm" />`
- `<see-cascader>` — 级联选择器,逐级选择有层级关系的选项,v-model 绑定值路径数组,支持懒加载、可清空、自定义分隔符、叶子自动确认开关、自定义键名、toolbar 与标签页切换 例：`<see-cascader v-model="value" :options="options" @on-confirm="handleConfirm" />`
- `<see-check-button>` — 单选/多选标签按钮组：适合筛选、快捷选项与表单标签选择，支持 max、block、round 与自定义选项插槽。 例：`<see-check-button v-model="value" :options="options" />`
- `<see-check-list>` — 基于单元格的可勾选列表：单选/多选、最大数量、禁用项、inset 分组；适合设置项与筛选条件。 例：`<see-check-list v-model="checked" :options="options" />`
- `<see-checkbox>` — 复选框,可单独使用绑定布尔值,也可置于 see-checkbox-group 内多选,支持半选、边框、选中色与尺寸 例：`<see-checkbox v-model="checked">同意协议</see-checkbox>`
- `<see-checkbox-group>` — 复选框组容器,统一管理内部 see-checkbox 的多选状态,v-model 绑定数组,支持最多/最少可选数量、整组禁用与行内排列 例：`<see-checkbox-group v-model="list" @on-change="handleChange">`
- `<see-code>` — 验证码/短密码输入框,固定格数分格显示,支持 box/line/bottom 样式、遮罩圆点、数字或文本键盘及输入完成回调 例：`<see-code v-model="code" :length="4" @on-complete="handleComplete" />`
- `<see-color-picker>` — HSV 颜色选择：饱和度/明度面板 + 色相条，可选 Alpha 与预设色板，输出 hex，适合主题色、标注色与设计工具场景。 例：`<see-color-picker v-model="color" />`
- `<see-datetime-picker>` — 日期时间选择器,滚轮选择,支持 date/time/datetime/year-month/month-day 类型,可限定最小最大日期时间与秒显示 例：`<see-datetime-picker v-model="value" type="date" @on-confirm="handleConfirm" />`
- `<see-form>` — 通过 model 绑定表单数据，rules 定义校验规则。统一管理 see-form-item 的标签位置、尺寸、禁用状态、校验和重置。多个字段可复用带 g 或 y 标志的 pattern，每次校验从字符串开头开始。 例：`<see-form :model="formData" :rules="rules" ref="formRef">`
- `<see-form-item>` — 表单项,配合 see-form 使用,通过 field 关联字段,提供标签、必填星号、校验错误提示,支持覆盖标签宽度/位置与自定义规则 例：`<see-form-item label="用户名" field="username">`
- `<see-img-cropper>` — 图片裁剪弹层：固定裁剪框内拖动/捏合缩放图片，支持旋转与导出，适合头像、封面等上传前二次裁切场景。 例：`<see-img-cropper v-model:show="show" :src="src" @on-confirm="onConfirm" />`
- `<see-input>` — 文本输入框，支持 text/number/password 等类型、清除按钮、字数统计、前后缀图标、密码切换及格式化，可接入表单校验 例：`<see-input v-model="value" placeholder="请输入内容" />`
- `<see-input-tag>` — 多标签输入框：支持回车/分隔符/失焦生成标签、退格移除、去重、数量上限与快捷推荐标签。 例：`<see-input-tag v-model="tags" placeholder="输入后回车或逗号添加" is-clearable />`
- `<see-keyboard>` — 自定义弹出键盘,支持 number/card/idcard/text 类型、安全随机排列、toolbar、确认删除按钮及遮罩安全区适配 例：`<see-keyboard v-model="show" type="number" @on-input="handleInput" @on-delete="handleDelete" />`
- `<see-license-plate>` — 车牌号分格展示与输入：省份 + 字母 + 分隔点 + 序号，支持新能源 8 位、当前格高亮与格子点击，配合键盘使用。 例：`<see-license-plate v-model="plate" is-active :active-index="2" />`
- `<see-number-box>` — 数字步进器，通过加减按钮或输入调整数值，支持最小/最大值、步长、小数位数、异步模式与尺寸 例：`<see-number-box v-model="value" />`
- `<see-number-keyboard>` — 底部弹出数字键盘：支持 number/decimal/idcard/custom 模式、随机排序、安全区适配与遮罩关闭。 例：`<see-number-keyboard v-model:show="show" @onInput="onInput" @onDelete="onDelete" />`
- `<see-password-input>` — 密码输入框。基于 SeeCode 的薄封装，默认遮罩与数字键盘，适用于支付密码与验证码场景。 例：`<see-password-input v-model="value" @on-complete="onComplete" />`
- `<see-password-strength>` — 密码强度指示器：根据长度与字符种类评估弱/中/强/很强，展示分段进度与等级文案。 例：`<see-input v-model="pwd" type="password" />`
- `<see-picker>` — 滚轮选择器,支持单列、多列及联动三种模式,通过 columns 传选项,可自定义键名、toolbar 与可见项数 例：`<see-picker v-model="value" :columns="columns" @on-confirm="handleConfirm" />`
- `<see-radio>` — 单选框,通过 label 指定选项值,通常置于 see-radio-group 内实现单选,支持边框、选中色与尺寸 例：`<see-radio-group v-model="selected">`
- `<see-radio-group>` — 单选框组容器,统一管理内部 see-radio 的单选状态,v-model 绑定选中值,支持整组禁用/只读、行内排列与选中色 例：`<see-radio-group v-model="selected" @on-change="handleChange">`
- `<see-rate>` — 星级评分，支持自定义星星数量、半星、颜色、图标、间距，可只读展示或点击清除 例：`<see-rate v-model="value" />`
- `<see-search>` — 搜索框，支持占位提示、清除按钮、右侧操作按钮、round/square 形状及尺寸，键盘确认触发搜索 例：`<see-search v-model="value" placeholder="请输入搜索内容" @on-search="handleSearch" />`
- `<see-select>` — 下拉选择器,支持单选/多选、搜索过滤、远程搜索、分组、清除及标签数限制,options 用 label/value 结构 例：`<see-select v-model="value" :options="options" placeholder="请选择" @on-change="handleChange" />`
- `<see-send-code>` — 发送验证码按钮：支持倒计时、beforeSend 异步校验、手动 start/reset，以及文字/按钮两种外观。 例：`<see-send-code @onSend="sendSms" />`
- `<see-signature>` — 手写签名板。支持笔触颜色/宽度、清空与导出图片，适用于合同签署、确认回执等场景。 例：`<see-signature ref="signRef" placeholder="请在此签名" @on-change="onChange" />`
- `<see-slide-verify>` — 滑块人机验证组件：支持触摸与鼠标拖动、自定义通过阈值与配色、验证耗时回调与编程式重置。 例：`<see-slide-verify v-model="verified" @onSuccess="onPass" />`
- `<see-slider>` — 滑动选择器，拖动滑块选择数值，支持范围选择、垂直模式、步长刻度、值展示与自定义颜色 例：`<see-slider v-model="value" :min="0" :max="100" />`
- `<see-switch>` — 开关选择器，在开/关两种对立状态间切换，支持自定义选中值、颜色、文字描述与 small/default/large 尺寸 例：`<see-switch v-model="value" />`
- `<see-textarea>` — 多行文本域，支持字数统计、自动增高、指定行数、清除按钮及键盘确认类型，可接入表单校验 例：`<see-textarea v-model="value" placeholder="请输入内容" />`
- `<see-time-select>` — 按固定步长生成可选时间点（如 09:00 / 09:30），底部弹层点选；适合预约、排班与营业时段选择，区别于滚轮 DatetimePicker。 例：`<see-time-select v-model="time" start="09:00" end="18:00" :step="30" />`
- `<see-upload>` — 文件上传,v-model 绑定文件列表,支持图片/视频/文件类型、多选、数量与大小限制、预览、删除、压缩及自定义上传函数 例：`<see-upload v-model="fileList" accept="image" :max-count="9" @on-change="handleChange" />`

### 布局组件

- `<see-box>` — 基础布局容器，通过属性快捷配置内边距、外边距、背景色、圆角、阴影、边框，并内置 Flex 布局（方向/对齐/换行/间距）。 例：`<see-box padding="20rpx" bg-color="#f5f5f5" radius="16rpx" shadow="medium">`
- `<see-card>` — 卡片容器组件，支持标题、副标题、头部/底部插槽，可配置阴影、圆角、边框，并提供点击事件。 例：`<see-card title="卡片标题" sub-title="副标题">`
- `<see-cell>` — 列表单元格组件，支持图标、标题、描述、右侧值、箭头，可设必填星号、跳转链接及点击反馈。 例：`<see-cell title="标题" value="内容" />`
- `<see-cell-group>` — 单元格分组容器：标题、圆角卡片（inset）、外边框；自动去掉末行 Cell 底边框，适合设置页与表单列表。 例：`<see-cell-group title="设置"><see-cell title="昵称" value="Mike" is-link /><see-cell title="手机号" value="138****0000" /></see-cell-group>`
- `<see-divider>` — 水平/垂直分割线，支持虚线、hairline、中间文案与左右对齐；纯线条场景可继续使用 SeeLine 例：`<see-divider content="文本" />`
- `<see-drag>` — 通用拖拽容器：限制轴向、边界内移动、松手吸边与受控 offset，适合包裹任意内容做可拖动悬浮块。 例：`<see-drag><view class="box">拖我</view></see-drag>`
- `<see-grid>` — 宫格布局容器，搭配 see-grid-item 使用，可配置列数、间距、边框、正方形及点击反馈，子项支持图标、文字与跳转。 例：`<see-grid :columns="4" :border="true">`
- `<see-layout>` — 基于 Flex 的 24 列栅格布局容器，搭配 see-layout-item 使用，子项通过 span 占列、offset 偏移或自定义 flex。 例：`<see-layout :gap="20">`
- `<see-lazyload>` — 通用懒加载容器：进入视口后再渲染默认插槽，支持预加载边距、占位高度、离开卸载与强制显示，适合长列表卡片、重型区块与首屏之外的内容。 例：`<see-lazyload height="200"><see-image src="https://example.com/a.jpg" /></see-lazyload>`
- `<see-line>` — 水平或垂直分割线，支持实线/虚线、自定义颜色、粗细、长度和外边距。 例：`<see-line color="#e5e5e5" margin="20rpx 0" />`
- `<see-loading-icon>` — 加载动画图标，支持 spinner / circular / dots / pulse 四种类型，可自定义尺寸、颜色和动画速度。 例：`<see-loading-icon type="spinner" size="60rpx" color="#3c9cff" />`
- `<see-loading-page>` — 页面/区域加载状态遮罩，内置加载动画与提示文字，可选全屏，支持自定义图标类型、大小、背景和层级。 例：`<see-loading-page :loading="isLoading" message="加载中...">`
- `<see-no-network>` — 无网络提示组件，可自动监听设备网络状态并在断网时显示提示，支持手动重试、全屏及自定义文案。 例：`<see-no-network @on-retry="handleRetry" @on-network-change="handleChange" />`
- `<see-overlay>` — 全屏半透明遮罩层，常用于弹窗、抽屉的背景，支持点击关闭、渐显动画、自定义背景色、透明度与层级。 例：`<see-overlay v-model:show="show" @on-click="show = false" />`
- `<see-safe-area>` — 页面安全区适配：按 top/bottom/left/right/all 自动填充 env(safe-area-inset-\*)，可叠加 offset，适合底部操作条、顶部状态栏占位与全面屏边距。 例：`<see-safe-area position="bottom"><view>底部内容</view></see-safe-area>`
- `<see-scroll-list>` — 横向滚动列表，基于数据数组渲染列表项，支持自定义项内容、项间距、滚动条及触底/触顶加载更多事件。 例：`<see-scroll-list :list="['推荐', '热门', '关注', '科技', '财经']">`
- `<see-skeleton>` — 骨架屏占位组件，加载时按配置显示头像、标题、多行占位块，支持行数/行宽/形状及闪烁动画，加载完成显示插槽内容。 例：`<see-skeleton :loading="isLoading" :rows="3">`
- `<see-skeleton-global>` — 全局全屏骨架屏，内置导航栏+卡片预设布局，由 useSkeletonGlobal 的 show/hide 控制显隐，可自定义行数、动画与颜色。 例：`<template>`
- `<see-space>` — 设置元素之间的间距。支持水平/垂直方向、预设或自定义间距、对齐、换行与子项拉伸，适合按钮组、标签组等场景。 例：`<see-space>`
- `<see-sticky>` — 吸顶组件：页面或 scroll-view 滚动时固定内容；支持 offsetTop、container 边界限制，以及 scrollTop / check() 与小程序 scroll-view 联动。 例：`<see-sticky :offset-top="0">`
- `<see-swiper>` — 轮播图组件，基于数据渲染图片/自定义内容，支持自动播放、循环、dots/digital 指示器及切换、点击事件。 例：`<see-swiper :list="list" height="300rpx" @on-click="onItemClick" @on-change="onChange" />`
- `<see-waterfall>` — 瀑布流布局：index 轮询与 shortest 最短列；onClick 回传全局下标；支持触底加载。 例：`<see-waterfall :list="list" :columns="2" />`

### 数据组件

- `<see-barrage>` — 轻量弹幕组件，支持多通道、自定义颜色/速度，可通过 list 或 add() 动态投放。 例：`<see-barrage :list="[{ text: '你好 SeeYouUI' }, { text: '弹幕来了', color: '#3c9cff' }]" />`
- `<see-circle-progress>` — 环形进度展示：状态色、自定义直径/环宽、起始方位、填充色与中心文案插槽，CSS 半环跨端实现。 例：`<see-circle-progress :percentage="65" />`
- `<see-count-down>` — 倒计时组件，用于验证码、活动、支付剩余时间与订单超时场景，支持自定义格式、毫秒级、服务端时间校准与作用域插槽 例：`<see-count-down :time="60000" @on-finish="onFinish" />`
- `<see-count-to>` — 数字滚动组件，用于统计卡片、金额变化与数据大屏，支持起止值、缓动动画、小数位、千分位分隔与前后缀 例：`<see-count-to :startVal="0" :endVal="2024" />`
- `<see-descriptions>` — 成组展示多个只读字段：支持多列、边框、水平/垂直排版与自定义插槽，适合详情页与订单信息。 例：`<see-descriptions title="用户信息" :items="[{ label: '姓名', value: '张三' }, { label: '手机', value: '138****0000' }]" />`
- `<see-indicator>` — 独立页码/轮播指示器：dots/line/number 三种形态，支持横向/纵向与点击切换，可搭配自定义轮播或分页内容使用。 例：`<see-indicator :count="5" v-model="current" />`
- `<see-line-progress>` — 线形进度条组件，用于任务/上传/步骤进度展示，支持 normal/success/warning/error 状态、条纹动画、内外文本与圆角 例：`<see-line-progress :percentage="50" />`
- `<see-list>` — 基础数据列表容器，统一处理加载/空/错误/完成状态、上拉加载更多、分组与分割线，列表项通过 item 插槽渲染 例：`<see-list :list="['苹果', '香蕉', '橙子']">`
- `<see-load-more>` — 列表底部加载状态条，支持 more / loading / finished / error 四态、自定义文案与分割线，适合搭配自定义滚动列表使用。 例：`<see-load-more :status="status" @on-load="onLoad" />`
- `<see-marquee>` — 通用无限跑马灯：支持左右/上下方向、速度/间距/延迟、触摸暂停与受控暂停，默认插槽可放文字、标签或图片，适合公告、品牌墙与活动条。 例：`<see-marquee text="欢迎使用 SeeYouUI 组件库，跨端 · 主题化 · 开箱即用" />`
- `<see-rolling-text>` — 数字/字符翻滚动画组件，适合金额跳动、统计展示与抽奖结果等场景，支持方向、停止顺序与手动 start()。 例：`<see-rolling-text :text="1234" :start-text="0" />`
- `<see-statistic>` — 展示指标数值：标题、前缀/后缀、千分位与精度、可选滚动动画与涨跌趋势，适合仪表盘、数据卡片与运营概览。 例：`<see-statistic title="活跃用户" :value="112893" />`
- `<see-table>` — 功能完整的表格组件，支持列配置、边框斑马纹、固定表头/列、排序、多选、行展开、树形数据、分页与虚拟滚动 例：`<see-table :columns="columns" :data="data" row-key="id" :border="true" :stripe="true" />`
- `<see-timeline>` — 垂直时间轴：展示事件节点、时间与内容，支持自定义节点色/图标、空心点与倒序，适合物流轨迹、审核记录与动态流。 例：`<see-timeline :items="[{ title: '下单', time: '10:00', content: '已创建订单' }, { title: '发货', time: '12:00' }]" />`
- `<see-virtual-list>` — 虚拟列表组件，仅渲染可视区域项以承载海量数据，支持固定/动态高度、横向滚动、缓冲区与触底加载 例：`<see-virtual-list :list="list" :itemHeight="50" height="400px">`

### 反馈组件

- `<see-action-sheet>` — 从底部弹出的操作菜单，通过 actions 配置选项列表（支持图标、描述、禁用、加载态），v-model 控制显隐，可选带取消按钮 例：`<see-action-sheet v-model:show="show" :actions="actions" @on-select="onSelect" />`
- `<see-alert>` — 页面内联的警告提示条，支持 success/error/warning/info 四种类型与 light/dark/border 三种效果，可选图标、可关闭、可折叠长内容 例：`<see-alert type="info" title="信息提示" content="这是一条信息提示" />`
- `<see-collapse>` — 折叠面板容器，配合 see-collapse-item 子项使用，v-model 绑定展开项 name 数组，支持手风琴模式（isAccordion）与子项图标、禁用、懒加载 例：`<see-collapse v-model="activeNames" @on-change="onChange">`
- `<see-copy>` — 点击即复制文本到剪贴板的包裹容器，通过 text 指定内容，复制成功可自动弹 Toast 提示，支持成功/失败事件回调 例：`<see-copy text="要复制的文字内容" @on-success="onSuccess">`
- `<see-curtain>` — 活动/公告幕帘弹窗：居中展示图片或自定义内容，可配置关闭按钮位置、点击跳转与遮罩关闭，适合开屏活动与运营公告。 例：`<see-curtain v-model:show="show" src="https://www.seeuui.cn/logo.png" />`
- `<see-drawer>` — 侧边抽屉面板：从左侧或右侧滑出，支持标题栏/关闭按钮、页脚插槽、自定义宽度与 beforeClose，适合导航菜单、筛选与详情侧栏。 例：`<see-drawer v-model:show="show" title="菜单">`
- `<see-floating-bubble>` — 可拖拽浮动气泡：支持轴向限制、松手吸边、受控 offset，适合客服入口、活动入口等页面级悬浮交互。与 Fab 相比更偏自由拖拽与受控位置。 例：`<see-floating-bubble icon="💬" @on-click="onOpen" />`
- `<see-floating-panel>` — 固定在页面底部的可拖拽浮动面板，支持多锚点吸附、内容区拖拽开关与安全区，适合地图详情、商品导购等附加信息场景。 例：`<see-floating-panel>`
- `<see-image-preview>` — 全屏图片预览：左右滑动、双击/捏合缩放、页码指示、关闭按钮与点击关闭，H5 / 小程序 / App 通用。 例：`<see-image-preview v-model:show="show" :images="images" :start-position="0" @on-change="onChange" />`
- `<see-modal>` — 居中弹出的模态对话框，v-model:show 控制显隐，支持标题/内容/确认取消按钮、确认按钮类型与加载态、beforeClose 钩子；同时提供命令式 API modal.confirm() / modal.alert() 返回 Promise 例：`<see-modal v-model:show="show" title="提示" content="确认删除该数据？" confirm-type="danger" @on-confirm="onConfirm" @on-cancel="onCancel" />`
- `<see-notice-bar>` — 横向滚动的通知栏，内容超长时自动跑马灯滚动，支持 info/warning/error 类型、左右图标、可关闭，以及 vertical 多条消息垂直轮播 例：`<see-notice-bar text="这是一条通知消息，内容超出时会自动滚动" type="warning" :is-closable="true" @on-close="onClose" />`
- `<see-notify>` — 从顶部滑入的全局消息通知条，支持 success/error/warning/info 四种类型、自定义颜色与时长；主要通过命令式 API notify.success() / notify.error() 等调用 例：`import { notify } from '@/uni_modules/see-u-ui'`
- `<see-popconfirm>` — 点击触发器后弹出附带确认/取消的气泡，适合删除、提交等高危轻量确认；基于 Popover，支持位置、警示图标与 beforeClose。 例：`<see-popconfirm v-model:show="show" content="确定删除该项吗？" @on-confirm="onDelete">`
- `<see-popover>` — 依附于触发元素的气泡卡片，默认插槽为触发器、#content 插槽为气泡内容，支持 12 个弹出方位、click/hover/manual 触发方式与箭头、关闭按钮 例：`<see-popover v-model:show="show" position="bottom" trigger="click">`
- `<see-popup>` — 基础弹出层容器，v-model:show 控制显隐，支持 top/bottom/left/right/center 五个弹出方向、遮罩、圆角、关闭按钮与安全区适配，是多数弹层组件的底层实现 例：`<see-popup v-model:show="show" position="bottom">`
- `<see-pull-refresh>` — 下拉刷新容器。支持自定义文案/插槽、阻尼与触发距离、成功态提示，以及 v-model:refreshing / finish() 控制刷新结束。跨端触摸实现，可配合 scrollTop 在 scroll-view 内使用。 例：`<see-pull-refresh v-model:refreshing="refreshing" @on-refresh="onRefresh">`
- `<see-result>` — 操作结果反馈页：success / error / info / warning / waiting 状态图标与文案，支持主/次操作按钮与自定义插槽，适合支付、提交、审核结果等场景。 例：`<see-result status="success" title="支付成功" description="订单已提交" primary-text="查看订单" @on-primary="goOrder" />`
- `<see-share-sheet>` — 底部弹出的分享面板，以宫格展示分享渠道。支持一维/多行选项、取消按钮；选项可开启 isNativeShare 走 H5 Web Share / App uni.share。 例：`<see-share-sheet v-model:show="show" title="立即分享给好友" :options="options" @on-select="onSelect" />`
- `<see-swipe-action>` — 滑动单元格，左右滑动内容区露出操作按钮，通过 leftActions/rightActions 配置按钮（支持样式、图标、背景色），常用于列表项的删除、置顶等操作 例：`<see-swipe-action :right-actions="actions" @on-click="onClick">`
- `<see-toast>` — 轻量的全局消息轻提示，支持 success/error/warning/info/loading 类型与 top/center/bottom 位置；主要通过命令式 API toast.success() / toast.loading() 等调用 例：`<script setup lang="ts">`
- `<see-tooltip>` — 轻量文字提示气泡，默认插槽为触发元素、content 属性为提示文字，支持 12 个方位、longpress/hover/click/manual 触发方式与 dark/light 两种效果 例：`<see-tooltip content="这是一段提示文字" position="top">`

### 导航组件

- `<see-affix>` — 将元素固钉在视口顶部或底部：支持 offsetTop / offsetBottom、容器边界与 scroll-view 联动，适合导航条与底栏。 例：`<see-affix :offset-top="0">`
- `<see-anchor>` — 页面章节锚点导航：点击滚动定位、滚动高亮当前节，支持垂直/水平布局与受控 modelValue / scrollTop，适合长文与文档页。 例：`<see-anchor :items="[{ href: '#intro', title: '简介' }, { href: '#api', title: 'API' }]" />`
- `<see-backtop>` — 返回顶部按钮，页面滚动超过阈值时浮现，点击平滑滚动回顶部，支持自定义位置、层级与图标插槽 例：`<template>`
- `<see-breadcrumb>` — 页面路径面包屑：支持站内 to / 外链 href、自定义分隔符、中间折叠与禁用项，适合多级详情与后台层级导航。 例：`<see-breadcrumb :items="[{ text: '首页', to: '/pages/index/index' }, { text: '分类' }, { text: '详情' }]" />`
- `<see-city-locate>` — 城市选择器，内置城市数据按首字母分组，支持搜索、GPS 定位、热门城市、最近访问历史与右侧字母索引导航 例：`<template>`
- `<see-dropdown>` — 下拉菜单容器，通过 #menu 插槽放置菜单项、#panels 插槽放置面板，管理面板展开/收起、遮罩与选项变更事件 例：`<template>`
- `<see-dropdown-item>` — 下拉菜单项，作为 see-dropdown 的 #menu 子组件，通过 name 与面板关联，显示标题与展开箭头，支持禁用 例：`<template>`
- `<see-dropdown-panel>` — 下拉菜单面板，作为 see-dropdown 的 #panels 子组件，通过 name 与菜单项关联,对应项激活时展示插槽内容 例：`<template>`
- `<see-empty>` — 空状态占位，内置默认/搜索/网络/错误/404 多种预设图标与文案，支持自定义图片、标题、描述及操作按钮 例：`<template>`
- `<see-fab>` — 页面级悬浮按钮：贴边位置、可拖拽吸边、主题色、尺寸/形状、图标文字与自定义插槽。 例：`<see-fab icon="+" @on-click="onAdd" />`
- `<see-fixed-nav>` — 贴边悬浮导航：展开收起导航项列表，支持左右贴边、遮罩、自定义按钮/列表插槽，适合商品详情快捷入口与运营悬浮菜单。 例：`<see-fixed-nav v-model:show="show" :list="list" @on-select="onSelect" />`
- `<see-footer>` — 页面底部页脚：支持链接列表、版权文案、补充说明、固定底部与安全区，适合官网、个人中心与设置页。 例：`<see-footer copyright="© 2026 SeeYouUI" :links="[{ text: '文档', url: 'https://www.seeuui.cn' }]" />`
- `<see-index-list>` — 按 indexKey 指定的已有字段分组，支持吸顶标题、侧边导航、名称搜索和虚拟滚动。拼音首字母需在数据中提供 例：`<template>`
- `<see-navbar>` — 自定义导航栏，支持标题、左右按钮、返回箭头、搜索模式、毛玻璃、安全区适配与 fixed 固定占位 例：`<template>`
- `<see-navbar-mini>` — 迷你导航栏，轻量版标题栏，支持返回按钮、自定义高度与背景色,适用于子页面顶部导航 例：`<template>`
- `<see-pagination>` — 分页器，支持 button/simple/number 三种模式，可显示总数、每页条数选择器,v-model 绑定当前页 例：`<template>`
- `<see-sidebar>` — 垂直侧边导航，用于分类切换。支持徽标/红点、禁用项、选中指示条与自定义宽度/颜色。 例：`<see-sidebar v-model="active" :items="[`
- `<see-sort-button>` — 列表/工具栏排序按钮：在升序、降序与未排序间循环切换，适合筛选条与表头旁的独立排序入口。 例：`<see-sort-button v-model="order" title="价格" @on-change="onChange" />`
- `<see-steps>` — 步骤条，展示流程进度，支持横向/纵向、圆点样式、步骤状态(等待/进行/完成/错误)与点击跳转 例：`<template>`
- `<see-subsection>` — 分段选择器,在若干互斥选项间单选切换,支持 default/button/pill 三种样式、多种尺寸与自定义选中色 例：`<template>`
- `<see-tab-pane>` — 标签页面板,作为 see-tabs 的子组件,通过 name 关联标签,支持标题、图标、徽标、红点、禁用与可关闭 例：`<template>`
- `<see-tabbar>` — 底部导航栏,通过 tabs 数组配置标签,支持徽标/红点、中央凸起按钮、毛玻璃、路由模式与底部安全区适配 例：`<template>`
- `<see-tabs>` — 标签页容器,内嵌 see-tab-pane 子组件,支持 line/card/button 样式、滑动切换、吸顶、滚动标签栏、懒加载与徽标 例：`<template>`
- `<see-tour>` — 分步高亮引导，帮助用户了解页面功能。支持步骤列表、遮罩镂空、提示面板、滚动入视、缺失元素策略与自定义高亮插槽。 例：`<see-tour v-model="show" :steps="[{ element: '#step1', content: '第一步说明' }]" />`
- `<see-tree>` — 展示层级数据，支持单选、复选框、搜索过滤与虚拟滚动。勾选只切换目标节点，展开全部可通过组件实例调用 expandAll() 例：`<template>`
- `<see-tree-select>` — 左侧导航 + 右侧选项的分类选择器，支持单选/多选、徽标与禁用，适合电商类目筛选。 例：`<see-tree-select v-model="activeId" v-model:main-active-index="mainIndex" :items="items" />`

### 内容解析

- `<see-markdown>` — Markdown 渲染组件，将 Markdown 文本解析为富文本，支持 GFM 表格/删除线/任务列表、代码高亮、图片预览与链接点击 例：`<see-markdown :content="md" />`
- `<see-parse>` — 富文本解析组件，将 HTML 字符串安全渲染为原生节点，支持标签样式注入、标签/属性白名单、图片点击预览与链接拦截 例：`<see-parse content="<h3>标题</h3><p>这是一段<b>富文本内容</b></p>" />`

### 业务组件

- `<see-address-card>` — 收货地址卡片：展示收货人、手机号、详细地址、默认标签与自定义标签，支持右侧箭头、编辑按钮与未选择地址的空状态，常用于订单确认页。 例：`<see-address-card name="张三" phone="138****0000" address="上海市黄浦区人民大道 1 号" is-default @onClick="onSelect" />`
- `<see-address-edit>` — 地址编辑表单,编辑收货人/电话/地区/详细地址/邮编与默认地址,支持保存删除与地区行点击回调,对齐 AddressList 数据结构 例：`<see-address-edit v-model="address" is-show-delete @on-save="onSave" @on-delete="onDelete" @on-click-area="openArea" />`
- `<see-address-list>` — 收货地址列表。支持选中、默认标签、不可配送分组、编辑与底部新增按钮，适用于订单确认与地址管理页。 例：`<see-address-list v-model="chosenId" :list="list" @on-add="onAdd" @on-edit="onEdit" @on-select="onSelect" />`
- `<see-approval-card>` — 审批卡片：展示审批标题、审批单号（可复制）、申请人、申请时间、金额与申请事由，支持待审批/已通过/已驳回/已撤回状态；待审批时显示驳回与同意按钮，其他状态显示查看详情按钮，常用于 OA 审批、费用报销与 SaaS 工作流。 例：`<see-approval-card title="差旅费报销" approval-no="SP202612250001" applicant="张三" apply-time="2026-12-25 10:00" :amount="1280.5" reason="上海出差交通与住宿费用" status="pending" @onApprove="onApprove" @onReject="onReject" />`
- `<see-area>` — 底部弹出的省市区选择器。支持 Vant 风格 areaList 或树形 options，可选 2/3 列，确认后返回码路径与文案。 例：`<see-area v-model:show="show" v-model="codes" :options="options" @on-confirm="onConfirm" />`
- `<see-asset-card>` — 资产卡片：展示资产名称、资产编码（可复制）、分类、型号、保管人、部门、存放位置、购置日期与资产价值，支持使用中/闲置/维修中/已借出/已报废状态；闲置时显示借用与领用按钮，使用中/已借出显示报修与归还按钮，维修中/已报废显示查看详情按钮，常用于企业固定资产、IT 设备台账与设备借用管理。 例：`<see-asset-card name="MacBook Pro 14" asset-code="ZC202612250001" category="电子设备" model="M4 Pro / 24GB" custodian="张三" department="研发部" location="总部大楼 3F-A12" purchase-date="2026-03-18" :value="16999" status="inUse" @onReturn="onReturn" @onRepair="onRepair" />`
- `<see-attendance-card>` — 考勤卡片：展示日期/班次标题、地点/Wi-Fi 标签、上班与下班打卡时间、工作时长与备注，支持待打卡/正常/迟到/早退/缺勤/请假状态；待打卡时未上班打卡显示上班打卡按钮、已上班打卡显示下班打卡按钮，迟到/早退/缺勤显示补卡与申诉按钮，正常与请假显示查看详情按钮，常用于企业 HR 考勤打卡、排班记录与异常考勤处理。 例：`<see-attendance-card title="12-25 周五 · 早班 09:00-18:00" location="总部大楼 · Wi-Fi Office-5G" status="pending" @onClockIn="onClockIn" />`
- `<see-bank-card>` — 银行卡展示卡片：银行名、卡类型、掩码/完整卡号与持卡人，适用于支付方式选择与账户列表。 例：`<see-bank-card bank-name="SeeYou Bank" card-number="6222021234567890" card-type="debit" />`
- `<see-bill-card>` — 账单卡片：展示账单标题、账单号（可复制）、账期、应缴金额、缴费截止日期与逾期天数，支持待缴费/已缴费/已逾期/已退款状态与操作按钮，常用于水电燃气账单、信用卡账单与缴费记录列表。 例：`<see-bill-card title="12 月电费账单" bill-no="BILL202612250001" period="2026-12-01 至 2026-12-31" :amount="236.5" due-date="2027-01-10" @onAction="onAction" @onCopy="onCopy" />`
- `<see-booking-card>` — 预约卡片：展示预约项目、副标题、日期、时段、地点、联系人、人数、预约编号与状态，支持待确认/已确认/已完成/已取消状态，以及取消预约与查看详情按钮，常用于服务预约、场地预订与到店预约记录。 例：`<see-booking-card title="精致洗剪吹" subtitle="静安旗舰店" date-text="2026-12-26" time-text="14:00-15:00" location="上海市静安区南京西路 100 号" :people="2" status="confirmed" @onCancel="onCancel" @onDetail="onDetail" />`
- `<see-cart-bar>` — 购物车底部栏：全选、合计金额、已选件数与结算按钮，编辑模式下切换为删除按钮，支持固定底部与安全区适配。 例：`<see-cart-bar v-model:is-checked-all="all" :checked-count="2" :total-price="148.5" @onCheckout="onCheckout" />`
- `<see-charging-card>` — 充电卡片：展示充电站名称、充电枪编号（可复制）、接口类型（直流/交流）、功率（kW）、电池 SOC 百分比与进度条、已充电量（kWh）、已充时长与费用，支持空闲/充电中/已完成/故障/已预约状态；空闲显示预约与开始充电按钮，充电中显示停止充电按钮，已完成显示查看详情与支付按钮，故障显示查看详情与报修按钮，已预约显示取消预约与开始充电按钮，常用于新能源汽车充电、充电站运营与充电订单列表。 例：`<see-charging-card station-name="科技园超级充电站" charger-code="GUN-A03" connector-type="直流快充" :power="120" :soc="62" :energy="18.6" duration="00:25:40" :amount="27.9" status="charging" @onStop="onStop" />`
- `<see-check-in>` — 每日签到卡片：展示连续签到天数、每日签到状态与奖励，支持签到按钮、今日已签到状态、日期点击与底部提示，常用于会员中心与积分任务。 例：`<see-check-in :streak="2" :days="days" tip="连续签到 7 天可领取额外奖励" @onCheckIn="onCheckIn" />`
- `<see-clinic-card>` — 就诊卡片：展示医院与科室、医生姓名与职称、就诊号/排队号（可复制）、就诊人、就诊时间与诊室/楼层、挂号费，支持已预约/候诊中/就诊中/已完成/已取消/已过号状态；已预约显示取消预约与签到按钮，候诊中显示查看排队按钮，就诊中显示查看详情按钮，已完成显示重新预约与查看报告按钮，已取消与已过号显示查看详情与重新预约按钮，常用于互联网医院、门诊挂号与就诊记录列表。 例：`<see-clinic-card hospital="市第一人民医院" department="心血管内科" doctor-name="王医生" doctor-title="主任医师" queue-no="A012" patient-name="张三" appointment-time="2026-12-26 09:30" room="门诊楼 3F 305" :fee="25" status="booked" @onCheckIn="onCheckIn" @onCancel="onCancel" />`
- `<see-contact-card>` — 订单页联系人卡片。支持添加态与编辑态，展示姓名与电话，适用于确认订单与收货人信息入口。 例：`<see-contact-card type="add" @on-click="onAdd" />`
- `<see-contact-edit>` — 联系人编辑表单,编辑姓名/电话与默认联系人,支持保存删除与校验,对齐 ContactList / ContactCard 例：`<see-contact-edit v-model="contact" is-show-delete @on-save="onSave" @on-delete="onDelete" />`
- `<see-contact-list>` — 联系人列表。支持选中、默认标签、编辑与底部新建，适用于订单联系人选择与通讯录管理。 例：`<see-contact-list v-model="chosenId" :list="list" @on-add="onAdd" @on-edit="onEdit" @on-select="onSelect" />`
- `<see-contract-card>` — 合同卡片：展示合同名称、合同编号（可复制）、签约方、合同起止日期、合同金额与签署进度，支持草稿/待签署/生效中/已到期/已终止状态与操作按钮，常用于电子合同、签约管理与 SaaS 合同列表。 例：`<see-contract-card name="软件服务合同" contract-no="HT202612250001" party="上海示例科技有限公司" start-date="2026-01-01" end-date="2026-12-31" :amount="12800" status="active" @onAction="onAction" @onCopy="onCopy" />`
- `<see-coupon>` — 优惠券卡片组件，支持满减/折扣两种券面、四种主题色、可用/已领/已用/过期状态与领取按钮 例：`<see-coupon :amount="10" unit="¥" condition="满 100 元可用" title="新人专享券" validDate="2026-12-31 到期" buttonText="立即领取" @on-button-click="onReceive" />`
- `<see-coupon-cell>` — 结算页优惠券入口单元格。展示已选优惠或可用数量，点击可打开 CouponList；与 CouponList 的 coupons / chosenId 对齐。 例：`<see-coupon-cell :coupons="coupons" @on-click="openList" />`
- `<see-coupon-list>` — 优惠券列表。可用/不可用分组切换、选中、空状态，内嵌 SeeCoupon 卡片，适用于结算页选券。 例：`<see-coupon-list v-model="chosenId" :coupons="coupons" :disabled-coupons="disabledCoupons" @on-change="onChange" />`
- `<see-course-card>` — 课程卡片：展示课程标题、课程编号（可复制）、讲师、分类/标签、课程安排/下次上课时间、已完成/总课时与学习进度百分比条，支持未开始/学习中/已完成/已过期状态；未开始显示开始学习按钮，学习中显示继续学习按钮，已完成显示复习与查看证书按钮，已过期显示查看详情与续费按钮，常用于在线教育、企业培训与学习中心的我的课程列表。 例：`<see-course-card title="Vue 3 从入门到实战" course-code="CRS-2026-001" instructor="张老师" category="前端开发" schedule="下次上课 12-28 19:30" :completed-lessons="6" :total-lessons="24" status="learning" @onContinue="onContinue" />`
- `<see-delivery>` — 配送方式选择：以单选列表展示快递、同城配送、到店自提等方式，显示说明与运费（0 显示免运费），支持禁用单项或整体禁用。 例：`<see-delivery v-model="delivery" :options="options" @onChange="onChange" />`
- `<see-device-card>` — 设备卡片：展示设备名称、设备 ID / SN（可复制）、房间/位置、型号与固件版本、电量与信号强度（进度条）、最近活跃时间，支持在线/离线/故障/升级中/待机状态；在线与待机显示开关与控制按钮，离线与故障显示重新连接与诊断按钮，升级中显示查看详情按钮，常用于智能家居、IoT 设备管理与设备运维列表。 例：`<see-device-card name="客厅空调" device-id="AC-20261225001" location="客厅" model="KFR-35GW" firmware="v2.3.1" :battery="86" :signal="72" last-active="2026-12-25 20:30" status="online" @onToggle="onToggle" @onControl="onControl" />`
- `<see-exam-card>` — 考试卡片：展示考试标题、考试编号（可复制）、科目/分类、开始/结束时间与时长、题目数量、得分与及格分，支持未开始/进行中/阅卷中/已通过/未通过/缺考状态；进行中显示进入考试按钮，未开始显示查看详情与提醒按钮，已通过显示查看报告按钮，未通过显示查看报告与重新考试按钮，缺考显示查看详情与重新考试按钮，阅卷中显示查看详情按钮，常用于在线考试、职业资格认证与课程测评列表。 例：`<see-exam-card title="前端开发工程师认证" subject="前端开发" exam-code="EX20261226001" start-time="2026-12-26 09:00" end-time="2026-12-26 11:00" :duration="120" :question-count="100" :pass-score="60" status="upcoming" @onRemind="onRemind" @onDetail="onDetail" />`
- `<see-expense-card>` — 报销卡片：展示报销标题、报销单号（可复制）、申请人、费用类别、费用日期、报销金额（货币符号与格式化金额）、明细条数与备注，支持草稿/审批中/已通过/已驳回/已打款状态；草稿时显示编辑与提交按钮，已驳回时显示查看详情与编辑按钮，其他状态显示查看详情按钮，常用于企业 OA 报销、费用申请与财务审核列表。 例：`<see-expense-card title="上海出差报销" expense-no="BX202612250001" applicant="张三" category="差旅费" date="2026-12-25" :amount="3280.5" :item-count="4" note="往返高铁与两晚住宿" status="draft" @onSubmit="onSubmit" @onEdit="onEdit" />`
- `<see-filter>` — 底部弹出的多分组筛选面板：支持单选/多选、重置与确认，受控 modelValue，适合商品列表与搜索结果过滤。 例：`<see-filter v-model:show="show" :groups="groups" v-model="values" @on-confirm="onConfirm" />`
- `<see-flash-sale>` — 秒杀商品卡片：展示商品图片、标题、秒杀价、原价、已抢进度、时间提示与抢购按钮，支持即将开始/进行中/已抢光/已结束状态，常用于秒杀会场与限时抢购列表。 例：`<see-flash-sale title="无线蓝牙耳机" :price="99" :origin-price="299" :sold="68" :total="100" time-text="距结束 01:23:45" @onBuy="onBuy" />`
- `<see-flight-card>` — 航班卡片：展示航司、航班号、出发/到达机场与时间、飞行时长、经停、跨天标记、舱位、登机口与座位，支持计划/登机中/已起飞/已到达/延误/已取消状态与操作按钮，常用于机票订单、行程列表与航班动态。 例：`<see-flight-card airline="东方航空" flight-no="MU5101" date-text="2026-12-25 周五" from-code="SHA" from-city="上海虹桥" to-code="PEK" to-city="北京首都" depart-time="08:30" arrive-time="10:45" duration-text="2h15m" cabin="经济舱" @onAction="onAction" />`
- `<see-gift-card>` — 礼品卡：展示礼品卡名称、卡号（可隐藏中间部分）、余额、面值、有效期与状态（可用/已用完/已过期），支持使用按钮与 red/blue/dark 三种主题，常用于礼品卡包与储值卡列表。 例：`<see-gift-card title="See 礼品卡" card-no="6228000012345678" :balance="200" :face-value="500" expire-text="有效期至 2027-12-31" @onUse="onUse" />`
- `<see-goods-action>` — 用于商品详情页底部的操作栏。左侧放置图标按钮（客服/购物车等），右侧放置主操作按钮（加入购物车/立即购买），支持徽标、安全区与固定底部。 例：`<see-goods-action>`
- `<see-group-buy>` — 拼团商品卡片：展示商品图片、标题、拼团价、原价、成团人数、成员头像、还差人数、时间提示与参团按钮，支持进行中/已成团/已失败/已结束状态，常用于拼团活动与社交电商列表。 例：`<see-group-buy title="坚果礼盒" :price="59" :origin-price="99" :group-size="3" :joined="2" time-text="剩余 02:10:00" @onJoin="onJoin" />`
- `<see-gym-card>` — 健身卡：展示场馆名称、卡号/预约码（可复制）、课程/套餐名称、教练、时间/有效期、剩余次数/天数与位置，支持生效中/已预约/已签到/已完成/已过期/已冻结状态；已预约显示取消预约与签到按钮，生效中显示查看详情与预约按钮，已过期显示查看详情与续费按钮，已冻结显示查看详情与解冻按钮，已签到与已完成显示查看详情与评价按钮，常用于健身房、运动场馆预约与会员卡列表。 例：`<see-gym-card venue="星动健身（科技园店）" plan="年卡会员" card-code="GYM2026120001" coach="李教练" period="2026-01-01 至 2026-12-31" :remaining="365" remaining-unit="days" location="3F 力量区" status="active" @onBook="onBook" @onDetail="onDetail" />`
- `<see-hotel-card>` — 酒店卡片：展示酒店图片、名称、评分、房型、地址、入住/离店日期、晚数、房间数、入住人数与总价，支持待支付/已确认/已入住/已完成/已取消状态与操作按钮，常用于酒店订单、行程列表与预订记录。 例：`<see-hotel-card name="See 酒店 静安店" :rating="4.8" room-type="豪华大床房 · 含双早" address="上海市静安区南京西路 100 号" check-in="12-25 周五" check-out="12-27 周日" :nights="2" :rooms="1" :guests="2" :price="1360" @onAction="onAction" />`
- `<see-installment>` — 分期付款选择：展示分期金额与多个分期方案，自动计算每期应还金额与手续费，支持免息标记、选中状态（v-model）与确认按钮，常用于收银台、商品详情与账单分期。 例：`<see-installment v-model="periods" :amount="1200" :plans="[{ periods: 3 }, { periods: 6, feeRate: 0.045 }, { periods: 12, feeRate: 0.075 }]" @onConfirm="onConfirm" />`
- `<see-insurance-card>` — 保单卡片：展示保单名称、保单号（可复制）、被保险人、保障期限、保额、保费与剩余保障天数，支持待生效/保障中/已过期/已退保状态与操作按钮，常用于保险订单、保单列表与理赔入口。 例：`<see-insurance-card policy-name="综合意外险" policy-no="P202612250001" insured="张三" start-date="2026-01-01" end-date="2026-12-31" :coverage="500000" :premium="128" :days-left="30" status="active" @onAction="onAction" @onCopy="onCopy" />`
- `<see-invite-card>` — 邀请好友卡片：展示标题、说明、邀请码（可复制）、奖励说明、已邀请人数、累计奖励与目标进度，支持进行中/已完成/已结束状态与立即邀请按钮，常用于拉新活动、分销推广与会员邀请。 例：`<see-invite-card invite-code="SEE2026" reward-text="每邀请 1 位好友得 20 积分" :invited="3" :reward="60" :target="5" @onCopy="onCopy" @onInvite="onInvite" />`
- `<see-invoice>` — 订单页发票信息卡片：未填写态与展示态，支持个人/企业抬头、税号、默认标记与缺税号提示。 例：`<see-invoice @onClick="onEdit" />`
- `<see-leave-card>` — 请假卡片：展示请假类型/标题、请假单号（可复制）、申请人、开始/结束时间与请假时长、请假事由，支持待审批/已通过/已驳回/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮，常用于企业 HR 请假申请、考勤审批与 OA 流程列表。 例：`<see-leave-card title="年假" leave-no="QJ202612250001" applicant="张三" start-time="2026-12-28 09:00" end-time="2026-12-29 18:00" duration="2 天" reason="回老家探亲" status="pending" @onWithdraw="onWithdraw" />`
- `<see-logistics>` — 订单物流状态卡片：展示物流状态、最新轨迹与时间、承运商与运单号，支持复制运单号与点击查看详情。 例：`<see-logistics status="transit" latest-text="包裹已到达上海转运中心" latest-time="12-18 10:20" company="顺丰速运" tracking-no="SF1234567890" />`
- `<see-meeting-card>` — 会议卡片：展示会议标题、会议号（可复制）、组织者、开始/结束时间与会议时长、会议室/地点（或线上会议标记）、参会人数，支持未开始/进行中/已结束/已取消状态；未开始时显示取消与加入/签到按钮，进行中显示加入/签到按钮，已结束与已取消显示查看详情按钮，常用于企业 OA 会议列表、会议室预订与线上会议入口。 例：`<see-meeting-card title="产品周会" meeting-no="812 3456 7890" organizer="张三" start-time="12-28 10:00" end-time="12-28 11:00" duration="1 小时" location="3F 会议室 A" :attendee-count="8" status="upcoming" @onJoin="onJoin" @onCancel="onCancel" />`
- `<see-member-card>` — 会员卡：展示会员等级、昵称或卡号、积分、成长值升级进度与有效期，支持操作按钮与 gold/dark/primary 三种主题，常用于会员中心与个人中心。 例：`<see-member-card level="黄金会员" name="See 用户" :points="2680" :growth="680" :next-growth="1000" expire-text="有效期至 2027-12-31" @onAction="onBenefits" />`
- `<see-order-card>` — 订单列表卡片：店铺名、订单状态、订单号、商品行（图片/标题/规格/单价/数量）、件数与合计金额，底部操作区默认按状态给出按钮并支持插槽自定义。 例：`<see-order-card shop-name="See 官方旗舰店" status="pending" order-no="20261218001" :items="items" @onAction="onAction" />`
- `<see-overtime-card>` — 加班卡片：展示加班标题、加班单号（可复制）、申请人、开始/结束时间与加班时长、补偿方式（加班费/调休）与加班事由，支持待审批/已通过/已驳回/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮，常用于企业 OA 加班申请、人事审批与考勤统计列表。 例：`<see-overtime-card title="周末加班" overtime-no="JB202612250001" applicant="张三" start-time="2026-12-26 09:00" end-time="2026-12-26 18:00" :hours="8" compensation="compOff" reason="版本上线支持" status="pending" @onWithdraw="onWithdraw" />`
- `<see-parcel-card>` — 包裹卡片：展示快递公司、运单号（可复制）、取件码、快递柜/驿站位置、收件人、到达时间与逾期时间，支持运输中/待取件/已取件/已逾期/已退回状态；运输中显示查看物流按钮，待取件/已逾期显示出示取件码与取件按钮，已取件/已退回显示查看详情按钮，常用于快递柜取件、驿站代收与包裹物流列表。 例：`<see-parcel-card courier="顺丰速运" tracking-no="SF1234567890123" pickup-code="8-2-1605" location="1 号楼大厅 A 柜 12 格" recipient="张三" arrival-time="2026-12-25 10:20" overdue-time="2026-12-27 10:20" status="arrived" @onShowCode="onShowCode" @onPickup="onPickup" />`
- `<see-parking-card>` — 停车卡片：展示车牌号、停车场名称、入场时间、停车时长与费用，支持停车中/待缴费/已缴费/已离场状态与操作按钮，常用于停车缴费、停车记录与离场凭证。 例：`<see-parking-card plate="粤B·12345" lot-name="万象城停车场" entry-time="2026-12-25 10:30" :duration="95" :fee="12" status="unpaid" @onAction="onAction" />`
- `<see-pay-button>` — 底部支付栏：展示应付金额与支付按钮，支持加载/禁用、固定底栏与安全区，适用于结算与收银台。 例：`<see-pay-button :amount="128.5" @onSubmit="onPay" />`
- `<see-pay-method>` — 支付方式选择：以单选列表展示各支付方式的图标、名称、说明与标签，支持禁用单项或整体禁用，常用于收银台与订单确认页。 例：`<see-pay-method v-model="method" :options="options" @onChange="onChange" />`
- `<see-pickup-code>` — 到店自提取货码卡片：分组展示取货码并支持复制，显示状态（待取货/已取货/已失效）、自提点名称、地址、有效期与提示文案。 例：`<see-pickup-code code="83651209" store-name="See 自提点（人民广场店）" address="上海市黄浦区人民大道 1 号" expire-text="请在 12-26 20:00 前取货" />`
- `<see-points-card>` — 积分卡片：展示可用积分、会员等级、即将过期积分与到期提示，支持升级进度、正常/已冻结/已过期状态，以及积分明细与兑换按钮，常用于会员中心、积分商城与积分账户页。 例：`<see-points-card :points="12800" level-text="黄金会员" :expiring-points="300" expire-text="2026-12-31 到期" :next-level-points="20000" @onRedeem="onRedeem" @onDetail="onDetail" />`
- `<see-prescription-card>` — 处方卡片：展示处方标题/诊断、处方编号（可复制）、患者姓名、医生与科室、开具/有效期日期、用药摘要与药品数量、费用金额，支持待审核/已审核/已配药/已过期/已驳回状态；已审核显示购药/配药按钮，已配药与已过期显示查看详情与再次开方按钮，待审核与已驳回显示查看详情按钮，常用于互联网医院、电子处方与在线购药列表。 例：`<see-prescription-card title="上呼吸道感染" department="呼吸内科" prescription-no="RX20261225001" patient-name="张三" doctor-name="李医生" issue-date="2026-12-25" expiry-date="2026-12-28" medication-summary="阿莫西林胶囊 等" :item-count="3" :amount="86.5" status="approved" @onDispense="onDispense" />`
- `<see-price>` — 电商价格展示：货币符号、千分位、小数位、划线原价，支持尺寸与拆分样式，适合商品卡、提交栏与订单金额。 例：`<see-price :price="12800" />`
- `<see-product-card>` — 商品信息卡片：缩略图、标题、描述、标签、价格/原价与数量，适合订单与商品列表。 例：`<see-product-card title="SeeYouUI 周边 T 恤" desc="纯棉 / 多色可选" thumb="https://www.seeuui.cn/logo.png" :price="89" :origin-price="129" :num="1" :tags="['包邮', '热销']" />`
- `<see-queue-card>` — 排队取号卡片：展示门店、我的号码、桌型、前方等待数、预计等待分钟、当前叫号与提示，支持排队中/已叫号/已过号/已完成状态，以及取消排队与刷新按钮，常用于餐厅取号、医院叫号与政务大厅排队。 例：`<see-queue-card store-name="海底捞 静安店" queue-no="A128" type-text="小桌 1-2 人" current-no="A120" :ahead="8" :wait-minutes="25" @onCancel="onCancel" @onRefresh="onRefresh" />`
- `<see-receipt-card>` — 小票卡片：展示商户名称、小票编号、交易时间、明细列表与合计金额，支持待开票/已开票/已作废状态与操作按钮，常用于消费小票、电子凭证与开票记录。 例：`<see-receipt-card merchant="See 咖啡" receipt-no="R20261225001" time-text="2026-12-25 12:30" :amount="36.5" :items="items" @onAction="onAction" />`
- `<see-red-packet>` — 红包卡片：展示发送者、祝福语与领取金额，支持未拆/已领取/已过期/已抢完状态、开红包按钮及 red/gold 两种主题，常用于营销活动、节日红包与群红包。 例：`<see-red-packet sender="SeeYouUI" blessing="恭喜发财，大吉大利" expire-text="2026-12-31 前有效" @onOpen="onOpen" />`
- `<see-refund>` — 退款/售后进度卡片：退款状态与说明、退款金额、退款原因、退款单号（可复制）以及退款进度节点。 例：`<see-refund status="processing" :amount="99" reason="不想要了" refund-no="R20261218001" />`
- `<see-rent-card>` — 租赁卡片：展示房源/单元标题、合同编号（可复制）、房东/经纪人、月租金与货币、租期、下次应付日与地址，支持履约中/即将到期/已逾期/续租中/已结束状态；即将到期与已逾期显示查看详情与缴纳租金按钮，履约中与续租中显示查看详情与续租按钮，已结束显示查看详情按钮，常用于公寓、房屋租赁与租约列表。 例：`<see-rent-card title="阳光花园 3 栋 1202" contract-no="HT2026120001" landlord="王先生" :rent="6800" period="2026-01-01 至 2026-12-31" due-date="2027-01-01" address="科技园南路 88 号" status="active" @onRenew="onRenew" @onDetail="onDetail" />`
- `<see-review>` — 商品评价卡片：头像、昵称（支持匿名）、星级、时间、已购规格、评价内容、图片列表、商家回复与点赞。 例：`<see-review nickname="小明" :rate="4" time="2026-12-18" spec="白色 / 标准版" content="音质不错，佩戴舒适。" :like-count="12" />`
- `<see-scratch-card>` — 基于 Canvas 的刮刮卡组件，覆盖层可用纯色/图片/文字，可配笔刷大小与揭晓阈值，达到阈值自动揭晓奖品插槽内容 例：`<see-scratch-card :width="300" :height="160" coverText="刮一刮">`
- `<see-shift-card>` — 排班卡片：展示班次名称、班次编号（可复制）、日期与星期、开始/结束时间与时长、地点/岗位、值班人与交接备注，支持待上班/值班中/已完成/已换班/休息状态；待上班显示申请调整与换班按钮，值班中显示交接与签到按钮，已完成/已换班/休息显示查看详情按钮，常用于企业排班、门店与酒店班表、医院护士排班与值班交接。 例：`<see-shift-card title="早班" shift-code="SH20261228001" date="2026-12-28" weekday="周一" start-time="08:00" end-time="16:00" duration="8 小时" location="1F 前台" assignee="张三" status="upcoming" @onSwap="onSwap" @onRequestChange="onRequestChange" />`
- `<see-sku>` — 商品 SKU 选择弹层：规格树、库存联动、数量步进、加入购物车/立即购买。 例：`<see-sku v-model:show="show" :goods="goods" :sku-tree="skuTree" :sku-list="skuList" @on-buy="onBuy" />`
- `<see-store-card>` — 门店卡片：展示门店图片、名称、营业状态、地址、距离、营业时间与标签，支持一键拨打电话与导航按钮，常用于门店列表、自提点选择与附近门店。 例：`<see-store-card name="See 门店（人民广场店）" address="上海市黄浦区人民大道 1 号" distance="1.2km" hours="10:00-22:00" phone="021-12345678" @onNavigate="onNavigate" />`
- `<see-submit-bar>` — 用于订单结算页底部的提交栏。展示合计金额、提示文案与提交按钮，支持禁用/加载、安全区与固定底部，可插槽扩展左侧内容。 例：`<see-submit-bar :price="30.5" button-text="提交订单" @on-submit="onSubmit" />`
- `<see-task-card>` — 任务卡片：展示任务标题、说明、奖励文案与完成进度，支持待完成/进行中/可领取/已领取状态与操作按钮，常用于积分任务、新手任务与成长任务列表。 例：`<see-task-card title="浏览 3 个商品" desc="每日 0 点刷新" reward-text="+20 积分" :current="1" :target="3" @onAction="onAction" />`
- `<see-ticket-card>` — 票券卡片：展示标题、场次、时间、地点、座位与分组票券码，支持未使用/已使用/已过期/已退款状态、复制票券码、使用按钮及 primary/orange/dark 三种主题，常用于电影票、演出票与门票订单。 例：`<see-ticket-card title="星际穿越 重映" subtitle="IMAX 3D" time="2026-12-31 19:30" venue="万达影城 3 号厅" seat="6 排 8 座" code="TK20261231001" @onAction="onAction" />`
- `<see-train-card>` — 火车票卡片：展示车次号、车次类型、出发日期、出发/到达时间与车站、历时、跨天标记、检票口、车厢、座位、席别、乘车人与票价，支持待支付/已出票/已发车/已到达/已退票状态与操作按钮，常用于火车票订单、行程列表与出行提醒。 例：`<see-train-card train-no="G1234" train-type="高铁" date-text="12-25 周五" depart-time="08:00" arrive-time="12:28" from-station="上海虹桥" to-station="北京南" duration-text="4时28分" gate="A12" carriage="05" seat="12A" seat-class="二等座" passenger="张三" :price="553" @onAction="onAction" />`
- `<see-trip-card>` — 出差卡片：展示出差标题、出差单号（可复制）、申请人、出发/目的城市、开始/结束日期与出差天数、交通方式、预算与出差事由，支持待审批/已通过/已驳回/出差中/已完成/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮，常用于企业 OA 出差申请、差旅审批与行程列表。 例：`<see-trip-card title="上海客户拜访" trip-no="CC202612250001" applicant="张三" departure="北京" destination="上海" start-date="2026-12-28" end-date="2026-12-30" duration="3 天" transport="高铁" budget="¥3,500.00" reason="拜访重点客户" status="pending" @onWithdraw="onWithdraw" />`
- `<see-vehicle-card>` — 车辆卡片：展示车辆品牌/型号、车牌号（可复制）、驾驶员/车主、行驶里程、油量/电量、年检与保险到期日，支持可预约/使用中/已预约/维修中/离线状态；可预约时显示预约用车按钮，使用中显示上报异常与还车按钮，已预约显示取消预约按钮，维修中/离线显示查看详情按钮，常用于企业车队管理、公务用车预约与车辆调度。 例：`<see-vehicle-card name="丰田 凯美瑞 2.5G" plate-no="沪A·D12345" driver="张三" :mileage="32580" :energy-level="68" inspection-expiry="2027-03-18" insurance-expiry="2027-01-05" status="available" @onReserve="onReserve" />`
- `<see-visitor-card>` — 访客卡片：展示访客姓名、单位、电话、访客单号/通行码（可复制）、被访人、来访时间、地点/门岗与来访事由，支持待审批/已通过/已签到/已完成/已驳回/已过期状态；待审批时访客视角显示取消预约按钮，审批人视角显示驳回与同意按钮，已通过时显示出示通行证与签到按钮，其他状态显示查看详情按钮，常用于企业/园区访客预约、访客审批与门岗通行记录。 例：`<see-visitor-card visitor-name="张三" company="示例科技有限公司" phone="138****0001" visit-no="FK202612250001" host="李四" visit-time="2026-12-26 10:00" location="总部大楼 · 东门" purpose="商务洽谈" status="pending" @onCancel="onCancel" />`
- `<see-wallet>` — 钱包卡片：展示余额、冻结金额与积分，支持隐藏/显示金额、充值与提现按钮及 primary/dark 两种主题，常用于个人中心与资产页。 例：`<see-wallet :balance="12345.6" :frozen="200" :points="8600" @onRecharge="onRecharge" @onWithdraw="onWithdraw" />`
- `<see-warranty-card>` — 保修卡：展示商品图片、名称、保修单号（可复制）、保修起止日期、剩余天数、保修进度与保障范围，支持保障中/即将到期/已过期/售后中状态与操作按钮，常用于售后服务、电子保修卡与延保服务列表。 例：`<see-warranty-card name="See 智能手表 S2" warranty-no="WR202612250001" start-date="2026-01-01" end-date="2027-12-31" :remaining-days="371" :total-days="730" coverage="整机保修，非人为损坏免费维修" @onAction="onAction" @onCopy="onCopy" />`
- `<see-watermark>` — 水印组件，在内容区平铺文字水印，支持单行/多行内容、间距、旋转角度、字体样式、层级与全屏 fixed 覆盖 例：`<see-watermark content="SeeYouUI">`
- `<see-work-order-card>` — 工单卡片：展示工单标题、工单编号（可复制）、优先级（低/中/高/紧急）、分类、报修人、处理人、创建时间、截止时间与问题描述，支持待受理/处理中/已解决/已关闭/已取消状态；待受理时显示接单与开始处理按钮，处理中显示解决与完成按钮，已解决/已关闭/已取消显示查看详情与重新打开按钮，常用于客服工单、IT 服务台、物业报修与 OA 工单列表。 例：`<see-work-order-card title="打印机无法连接网络" order-no="WO202612250001" priority="high" category="IT 设备" reporter="张三" assignee="李四" created-time="2026-12-25 09:00" due-time="2026-12-26 18:00" description="三楼打印机无法连接公司网络" status="open" @onAccept="onAccept" @onStart="onStart" />`

## 完整 API

每个组件的完整 props / events / slots 见 `llms-full.txt` 或官方文档 https://www.seeuui.cn。
