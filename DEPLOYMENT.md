# Deployment

The website is a static front-end prototype and is published with GitHub Actions.

The workflow is `.github/workflows/deploy.yml`. It runs when commits are pushed to `main`.

The workflow is configured to enable the repository's GitHub Pages site and publish the repository root. Once the first deployment succeeds, the public site URL is shown in **Settings → Pages** and in the completed workflow run.

If the workflow cannot enable Pages automatically, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**, then re-run the workflow.

No Hypixel API key is needed for this static preview. A live profile lookup will require a separate server-side implementation.


## Live Hypixel profile backend

The static website is connected to a separate Cloudflare Worker backend under `worker/`. Deploy it separately from GitHub Pages. The Hypixel API key must be configured as the encrypted `HYPIXEL_API_KEY` Worker secret; it must never be added to the static website, GitHub source files or `api-config.js`.

Follow [worker/README.md](worker/README.md) to register the Hypixel application, deploy the Worker, add the secret, and set the Worker endpoint in `api-config.js`. Until those steps are completed, the profile page will explain that the backend is not configured.
