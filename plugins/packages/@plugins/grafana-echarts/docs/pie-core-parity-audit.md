# Pie Chart core parity audit

This is the acceptance map for [#433](https://github.com/grafana/dataviz/issues/433),
under [epic #432](https://github.com/grafana/dataviz/issues/432). It records implementation
and evidence separately. It does not certify the plugin for release.

## Baselines and method

- Audit date: 2026-12-03.
- Grafana baseline: `a3d7e7dbb7d6c0a9330e50b4de7c4a88c1e842aa`.
- Local baseline: dataviz `e6ce2748` (main). No runtime behavior changes in this audit.
- Reviewed core [editor registration][core-module], [schema][core-schema],
  [panel and legend][core-panel], [drawing and tooltip][core-chart],
  [migration][core-migration], [suggestions][core-suggestions], and
  [shared reduction editor][core-reduce]. Compared them with local module registration,
  converters, options, tooltip and legend builders, suggestions, and existing tests.
- Rechecked upstream main at `eb67f815f26c56a42d9db601d19dc3187b60d7db`.
  The three intervening commits do not change the audited Pie sources or shared reduction editor.
  This is not a claim that all Grafana integration behavior is unchanged.
- The intended release target is 13.4. The release issue must record the actual candidate SHA.

Status vocabulary:

- **Verified (unit)**: a focused test verifies the stated narrow behavior. This does not prove editor or browser parity.
- **Unverified**: implementation exists, but the required comparison or interaction evidence is incomplete.
- **Gap**: source inspection identifies missing or different behavior. A browser reproduction is still required for user-visible bug claims.
- **Difference**: a deliberate extension or design difference. Release acceptance must state whether to retain it.

An owner below is the accountable follow-up issue, not an assigned person. The existing
[option evidence matrix][matrix] retains individual test and dashboard citations. This audit
supersedes broad parity claims in that matrix where the two differ.

## Core capability and acceptance map

| Capability                                      | Finding and evidence                                                                                                                                                                                                                                           | Status                              | Owner and completion requirement                                                                                                                                                                                |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Calculate / All values, multiple frames         | Local `resolvePieSlices` calls `getFieldDisplayValues`; converter tests cover selected reducers, rows, and multiple frames.                                                                                                                                    | Verified (unit), browser unverified | [#436][i436]: compare identical core/plugin data, including transformations and boolean/non-numeric field selection.                                                                                            |
| Calculation defaults and multiple calculations  | Core editor defaults to `lastNotNull`. Local `PIE_CALC_DEFAULT` is `sum`; normalization keeps only `calcs[0]`. This can change values on a panel switch or fresh panel.                                                                                        | Gap                                 | [#436][i436]: decide and test fresh/default/missing/explicit calculation behavior and multiple-calculation handling. [#435][i435] must preserve explicit source settings.                                       |
| Fields and row limit                            | Explicit limit has a converter test. Both editors expose field selection and a 25-row placeholder; placeholder alone is not runtime proof.                                                                                                                     | Unverified                          | [#436][i436]: assert effective omitted/explicit limits, regex fields, and per-frame behavior. [#442][i442]: expose truncation accurately.                                                                       |
| Pie / Donut and slice order                     | Pie/donut options and ascending/descending/none mapping exist. Converter tests cover stable finite-value sorting and hidden slices. Core sorts before constructing its legend at the pinned SHA.                                                               | Verified (unit), browser unverified | [#439][i439]: prove sorting with hidden legend and equal values. [#441][i441]: compare geometry and layout.                                                                                                     |
| Slice labels and defaults                       | Core schema defaults to `displayLabels: []`. Local defaults to `name`, outside the pie. Content helpers support name/value/percent.                                                                                                                            | Gap and Difference                  | [#441][i441]: resolve fresh-panel defaults, preserve explicit empty labels during migration, and validate long/multiline labels at small sizes.                                                                 |
| Tooltip modes and hide zeros                    | Single/All/Hidden and zero filtering exist; tooltip model tests cover content.                                                                                                                                                                                 | Unverified                          | [#438][i438]: browser hover, hidden mode, zero/null values, source-row identity, max width/height, and hover emphasis.                                                                                          |
| Tooltip sorting                                 | Local editor removes `tooltip.sort`; model retains slice order. Pinned core also does not apply tooltip sorting in `getTooltipData`.                                                                                                                           | Gap / intended improvement          | [#438][i438]: support independent tooltip order without reordering slices or losing link/emphasis identity. Do not copy the core omission.                                                                      |
| Legend layout and values                        | Local uses Grafana legend and percent/value builders; shared hook tests exist. Core has an absent-legend fallback of right/list/percent, distinct from normal editor-populated options.                                                                        | Unverified                          | [#439][i439]: test list/table, placement, width, overflow/limit, values, table sorting, hide/show, and missing/partial legend options.                                                                          |
| Legend color, click and hover                   | Slice model reads named overrides. Local DOM and ECharts event paths need end-to-end proof.                                                                                                                                                                    | Unverified                          | [#439][i439]: test toggles, modifier interactions, colors, refresh, and two panels with identical and different labels. No cross-panel hover leakage.                                                           |
| Hide from visualization / legend / tooltip      | Core reads all three field settings. Local pie legend and tooltip do not implement the two independent filters. Removing the row value field can blank the chart.                                                                                              | Gap                                 | [#72][i72] and [#182][i182]: define field-versus-row semantics, preserve legend slice toggles, and test each independent flag. [#439][i439] owns Pie integration.                                               |
| Colors, gradients and defaults                  | Core enables gradients, disables by-value color support, and seeds fixed color `#73BF69`. Local shared config enables by-value, lacks gradient support registration and the seed; converter uses display colors rather than core's grouped rank interpolation. | Gap and Difference                  | [#437][i437]: implement/test gradient groups and override precedence, consistent legend/tooltip/slice colors, named colors, both themes, and saved settings. Decide whether by-value remains an extension.      |
| Standard field options                          | Units, decimals, names, no-value, mappings, min/max use Grafana processing. Core disables Thresholds; local module does not. Local Filterable option is also exposed in defaults.                                                                              | Unverified and Difference           | [#436][i436]: cover formatting and mappings in labels/legend/tooltip, variable names, and field min/max. [#437][i437]: decide threshold/by-value exposure. [#438][i438]: validate filter actions where offered. |
| Override editor and row names                   | Converter tests prove raw/display-name override matching and avoid shared value-field aliases for rows. They do not prove that users can select row names in the editor.                                                                                       | Unverified                          | [#440][i440]: create/edit/save/reload row overrides, duplicate names, renamed fields, regex/type matchers, and transformations. [#446][i446] owns categorical color mapping.                                    |
| Null, zero, negative, non-finite and empty data | Local normalizes non-finite values to undefined, uses first calc, and formats non-positive totals as 0%. Core filters NaN and sums visible display values. Edge semantics are not interchangeable by assumption.                                               | Gap / unresolved semantics          | [#436][i436]: fixture matrix for all-null, zero-sum, negative and mixed values, infinity, no fields and no rows. [#449][i449]: check loading/error/empty presentation.                                          |
| Data links, pinned tooltip and filters          | Local retains source field/row and provides a Grafana tooltip footer; these are extensions beyond the inspected core SeriesTable tooltip.                                                                                                                      | Difference, browser unverified      | [#438][i438]: resolve the correct original row after sorting, hiding, grouping and reduction. No fabricated link target for aggregate slices.                                                                   |
| Keyboard, screen reader and pointer             | Pinned core has keyboard-focus tooltip handlers. Canvas output cannot prove an equivalent accessible interaction path.                                                                                                                                         | Unverified                          | [#449][i449]: keyboard reachability, focus/blur, accessible names/values, reduced motion, contrast and screen-reader results.                                                                                   |
| Resize and theme                                | Shared ECharts rendering and layout exist. No comparative release evidence is recorded here.                                                                                                                                                                   | Unverified                          | [#441][i441] and [#449][i449]: narrow/wide panels, legend placements, both themes, zoom and resize; preserve readable labels.                                                                                   |
| Panel migration                                 | Local part-to-whole module has no panel-change handler. Core's handler imports the legacy Angular `grafana-piechart-panel`, including aliases, units, reducers and legends.                                                                                    | Gap                                 | [#435][i435]: implement core-to-plugin mapping; explicitly accept or defer direct legacy import. Cover missing options and preserve query/transform/link data. Document reverse switching limitations.          |
| Suggestions                                     | Local offers Pie/Donut/Funnel, explicit Sum for Calculate, and label-free previews. Core suggests Pie/Donut with percent labels. Core's string-table bounds check uses an impossible AND condition.                                                            | Difference and Gap                  | [#451][i451]: eligibility, scores, defaults, preview/created-panel consistency and 1/2/30/31 boundaries. Keep intended bounds rather than the core defect.                                                      |
| Plugin identity and deployment                  | Existing part-to-whole module is an app child; standalone build target currently supports relations.                                                                                                                                                           | Gap                                 | [#434][i434]: independent identity, manifest/version, bundle, provisioning, packaging, signing and release checks. Define Pie-only versus family scope.                                                         |
| Dashboard schema and persistence                | No complete external-plugin round-trip proof. Upstream PR #137071 notes possible gradient endpoint loss.                                                                                                                                                       | Unverified                          | [#448][i448]: save/reload, import/export, v1/v2 conversion, migration and new options on supported hosts; distinguish host bugs from plugin bugs.                                                               |

## Local evidence index

- [Module registration](../src/modules/part-to-whole/module.tsx).
- [Defaults](../src/editor/pie.ts).
- [Field options](../src/lib/grafana/editor/common/fieldConfig.ts).
- [Slice converter](../src/lib/echarts/converters/pie.ts).
- [Converter tests](../src/lib/echarts/converters/pie.test.ts).
- [Pie option tests](../src/lib/echarts/options/pie.test.ts).
- [Tooltip tests](../src/lib/echarts/tooltip/pie.test.ts).
- [Legend builder](../src/lib/echarts/options/legendItems.ts).
- [Suggestion tests](../src/modules/part-to-whole/suggestions.test.ts).
- [Canvas suite](../src/lib/components/part-to-whole.canvas.test.tsx).

Existing canvas snapshots do not establish editor, accessibility, event isolation or persistence behavior.

## Enhancements: extend existing code

| Feature                                  | Existing implementation / decision required                                                                                                                                             | Owner                      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Donut thickness                          | Advanced `innerRadius` / `outerRadius` already control geometry. Define a simpler thickness control and precedence; do not build a second radius model.                                 | [#444][i444]               |
| Center total                             | `centerValueReducer`, `getPieCenterTitle`, and center label mode already provide a persistent readout over visible slices. Verify formatting and fitting; decide label and total scope. | [#445][i445]               |
| Other category                           | No grouping stage in the inspected slice converter. Define aggregate membership, identity, limit order and links before implementation.                                                 | [#443][i443]               |
| Categorical colors                       | Named fixed-color overrides exist; arbitrary string-field mapping requires a defined matching and precedence model.                                                                     | [#446][i446]               |
| Label layout                             | Outside/inside/center, width/overflow, minimum angle and overlap controls exist. Validate and improve placement rather than copying core SVG geometry.                                  | [#441][i441]               |
| Funnel, rose, arcs, selection, animation | App family extensions. Keep separate from required core behavior and define their availability in the standalone package.                                                               | [#434][i434], [#449][i449] |

## Decisions required before dependent implementation

These are explicit unresolved decisions, not approved behavior changes. Record the choice and
fixture expectations in the owning issue before its implementation PR merges.

1. **Defaults** — #436, #441 and #437: fresh standalone panels should target core defaults;
   determine how to preserve existing app panels that relied on Sum, name labels or by-value colors.
   #435 must not reinterpret explicitly saved values.
2. **Reduction and limits** — #436 and #442: establish eligible rows, default cap and per-frame
   behavior. Distinguish query/transform filtering from plugin truncation. A count notice must say
   which population it counts.
3. **Grouping** — #443: select threshold/top-N rules, stable membership, grouping before/after
   limits, and treatment of hidden/invalid/negative values. Grouping must conserve the defined total.
4. **Visibility and denominator** — #439, #72 and #436: distinguish hiding from viz, legend,
   and tooltip. Define whether hidden slices affect percentages. Legend-only or tooltip-only hiding
   must not silently change the chart total.
5. **Center total** — #445: choose visible versus eligible totals and how limits/Other affect it.
   State that scope in UI and documentation; do not silently label a truncated sum as the full total.
6. **Identity and links** — #440, #443 and #446: duplicate names must not accidentally merge
   unrelated rows; generated Other labels must not collide with real categories. Define aggregate
   links and color precedence.
7. **Migration and package scope** — #435 and #434: decide direct legacy Angular import,
   reverse-switch guarantees, and whether the standalone panel exposes Funnel/Advanced modes.

## Known upstream reports and regression ownership

An open upstream issue does not prove the pinned code still has the defect.
[#447][i447] owns the browser reproduction index and evidence links, not duplicate implementations.

| Upstream report                                                                 | Source assessment / regression requirement                                                                                                                                  | Owner      |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| [#111588](https://github.com/grafana/grafana/issues/111588), hidden-legend sort | Pinned core already sorts before legend creation. Local converter also sorts independently. Retain regression coverage.                                                     | #439, #447 |
| [#92633](https://github.com/grafana/grafana/issues/92633), tooltip sort         | Both inspected implementations omit independent tooltip ordering. Intended improvement, not bug-for-bug parity.                                                             | #438, #447 |
| [#132897](https://github.com/grafana/grafana/issues/132897), hover scope        | Core subscription sets highlight from event dataId without an explicit panel check in this function. Reproduce through the host event bus; local safety remains unverified. | #439, #447 |
| [#91925](https://github.com/grafana/grafana/issues/91925), override names       | Converter matching does not prove editor name discovery.                                                                                                                    | #440, #447 |
| [#82340](https://github.com/grafana/grafana/issues/82340), colors               | Compare actual rendered colors and legend swatches; the report alone does not establish a current failure.                                                                  | #437, #447 |
| [#128118](https://github.com/grafana/grafana/issues/128118), labels             | Use constrained-size fixtures and inspect images for overlap and clipping.                                                                                                  | #441, #447 |
| [#116362](https://github.com/grafana/grafana/issues/116362), limit UX           | Prove omitted and explicit limits and viewer-visible truncation.                                                                                                            | #442, #447 |
| [PR #137071](https://github.com/grafana/grafana/pull/137071), schema colors     | Gradient endpoint loss is an author-reported possibility; verify round trips before treating it as confirmed.                                                               | #437, #448 |

The four enhancement sources remain in #443–#446. No new issue is needed for defaults,
legacy migration, accessibility or grouping semantics: the owners above already cover them.
#451 is new because suggestion eligibility and preview behavior had no implementation owner.

## Audit completion and release handoff

#433 can close when this map is reviewed and merged. Implementation and browser proof belong
to the linked issues. Unverified rows are not release passes.

[#449][i449] owns the release-time upstream recheck. Before release it must:

- Record current main and actual release-candidate SHAs; compare editor, schema, renderer,
  migrations, suggestions, shared data reduction and relevant host changes with this baseline.
- Refresh open upstream issues and PRs; record fixes already present and new risks.
- Update this map and assign each newly found gap an issue and validation requirement.
- Link passing #447 browser and #448 persistence results, accessibility/performance evidence,
  install/upgrade/signing checks, documentation and any explicitly accepted deviations.
- Describe remaining work for Grafana core adoption. Publishing an external panel does not
  replace the built-in panel by itself.

[core-module]: https://github.com/grafana/grafana/blob/a3d7e7dbb7d6c0a9330e50b4de7c4a88c1e842aa/public/app/plugins/panel/piechart/module.tsx
[core-schema]: https://github.com/grafana/grafana/blob/a3d7e7dbb7d6c0a9330e50b4de7c4a88c1e842aa/public/app/plugins/panel/piechart/panelcfg.gen.ts
[core-panel]: https://github.com/grafana/grafana/blob/a3d7e7dbb7d6c0a9330e50b4de7c4a88c1e842aa/public/app/plugins/panel/piechart/PieChartPanel.tsx
[core-chart]: https://github.com/grafana/grafana/blob/a3d7e7dbb7d6c0a9330e50b4de7c4a88c1e842aa/public/app/plugins/panel/piechart/PieChart.tsx
[core-migration]: https://github.com/grafana/grafana/blob/a3d7e7dbb7d6c0a9330e50b4de7c4a88c1e842aa/public/app/plugins/panel/piechart/migrations.ts
[core-suggestions]: https://github.com/grafana/grafana/blob/a3d7e7dbb7d6c0a9330e50b4de7c4a88c1e842aa/public/app/plugins/panel/piechart/suggestions.ts
[core-reduce]: https://github.com/grafana/grafana/blob/a3d7e7dbb7d6c0a9330e50b4de7c4a88c1e842aa/public/app/plugins/panel/stat/common.ts
[matrix]: ../src/modules/part-to-whole/parity.md
[i72]: https://github.com/grafana/dataviz/issues/72
[i182]: https://github.com/grafana/dataviz/issues/182
[i434]: https://github.com/grafana/dataviz/issues/434
[i435]: https://github.com/grafana/dataviz/issues/435
[i436]: https://github.com/grafana/dataviz/issues/436
[i437]: https://github.com/grafana/dataviz/issues/437
[i438]: https://github.com/grafana/dataviz/issues/438
[i439]: https://github.com/grafana/dataviz/issues/439
[i440]: https://github.com/grafana/dataviz/issues/440
[i441]: https://github.com/grafana/dataviz/issues/441
[i442]: https://github.com/grafana/dataviz/issues/442
[i443]: https://github.com/grafana/dataviz/issues/443
[i444]: https://github.com/grafana/dataviz/issues/444
[i445]: https://github.com/grafana/dataviz/issues/445
[i446]: https://github.com/grafana/dataviz/issues/446
[i447]: https://github.com/grafana/dataviz/issues/447
[i448]: https://github.com/grafana/dataviz/issues/448
[i449]: https://github.com/grafana/dataviz/issues/449
[i451]: https://github.com/grafana/dataviz/issues/451
