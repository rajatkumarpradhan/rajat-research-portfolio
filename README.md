# Rajat Kumar Pradhan - research portfolio

Custom React/Vite portfolio, with a Cloudflare Worker with static assets and a research-guide endpoint. Run `npm ci && npm run build`; in Workers Builds use production branch `main`, build command `npm run build`, deploy command `npx wrangler deploy`. The `wrangler.jsonc` names the Worker `rajat-kumar-pradhan`, serves `dist` as SPA assets, sends `/api/*` to `worker/index.js`, and declares the Workers AI binding `AI`. The deployed URL is a `*.workers.dev` URL until a custom domain is attached; actual deployment and AI must be tested before claiming they work.

The contact form is intentionally not active here. The site links to Rajat's LinkedIn, GitHub and Instagram instead. Its earlier Netlify version used Netlify Forms, which does not carry across hosts. Do not add API keys or visitor data to this repository.

The Code Lab includes the CheerpJ Java runtime compiler JAR under `public/tools.jar`, which is required for the Java exercise. Personal photos and beach footage are bundled for this portfolio, not licensed for reuse in other projects. The beach footage is credited in the site.

Note: the contact-form access-key literal in `src/App.tsx` is the placeholder `REPLACE_WITH_WEB3FORMS_ACCESS_KEY`; the form is disabled in the app (`contactReady=false`), so no replacement is needed to reproduce current behavior. Do not commit a private key to GitHub.
