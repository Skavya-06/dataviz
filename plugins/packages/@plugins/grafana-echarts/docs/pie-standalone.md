# Standalone Pie panel

The standalone artifact uses the existing `grafana-echartsparttowhole-panel` identity and part-to-whole entry point. It includes the Pie and Funnel variants. The app retains its nested panel.

Run commands from `plugins/`:

```sh
pnpm --filter @plugins/grafana-echarts run package:pie
GRAFANA_PORT=4015 GRAFANA_CONTAINER_NAME=pie-434-4015 GRAFANA_VERSION=13.1.0 pnpm --filter @plugins/grafana-echarts run server:pie
```

Choose a free port and a unique container name. The stack provisions the part-to-whole demonstrations and only mounts the standalone build. Restart Grafana after manifest changes. Open the Pie parity dashboard and verify slices, legend, tooltip, and editor options. Build again before browser checks. Do not run app or Relations builds while this stack uses `dist`.

The archive contains one directory named after the plugin ID and a SHA-256 checksum. Packaging rejects an app or Relations build and missing required files.

## Release and signing

`src/modules/part-to-whole/package.json` owns the version. Release Please creates the independent `grafana-echartsparttowhole-panel/vVERSION` tag. The CI target in `plugin-ci.json` builds and validates the artifact. The existing release workflow signs, validates, and attaches the plugin archive to the GitHub release. Signing requires the configured release credentials and environment approvals; local development uses an unsigned build. Do not distribute a local unsigned build as a signed release.

For manual signing, build first, run the package sign script with the approved signing credentials, then run `archive:pie` to include the signature. See `.github/actions/RELEASES.md` for release prerequisites. Catalog publication is not automatic for this panel. Shared-library changes that should ship must also touch the panel release directory so Release Please includes them.

## Validation evidence for issue 434

The standalone archive and app build pass locally. Focused tests cover the standalone entry, identity, version, and rejection of wrong or incomplete artifacts. No canvas snapshots changed. The Docker daemon did not respond to `docker info` within 15 seconds, so browser installation and plugin-validator container checks remain pending. Signing is exercised by the credentialed release workflow, not the local unsigned build.

Upstream Pie history was checked on 2026-12-03. Recent changes include legend limits (`c7ba13a4896e`), hook lint fixes (`a31939edc93c`), and migration handler typing (`1f7a420c9a37`). These do not change the standalone packaging contract.
