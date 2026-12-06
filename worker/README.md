# Live Hypixel profile API setup

The Atlas profile page is wired to a small server-side endpoint in `worker/index.js`. The browser never receives the Hypixel API key.

## What it does

1. Resolves a Java Edition username to a UUID using the public Minecraft Services lookup.
2. Requests that player's SkyBlock profiles from Hypixel's `/v2/skyblock/profiles` endpoint.
3. Returns only the profile name, game mode, total Slayer XP, Slayer boss XP and tier kill counts.
4. Caches successful profile lookups for a short period to reduce repeat API calls.

The Worker is intentionally a single-purpose profile endpoint. It is not a general-purpose Hypixel API proxy.

## One-time setup

### 1. Register the Hypixel application

Open the [Hypixel Developer Dashboard](https://developer.hypixel.net/create/) and register an application for this project.

For a non-monetized project used by you and a small group of friends, Hypixel describes a Personal API application as the starting option. A service intended for general public use or monetization needs a Production application; the current `github.io` site does not meet Hypixel's custom-domain requirement for Production applications. Read the [current API policies](https://developer.hypixel.net/policies/) before launching the profile lookup to a wider audience.

Do not paste the API key into ChatGPT, GitHub files, `api-config.js`, browser developer tools, or the website. Do not send it to other people.

### 2. Deploy the Worker

Install Node.js, then open a terminal in this `worker` folder:

```bash
npm install
npx wrangler login
npm run deploy
```

Wrangler will create the Worker named `big-hypixel-skyblock-guide-atlas-api` and print its `workers.dev` URL.

### 3. Add the Hypixel key as a secret

In the same terminal, run:

```bash
npx wrangler secret put HYPIXEL_API_KEY
```

Paste the key into the terminal prompt only. Wrangler stores it as an encrypted Worker secret. Do not put the value in a config file or commit it.

You can also add it in Cloudflare Dashboard → Workers & Pages → your Worker → Settings → Variables and Secrets → Add → Secret. Set the name to exactly `HYPIXEL_API_KEY`, paste the value, and Deploy.

### 4. Connect the website to your Worker

Open the root `api-config.js` file and set the endpoint to the Worker URL followed by `/api/player`:

```js
window.ATLAS_PROFILE_API = "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/api/player";
```

Commit that one-line change to `main`. GitHub Pages will redeploy the website. The profile page is then ready to use.

### 5. Test it

Open:

```
https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/api/player?username=Notch
```

A successful response is JSON containing the resolved Minecraft account and any returned SkyBlock profiles. The browser profile page provides a friendlier display.

## Notes and limits

- The Worker accepts requests from the Atlas GitHub Pages origin and localhost development origins only.
- It validates usernames and exposes only the player/profile fields the Atlas needs.
- Successful lookups are cached for up to five minutes at the edge.
- Hypixel API rate limits vary by application and are returned in response headers. If the limit is reached, wait for the reset rather than retrying repeatedly.
- Slayer XP is read from the profile member data. If a member or Slayer fields are absent from Hypixel's response, the site reports that data as unavailable instead of inventing values.
- The API key remains on the server. It is never required in the website form.

## Hypixel hosting recommendation

Hypixel's policy says not to expose keys in client code or share them with third parties. It also recommends avoiding publicly hosted services because their outbound IP addresses may be shared. A Cloudflare Worker keeps the key out of the browser and repository, but it is still public cloud hosting; for a larger production deployment, consider moving this backend to a server with a dedicated outbound IP and make sure the application type and domain meet Hypixel's current policy.
