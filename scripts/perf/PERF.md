# SeeYouUI Performance Baseline

Generated: 2026-12-12 ~10:27 Asia/Shanghai (UTC+8)
Repo HEAD at measurement: after SeeIndicator merge (490995b, registry 146)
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

> `SEE_PERF=1` is required for mount benches (vitest excludes `scripts/perf/**` in normal CI).

## Size baseline (source proxy)

| Surface                        | Raw      | Gzip     |
| ------------------------------ | -------- | -------- |
| All component .vue (151 files) | 1.18 MB  | 277.3 KB |
| Library .scss                  | 16.5 KB  | 4.1 KB   |
| utils/                         | 176.4 KB | 49.5 KB  |
| locale/                        | 278.7 KB | 66.6 KB  |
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

| Round | PR                                                       | Change                                                     | Before → After                                                                              | Speedup                                          |
| ----- | -------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| P1    | https://github.com/seeyouui/see-u-ui/pull/133 **MERGED** | Harness + baseline only                                    | n/a                                                                                         | n/a (instrumentation)                            |
| P2    | https://github.com/seeyouui/see-u-ui/pull/134 **MERGED** | Table auto-virtual when height + large data                | Table1000+height ~1249ms → ~7.2ms                                                           | **~173x** (jsdom)                                |
| P3    | pending                                                  | Table auto-virtual without height (default 400px viewport) | Table1000 no-height: virtual:false **1177ms** → auto **10.4ms** (harness median **14.2ms**) | **~113x** vs control (~91x vs P1 harness median) |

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

## P3 detail — Table auto-virtual without height (2026-12-12 ~10:49 Asia/Shanghai)

Change: omit virtual + data.length >= virtualThreshold + not tree => auto isVirtual even when height/maxHeight unset; bodyStyle applies default `height: 400px`.

| Scenario                                         |                         median ms |
| ------------------------------------------------ | --------------------------------: |
| Auto, no height, 1000 rows                       |                        **10.431** |
| Auto, no height + rowHeight 48                   |                        **12.971** |
| Explicit `virtual: false`, no height, 1000       |                      **1177.461** |
| Auto + height 400 + rowHeight 48                 |                         **5.636** |
| Harness `SeeTable/1000rows` (no height) after P3 |                        **14.209** |
| Harness `SeeTable/200rows` after P3              | **13.389** (was 86.1 → **~6.4x**) |
| Speedup (auto vs virtual:false @1000 no height)  |                       **~112.9x** |

Honest caveats:

- Auto mode without height changes layout: large tables get a 400px scroll viewport instead of growing with content. Escape hatch: `virtual: false`.
- Below `virtualThreshold` (default 100) behavior unchanged (full render, no forced height).
- Still lab jsdom; not claiming device 100x FPS.
- Remaining gaps: selector-query throttling, scroll/touch handlers, install/startup, CSS/bundle.
