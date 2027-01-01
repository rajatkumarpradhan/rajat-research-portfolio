# Rajat Kumar Pradhan - research portfolio

React/Vite single-page portfolio, with Cloudflare Pages Functions under `functions/api/` for the research assistant, image, vision and starter-site endpoints. The source was packaged from the workspace used for the September 28, 2026 Cloudflare Pages deployment at https://bd9fd2db.rajat-kumar-pradhan.pages.dev/ . The only intentional code difference in this archive is that the public-form access key literal was replaced with `REPLACE_WITH_WEB3FORMS_ACCESS_KEY` before sharing source. The form is currently disabled in the app (`contactReady=false`), so replacing that value is not needed to reproduce the current behavior. Do not commit a private key to GitHub.

## Build and run

- Node.js 20+ recommended.
- `npm ci`
- `npm run dev` for local Vite preview (Pages Functions do not run under the Vite server).
- `npm run build` outputs the site to `dist/` and writes a Pages advanced-mode worker to `dist/_worker.js`.
- Direct upload: upload the contents of `dist/`, including `_worker.js`. The worker serves `/api/*` and passes every other request to the static assets through `env.ASSETS`.
- Required Pages binding for production: Workers AI, variable name `AI`. In the Cloudflare dashboard open the Pages project, Settings, the production environment, Bindings, Add, Workers AI, and name it `AI`. Redeploy after adding the binding. Chat uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, with `@cf/meta/llama-3.1-8b-instruct-fast` as a fallback. Photo reading uses `@cf/moondream/moondream3.1-9B-A2B`. Image generation uses `@cf/black-forest-labs/flux-1-schnell`.
- Optional contact delivery still needs the `WEB3FORMS_ACCESS_KEY` secret and `CONTACT_DELIVERY_VERIFIED=true`. The on-site form stays disabled until that is configured.
- The per-IP rate limit lives in the worker isolate memory. It is a basic abuse brake, not a global account-wide quota.
- Every uploaded file must stay at or under 2.9 MB. The build fails if any `dist` file exceeds that.
- The old Netlify site was removed at Rajat’s request.

The older `worker/` and `wrangler.jsonc` files are an alternate Workers-with-static-assets path, not the Pages deployment described above. `public/tools.jar` is needed by the in-browser Java lab. The build splits it into `dist/tools-parts/` so each uploaded file stays within 2.9 MB, and the Java lab reassembles those parts in the browser. Personal photos and footage are bundled for this portfolio, not licensed for reuse in other projects. Hero film: Nicola Narracci / Pexels, “Abstract Glowing Fiber Optical Network Lights” (https://www.pexels.com/video/abstract-glowing-fiber-optical-network-lights-29070793/), Pexels License, free for commercial use. Showreel: Pachon in Motion / Pexels, “Vibrant Fiber Optic Light Display” (https://www.pexels.com/video/vibrant-fiber-optic-light-display-32333921/), Pexels License, free for commercial use. Ocean footage: Chris The Island / Pexels, credited on the site. Compressed web copies live in `public/media/`. The site links to GitHub, LinkedIn and Instagram. The contact form is currently disabled; do not claim email delivery works. Some interactive features, including Java compilation, beach video playback and generated starter ZIPs, have not been fully verified across browsers.

Source archive note: `src/App.tsx` in shared archives replaces the disabled Web3Forms access-key literal with `REPLACE_WITH_WEB3FORMS_ACCESS_KEY`. The contact form is disabled (`contactReady=false`); do not commit the access key or treat the form as working.
