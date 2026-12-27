# AI 元数据生成器

将组件库转化为 AI 友好的结构化产物。**单一数据源，一次维护、多处生成**。

## 数据流

```
组件 type.ts / *.vue (props/emits/slots)  ┐
组件 meta.ts (分组/描述/示例)              ├─► build-registry ─► registry.json (SSOT)
文档 sidebar.ts + index.md (草稿来源)      ┘                          │
                                                    gen-artifacts ─────┤
                                                                       ▼
                                          llms.txt · llms-full.txt · AGENTS.md
                                          .cursorrules · CLAUDE.md
```

## 命令

| 命令                | 作用                                                         |
| ------------------- | ------------------------------------------------------------ |
| `pnpm ai:gen`       | 一键重生成（registry + 全部产物），**日常用这个**            |
| `pnpm ai:registry`  | 仅解析组件 → `registry.json` + `report.json` + `metrics.txt` |
| `pnpm ai:artifacts` | 从 registry 生成 llms.txt / llms-full.txt / AGENTS.md 等     |
| `pnpm ai:drafts`    | 为**缺 meta.ts** 的新组件生成草稿（新增组件时用）            |
| `pnpm ai:sync-npm`  | 将当前组件源码同步到本地 npm 工作区，用于联调                |

## 产物

| 文件                       | 位置                | 面向                          |
| -------------------------- | ------------------- | ----------------------------- |
| `llms.txt`                 | 库根 + `doc/public` | LLM 抓取（精简索引）          |
| `llms-full.txt`            | 库根 + `doc/public` | LLM 抓取（全量 API）          |
| `AGENTS.md`                | 库根                | Cursor / Claude Code 等 Agent |
| `.cursorrules` `CLAUDE.md` | 库根                | 同上（各工具约定文件名）      |

## 维护约定

- **新增组件**：写好 `type.ts`（导出 `SeeXxxProps` 接口）与 `.vue` 后，跑 `pnpm ai:drafts` 生成 `meta.ts` 草稿，再精修 description / examples，最后 `pnpm ai:gen`。
- **meta.ts 只写抽不出来的信息**：分组、一句话描述、典型示例。props/emits/slots 由生成器自动从代码抽取。事件支持内联函数重载和 `defineEmits<Events>()` 引用的具名元组。
- `defineMeta(tag, { title, category, description, examples })` 自动推导导出名、英文标题和文档地址。仅当大小写特殊时指定 `name` 或 `titleEn`，子组件复用文档可填 `docs`（如 `form`）。示例用有序的 `[标题, 模板代码]` 列表，导入 `meta.ts` 后仍得到 `ComponentMeta` 对象。
- **一致性校验**：`report.json` 会列出 `missingMeta`（缺元数据）、`metaError`（语法错误）、`noProps`（未解析到属性）。其中 `see-config` 是无属性的配置提供者。运行 `pnpm exec vitest run tests/scripts/event-metadata.test.mjs` 可对照 Vue 编译结果逐一核对顶层属性、必填标志和事件名。
- 联合字面量类型（如 `type ButtonSize = 'default' | ...`）会自动内联到 registry，AI 可直接看到合法取值。

## 环境变量 / 路径解析

- `SEE_UI_DOC_ROOT`：文档仓库根（写入 `docs/public/llms*.txt`、读 sidebar / 组件文档）。未设置时依次尝试：
  1. 与本库同级的 `../see-u-ui-doc`
  2. 历史 Windows 路径 `E:/000seeuui/see-u-ui-doc`（仅当目录存在）
- `pnpm ai:sync-npm` 默认同步到同级的 `../see-u-ui-npm`，可用 `SEE_UI_NPM_ROOT` 指向其他 npm 工作区。请在组件库中编辑源码。若目标 `src/` 有本地修改，同步会停止。
- npm 仓库通过 `upstream` 子模块固定主库提交，构建时从该提交生成包含 `web-types.json` 的完整 `src/`。旧版镜像仍支持单独写入 `src/web-types.json`。
- 目标目录不存在时生成器会跳过写入（不再凭空创建盘符路径）。

## 技术说明

- Node 直接导入 `meta.ts`，属性与事件声明由项目已有的 TypeScript 编译器解析。多行联合类型和嵌套对象会保留在所属属性内。默认值优先取 JSDoc 的 `@default`，缺失时读取 `withDefaults` 中的静态字面量，不执行组件代码或动态默认值工厂。
- `parse.mjs` 支持三种 props 写法：内联 `defineProps<{...}>`、引用本地/vue 内接口 `defineProps<SeeXxxProps>`、以及跟随 `import type` 到父组件 type.ts（子组件如 dropdown-item）。
