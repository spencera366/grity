# GRITY

GRITY is a local-first strength training PWA. No server, account, API key, or external runtime is required. The source and the generated site are independent of any particular hosting provider. The exercise illustrations and app icons are included.

## Build and test

Requires Node.js 20+; no dependencies to install.

```sh
node build-pwa.cjs
for f in test-*.cjs; do node "$f" || exit; done
GRITY_TEST_ORIGIN=https://example.github.io/grity/ node test-pwa.cjs
```

The output is `dist/` (including `.nojekyll`). Serve that directory via HTTPS, or localhost for local development. Do not open index.html directly as a file when testing service workers.

## GitHub Pages

This package is not published. After reviewing the repository name, account, public-site visibility, and generated files, enable Pages using GitHub Actions in the repository settings. The provided workflow is manually triggered, so initial deployment is an explicit step. This will publish only the generated `dist/` artifact. No real workout records, progress-photo backups, passwords, or tokens should ever be committed or uploaded.

A typical project URL is `https://<username>.github.io/grity/`. The manifest, service worker, icons and app use relative paths. Choose a dedicated origin for GRITY if you intend to host other untrusted apps under the same github.io origin, because browser storage is isolated by origin, not project path.

For a standard iPhone home screen installation, use Safari's Share → Add to Home Screen on the final HTTPS URL. Launch the installed app while online and wait for Settings to say the offline app is ready. For an optional removable Web Clip, set `GRITY_SITE_URL` to the final HTTPS URL before building. GitHub Pages may not serve a configuration profile with the specific MIME type needed by iOS; standard Safari installation is the recommended route. No old-domain Web Clip is included by default.

## Transfer private records

In the existing installation that contains your real data, go to Settings → Export backup. Save the resulting JSON privately in Files. It includes workout logs, routines, exercise notes, weigh-ins, active workout state and progress photo image data. It is not encrypted by the app. No upload is needed.

Open the new installed app once online, then Settings → Restore backup. Select the JSON in Files, review the counts and confirm replacement. Restore replaces the new installation's current training and photo records. Verify workouts, notes, body weight, photos and the four-workout weekly goal; then close and reopen in airplane mode and check that records still load. Keep the old installation and backup until this is verified. Storage on different domains is separate. If a backup is too large (150 MiB limit), do not delete original photos to force migration; investigate a safe alternative.

Fresh installs use generic demonstration routines and sample history, not the previous owner's personalized starter values; the original backup reinstates saved routines and history. The JSON backup format remains version 1. This app does not sync data between devices. Keep periodic private backups.

## Verification and limitations

Unit and simulation tests cover logging, notes and PRs, workout deletion, weekly goal, backup format, offline app-shell caching, cache updates, subpath hosting and optional Web Clip generation. Actual Safari/iPhone installation, airplane mode and restore on the final origin still require device testing before switching over.
