# Deployment

The website is a static front-end prototype and is published with GitHub Actions.

The workflow is `.github/workflows/deploy.yml`. It runs when commits are pushed to `main`.

The workflow is configured to enable the repository's GitHub Pages site and publish the repository root. Once the first deployment succeeds, the public site URL is shown in **Settings → Pages** and in the completed workflow run.

If the workflow cannot enable Pages automatically, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**, then re-run the workflow.

No Hypixel API key is needed for this static preview. A live profile lookup will require a separate server-side implementation.
