# Deployment

M1 builds static assets into `dist/` and uses Vite preview for local verification.

M9 will add the manifest, install icons, Workbox precache, and an update prompt that waits for draft persistence before activating. M10 will configure pull-request CI and a GitHub Pages deployment gated by required checks and explicit release approval.

Set the build base from the confirmed hosting setup. A GitHub Pages project site generally builds with `/myspace/`. Confirm that hash URLs survive refresh and that the manifest start URL, service worker scope, and cached assets agree with the base. Verify install and offline launch on the deployed HTTPS origin.

Confirm repository visibility and hosting plan before release. If a private source repository and the zero-cost target cannot both be met on GitHub Pages, evaluate Cloudflare Pages or equivalent static hosting. Choose the production origin before adding personal content.
