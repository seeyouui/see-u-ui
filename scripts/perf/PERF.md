# SeeYouUI performance measurements

## 2026-12-26 interaction measurements

Compared with `e15cf60` on Windows x64, Node 24.11.1 and Vue 3.5.26. The two checkouts used the same benchmark files, locked dependencies and data. Each Node result is the median of seven samples after warm-up. Times are milliseconds per operation or batch as indicated.

| Operation                                                                   |   Before |  After | Speedup |
| --------------------------------------------------------------------------- | -------: | -----: | ------: |
| Virtual table, select 1,000 rows                                            |   33.178 |  2.328 |   14.3× |
| Virtual table, select 5,000 rows                                            | 1328.814 |  4.442 |  299.1× |
| Autocomplete, first 10 matches in 10,000 options                            |   32.807 |  1.315 |   24.9× |
| Autocomplete, no match in 10,000 options                                    |   30.478 |  5.307 |    5.7× |
| Tree, 64 reactive summaries over 10,100 nodes, including setup and disposal |  692.688 | 28.137 |   24.6× |
| Same 64 summaries after setup                                               |  617.403 |  3.004 |  205.5× |
| Tree, three searches over 10,100 nodes                                      |  105.633 | 81.397 |    1.3× |
| Chain of 1,000 nodes, match and miss                                        |  754.474 |  6.412 |  117.7× |
| Format 10,000 different amounts                                             |  220.287 |  8.031 |   27.4× |

The table and autocomplete tests mount real components in jsdom. They time the event or prop update through the Vue DOM flush. Fixtures and assertions are outside the timed region. Tree and currency tests exercise the hooks directly. Repeated sparse checked-node reads use an additional index. The raw tree is still scanned to catch key changes and reordering. Direct lookups on a 10,100-node fixture retained about 7 MiB more than a first read. Replacing or releasing the tree allows the cache to be collected.

In a separate Chrome production H5 test, three runs of the 5,000-row select-all case took 803.8 → 5.3, 1428.4 → 11.5 and 1041.9 → 8.1 ms through synchronous layout. Each pair compares medians over seven samples alternating the order of the two revisions after two warm-ups. The test verifies selected keys, row order, header state and deselection after each click. It excludes painting and network latency. Results depend on the device and workload. Other operations, including normal mounting, have different costs.

### Choice controls

For the radio and category controls we ran six pairs of separate Vitest processes against the same baseline, alternating launch order. The numbers below are medians of the six process results. Each process discards two warm-ups and measures seven updates.

| Vue Test Utils / jsdom scenario                        | Before (ms) | After (ms) |
| ------------------------------------------------------ | ----------: | ---------: |
| Switch between the last two of 10 radios               |       0.829 |      0.842 |
| Switch between the last two of 300 radios              |      74.154 |      3.123 |
| Toggle a category item, 20 visible and 10 selected     |       0.721 |      0.609 |
| Toggle a category item, 200 visible and 500 selected   |      11.998 |      2.036 |
| Mount the area picker with 2 provinces and 8 districts |       2.741 |      2.577 |

The area picker test mounts a fresh instance with a reactive `areaList` and checks the three tab stops. A separate seven-sample run with 34 provinces, 340 cities and 2,890 districts took 753.301 → 10.837 ms. The larger stress fixture with 544 cities and 6,528 districts took 3056.849 → 24.877 ms. These synthetic mount times include the test wrapper and Vue's DOM update. They exclude fixture generation, checks, teardown, layout and painting. A small list may see no benefit.

### Reproduce

Use Node 22.18+ or 24 and run `pnpm install --frozen-lockfile`. For comparisons, copy the same runner and benchmark files into the older checkout and install its locked dependencies.

```sh
pnpm perf:interactions
pnpm perf:utils
# Run the same commands on the older checkout without editing its package.json
node scripts/perf/bench-mount.mjs interactions
node --experimental-strip-types scripts/perf/bench-utils.mjs
```

The [CLI repository](https://github.com/seeyouui/see-u-ui-cli#浏览器交互对照) provides production H5 comparisons for table selection (`pnpm perf:h5`), SKU updates (`pnpm run perf:h5 sku`) and mounting the area picker (`pnpm run perf:h5 area`). The source size script counts all public entry files together, including `component-exports.ts`. Set `SEE_PERF_OUT` to a scratch directory to keep the historical mount and size JSON files unchanged.

## Historical baseline

Generated: 2026-12-12 ~10:27 Asia/Shanghai (UTC+8); locale row refreshed after P8 (~11:45)
Repo HEAD at measurement: after SeeIndicator merge (490995b, registry 146); P8 locale strip applied
Environment: Node v24.22.3, linux, Vitest 4 + jsdom (mount), source gzip (size)

> Honest note: these are lab microbenchmarks (jsdom mount + source-byte proxies), not production device FPS.
> "100x" is a stretch goal; we only claim a multiplier when the same harness shows it.

## How to re-run

```bash
cd see-u-ui
pnpm perf:size
pnpm perf:mount
pnpm perf:bench
```

> The mount and interaction runners set `SEE_PERF=1`. Normal CI excludes `scripts/perf/**`.

## Size baseline (source proxy)

| Surface                        | Raw      | Gzip     |
| ------------------------------ | -------- | -------- |
| All component .vue (151 files) | 1.18 MB  | 277.3 KB |
| Library .scss                  | 16.5 KB  | 4.1 KB   |
| utils/                         | 176.4 KB | 49.5 KB  |
| locale/                        | 41.5 KB  | 9.6 KB   |
| install.ts                     | 11.8 KB  | -        |

### Heavy component directories (on-demand proxy)

| Component           | Raw     | Gzip    |
| ------------------- | ------- | ------- |
| see-table           | 85.2 KB | 18.7 KB |
| see-datetime-picker | 35.3 KB | 9.1 KB  |
| see-picker          | 31.6 KB | 8.5 KB  |
| see-select          | 29.6 KB | 7.6 KB  |
| see-cascader        | 28.9 KB | 7.7 KB  |
| see-calendar        | 28.0 KB | 7.9 KB  |
| see-index-list      | 13.3 KB | 4.6 KB  |
| see-list            | 12.0 KB | 3.6 KB  |
| see-virtual-list    | 11.1 KB | 3.7 KB  |
| see-form            | 8.8 KB  | 2.8 KB  |
| see-waterfall       | 7.6 KB  | 3.0 KB  |

## Mount / update baseline (median ms) — pre-P2/P3

| Scenario              | Mount ms | Update ms | Notes                      |
| --------------------- | -------: | --------: | -------------------------- |
| SeeTable / 200 rows   |     86.1 |      21.9 | stripe+border; full DOM    |
| SeeTable / 1000 rows  |   1300.1 |     109.3 | PRIMARY HOTSPOT (full DOM) |
| SeeVirtualList / 1000 |      2.1 |       0.8 | only visible window        |
| SeeList / 200         |      7.5 |       3.0 | full DOM items             |
| SeeWaterfall / 100    |      4.7 |       1.9 | shortest distribute        |
| SeeCalendar / default |      9.9 |       2.5 |                            |
| SeeIndexList / 26x10  |     11.0 |         - | selector-query mocked      |
| SeeForm / 20 inputs   |     13.8 |         - |                            |

### Early insight (no code change yet)

- Table@1000 mount is about 630x VirtualList@1000 in this harness (Table has no windowing).
- Table@200 already ~86 ms; large speedups need virtualized rows or lighter cells.
- List@200 (7.5 ms) vs Table@200 (86 ms) is about 11x.

## Target areas for perf PRs

1. SeeTable large data - virtualize body rows / shallow-reactive data (biggest ROI). ✅ P2+P3
2. Selector-query / layout reads - IndexList, Sticky, Affix, Waterfall.
3. Scroll/touch handlers - PullRefresh, Drag, SwipeAction.
4. Install/startup - defer locale/register if measurable.
5. CSS/bundle - confirm on-demand + sideEffects.

## Results log

| Round | PR                                                                               | Change                                                         | Before → After                                            | Speedup                                          |
| ----- | -------------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------ |
| P1    | https://github.com/seeyouui/see-u-ui/pull/133 **MERGED**                         | Harness + baseline only                                        | n/a                                                       | n/a (instrumentation)                            |
| P2    | https://github.com/seeyouui/see-u-ui/pull/134 **MERGED**                         | Table auto-virtual when height + large data                    | Table1000+height ~1249ms → ~7.2ms                         | **~173x** (jsdom)                                |
| P3    | https://github.com/seeyouui/see-u-ui/pull/135 **MERGED** then **REVERTED**       | no-height auto-virtual (forced 400px)                          | measured ~113x but **layout-breaking**                    | **not counted** toward 100x                      |
| P3b   | https://github.com/seeyouui/see-u-ui/pull/136 **MERGED**                         | Restore height-gated auto-virtual (P2 compat)                  | n/a (compat fix)                                          | n/a                                              |
| P4    | https://github.com/seeyouui/see-u-ui/pull/137 **MERGED**                         | PullRefresh rAF-coalesce touchmove updates                     | 46 touchmoves onChange ~46 → <20                          | **~10–46x fewer** reactive updates (gesture)     |
| P5    | https://github.com/seeyouui/see-u-ui/pull/138 **MERGED**                         | Drag + SwipeAction rAF-coalesce touchmove                      | Drag 30 moves onDrag ~30 → <15; swipe offset 1/frame      | **~2–30x fewer** reactive updates (gesture)      |
| P6    | https://github.com/seeyouui/see-u-ui/pull/139 **MERGED**                         | Fab drag touchmove rAF coalesce                                | 30 move position writes → 1/frame                         | **~10–30x fewer** reactive updates (gesture)     |
| P7    | https://github.com/seeyouui/see-u-ui/pull/140 **MERGED**                         | Drop unnecessary deep watchers (Calendar/Table pagination)     | 50 Calendar setProps ~75–85ms both ways (≈no jsdom delta) | **hygiene** (not counted as speedup)             |
| P8    | https://github.com/seeyouui/see-u-ui/pull/141 **MERGED**                         | Strip `*.demo.*` keys from production locale (demo app opt-in) | locale/ 278.7KB/66.6KB gzip → 87.4KB/22.3KB gzip          | **~3.2x smaller** locale source (gzip ~3.0x)     |
| P9    | https://github.com/seeyouui/see-u-ui/pull/143 **MERGED**                         | Move page-only locale keys into locale-demo                    | locale/ 87.4KB/22.3KB → 52.4KB/11.3KB gzip                | **~1.7x / ~2.0x** vs P8; **~5.3x / ~5.9x** vs P1 |
| P10   | https://github.com/seeyouui/see-u-ui/pull/144 **MERGED**                         | Drop empty locale modules from zh-CN/en aggregators            | locale/ 52.4KB/11.3KB → 41.5KB/9.6KB gzip                 | **~1.3x / ~1.2x** vs P9; **~6.7x / ~6.9x** vs P1 |
| P11   | https://github.com/seeyouui/see-u-ui/pull/145 **MERGED**                         | Picker window large column option DOM                          | open 3x100 ~31.4ms → ~4.6ms; nodes 300 → 54               | **~6.8x** open render (jsdom)                    |
| P12   | https://github.com/seeyouui/see-u-ui/pull/146 **MERGED** (CI failed; fixed P12b) | Select virtualize flat options >50                             | open 200 ~51ms → ~5.4ms; nodes 200 → 12                   | **~9.5x** open render (jsdom)                    |
| P12b  | pending                                                                          | Fix Select virtual style BoxSizing typecheck                   | n/a (type-only)                                           | restores main CI                                 |

## P2 detail — Table auto-virtual with height (2026-12-12 ~10:35 Asia/Shanghai)

Change: omit virtual + set height/maxHeight + data.length >= virtualThreshold (default 100) => auto isVirtual.

| Scenario                                           |           ms |
| -------------------------------------------------- | -----------: |
| Auto virtual (height 400, rowHeight 48, 1000 rows) |    **7.236** |
| Explicit virtual: false same props                 | **1248.949** |
| Speedup                                            |   **172.6x** |

Honest caveats:

- Lab jsdom mount times, not device FPS.
- Explicit `virtual: false` keeps full render (escape hatch).

## P3 detail — REVERTED for compatibility (2026-12-12 ~10:55 Asia/Shanghai)

P3 auto-enabled virtualization when `height`/`maxHeight` were omitted, forcing a `400px` viewport. That changed natural-height full rendering for existing large tables.

Measured in that short-lived state (jsdom):

| Scenario                                   | median ms |
| ------------------------------------------ | --------: |
| Auto, no height, 1000 rows                 |    10.431 |
| Explicit `virtual: false`, no height, 1000 |  1177.461 |
| Apparent speedup                           |   ~112.9x |

**Decision:** not a valid backward-compatible speedup. **Do not count toward the 100x target.** Restored P2 rule: omit-`virtual` auto-enables only when `height`/`maxHeight` is set. Explicit `virtual: true` without height still uses the pre-existing 400px default.

## P3b — compat restore MERGED (2026-12-12 ~10:58 Asia/Shanghai)

Restored `return hasScrollContainer.value` for omit-`virtual`. Regression: >=100 rows, no height => not virtual, all rows, no forced 400px. Docs + changelog corrected.

## P4 detail — PullRefresh touchmove rAF coalesce (2026-12-12 ~11:05 Asia/Shanghai)

Change: buffer distance/status during touchmove; flush once per animation frame. touchend flushes sync. Default pull UX unchanged; `onChange` fires at most ~once per frame while dragging.

| Scenario                            |                            onChange emissions |
| ----------------------------------- | --------------------------------------------: |
| Before: 46 touchmoves (damping=1)   |                            ~46 (one per move) |
| After: same 46 touchmoves + 1 frame |       **< 20** (test bound; typically ~1–few) |
| Speedup (update churn)              | **~10–46x fewer** reactive writes per gesture |

Honest caveats:

- Not a mount-time 100x; this is scroll/touch responsiveness (setData/re-render churn).
- Sticky/Affix/IndexList already had rAF/timer throttling — left unchanged.
- Layout/default rendering unchanged (compat-preserving).

## P5 detail — Drag / SwipeAction touchmove rAF coalesce (2026-12-12 ~11:15 Asia/Shanghai)

Same pattern as P4 PullRefresh: buffer move state; flush once per animation frame; touchend flushes sync.
Default drag/swipe UX unchanged (`moved` flag still set immediately on Drag).

| Scenario                   |                     emissions / updates |
| -------------------------- | --------------------------------------: |
| Drag before: 30 touchmoves |                            ~30 `onDrag` |
| Drag after: same + 1 frame | **< 15** (test bound; typically ~1–few) |
| SwipeAction                |      offset writes coalesced to 1/frame |

Honest caveats: gesture update-churn win, not mount-time library 100x. Compat-preserving.

## P6 detail — Fab drag touchmove rAF coalesce (2026-12-12 ~11:23 Asia/Shanghai)

Same pattern as P4/P5: buffer `dragLeft`/`dragTop` during move; flush once per frame; touchend flushes sync.
`moved` still set immediately so click suppression is unchanged.

| Scenario      | Result                                |
| ------------- | ------------------------------------- |
| 30 touchmoves | position reactive writes **1/frame**  |
| Speedup       | **~10–30x fewer** updates per gesture |

Honest: gesture churn, not mount-time 100x. Compat-preserving.

## P7 detail — drop unnecessary deep watchers (2026-12-12 ~11:30 Asia/Shanghai)

- Calendar `modelValue`: deep → identity string (Date timestamps / array join).
- Table pagination: deep object watch → `[current, pageSize]` tuple.

| Scenario                                                | Result                                      |
| ------------------------------------------------------- | ------------------------------------------- |
| Calendar 50× setProps (multi Date array) with deep:true | ~77ms                                       |
| Same after identity watch                               | ~75–85ms (noise)                            |
| Claimed speedup                                         | **none in jsdom** — not counted toward 100x |

Why still ship: avoids pointless deep observation; same public behavior (148 related tests green).

## P8 detail — strip demo locale from production (2026-12-12 ~11:45 Asia/Shanghai)

Change: move `*.demo.*` message keys out of `uni_modules/see-u-ui/locale/messages` into repo-root `locale-demo/` (demo app only). Production `createI18n` built-ins no longer ship demo copy. Allowlist kept in production: `cityLocate.demo.locateError`, `pagination.demo.perPage` (used outside pages demos). Demo app wires `createI18n({ messages: demoMessages })` from `@/locale-demo` (merged over built-ins).

| Surface                     | Before (P1 baseline) | After P8 |              Delta |
| --------------------------- | -------------------: | -------: | -----------------: |
| locale/ raw (bench-size)    |             278.7 KB |  87.4 KB |          **~3.2x** |
| locale/ gzip (bench-size)   |              66.6 KB |  22.3 KB |          **~3.0x** |
| messages/\*.ts raw (concat) |              ~277 KB |   ~82 KB |      **~70% less** |
| Demo keys removed from prod |                    — |     4164 | across 139 modules |

Honest caveats:

- Byte/payload win for production installs, **not** a mount-time 100x.
- Whole `locale/` tree in the published uni_modules shrinks; demo keys live outside uni_modules.
- Empty runtime stubs remain for demo-only modules (tiny); aggregators unchanged.
- Not counted as the Table-style runtime 100x; counted as shipped-locale reduction.

## P9 detail — page-only locale keys out of production (2026-12-12 ~12:00 Asia/Shanghai)

Change: keys referenced only under `pages/` (not components/utils) moved into `locale-demo/`. Examples: navbar titles, `table.data.*` / `list.data.*` fixtures, markdown/parse samples, filter option copy, home/config demo strings. Public/runtime and unused-but-public API keys remain in production.

| Surface      | Post-P8 |    After P9 |             vs P1 |
| ------------ | ------: | ----------: | ----------------: |
| locale/ raw  | 87.4 KB | **52.4 KB** | **~5.3x** smaller |
| locale/ gzip | 22.3 KB | **11.3 KB** | **~5.9x** smaller |

Honest: shipped-bytes win, not mount-time 100x. Compat-preserving for component runtime strings.

## P10 detail — drop empty locale aggregator imports (2026-12-12 ~12:07 Asia/Shanghai)

After P8/P9, 103 message modules are empty stubs. `zh-CN.ts` / `en.ts` no longer import them (42 modules remain). Stub files stay on disk for compatibility; `common` and keyed modules stay in built-ins.

| Surface      | Post-P9 |   After P10 |     vs P1 |
| ------------ | ------: | ----------: | --------: |
| locale/ raw  | 52.4 KB | **41.5 KB** | **~6.7x** |
| locale/ gzip | 11.3 KB |  **9.6 KB** | **~6.9x** |

Honest: bytes + fewer modules evaluated at i18n init; not mount-time 100x.

## P11 detail — Picker large-column option window (2026-12-12 ~12:17 Asia/Shanghai)

Change: when a column has more than 30 options, render only a window around the wheel center (`visibleItemCount + 12` half-width) with top/bottom spacers so total height and `translateY` snap math stay identical. Columns with ≤30 options still full-render.

| Scenario                |   Before |                  After |
| ----------------------- | -------: | ---------------------: |
| Open 3×100              | ~31.4 ms |    **~4.6 ms (~6.8x)** |
| DOM option nodes 3×100  |      300 |                 **54** |
| Open 3×20 (≤ threshold) |    ~4 ms | ~4 ms (unchanged path) |

Honest: large-column open-panel render win; not mount-time library 100x. Compat-preserving defaults.

## P12 detail — Select flat option virtual window (2026-12-12 ~12:26 Asia/Shanghai)

Change: flat dropdowns with more than 50 options use `useVirtualWindow` (item ~40px, viewport ~240px, buffer 6). Grouped option trees and lists ≤50 keep full DOM.

| Scenario      | Before |               After |
| ------------- | -----: | ------------------: |
| Open 200 flat | ~51 ms | **~5.4 ms (~9.5x)** |
| Nodes @200    |    200 |              **12** |
| Open 30       |  ~4 ms |               ~4 ms |

Honest: large flat dropdown open win; not library-wide 100x.

## P12b detail — Select virtual style typecheck fix (2026-12-12 ~12:30 Asia/Shanghai)

P12 (#146) merged while typecheck failed: `boxSizing: 'border-box'` inferred as `string`, not assignable to `CSSProperties.boxSizing`. Removed the unnecessary `boxSizing` fields from virtual track/item styles. Behavior/metrics of P12 unchanged.

## Remaining opportunities (measured 2026-12-12 ~12:38 Asia/Shanghai)

After P11/P12/P12b, these were probed; **no further PR** until a compat-preserving design shows a clear before/after:

| Surface                     |                Measurement | Note                                                                                    |
| --------------------------- | -------------------------: | --------------------------------------------------------------------------------------- |
| IndexList 26×10             |  ~16.8 ms mount, 260 nodes | scales ~linearly                                                                        |
| IndexList 26×50             | ~54.7 ms mount, 1300 nodes | needs flat virtual list + scrollTop nav (scroll-into-view/sticky make this non-trivial) |
| DatetimePicker open (ymdhm) |    ~8.2 ms, 148 item nodes | low ROI vs Picker/Select; same wheel-window pattern possible later                      |
| Cascader open (8³)          |                    ~3–5 ms | panel-scoped; not a hotspot                                                             |
| Calendar monthsCount=12     |                     ~21 ms | lazy months would change default paint                                                  |
| createI18n / install(app)   |                ≪1 ms jsdom | import graph cost is bundler-time; easycom already on-demand                            |
| Table@1000 no height        |                   ~1300 ms | **compat**: full render required; use height+virtual / auto-virtual                     |
| CSS rule dedupe across SFCs |                      small | extracting shared utilities = large churn / low gzip win                                |

**Cannot claim library-wide 100x.** Counted mount win remains P2 (~173x Table with height). Counted open-render wins: P11 Picker ~6.8x, P12 Select ~9.5x. Locale payload ~6.9x gzip (P8–P10).
