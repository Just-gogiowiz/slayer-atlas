# Slayer Atlas

A dark, beginner-friendly Hypixel SkyBlock Guide Atlas with an Ironman-first approach. It combines detailed Slayer field guides with progression roadmaps for Mining, Foraging, Hunting, Farming, Dungeons, Combat and Fishing.

## Current features

- Overview of all six current Slayer paths: Zombie, Spider, Wolf, Enderman, Vampire and Blaze.
- Seven expanded guide paths: Mining, Foraging, Hunting, Farming, Dungeons, Combat and Fishing.
- Three-stage progression roadmaps, core mechanics, upgrade priorities, Ironman notes and common mistakes for each guide path.
- Dedicated Slayer boss pages with tier-by-tier stats, mechanics, gear recommendations and drops.
- Personal Slayer progression checklist saved in the browser using local storage.
- Responsive layout for desktop and mobile.
- Automatic GitHub Pages deployment workflow.

## Run locally

No build step or dependencies are required for the current prototype. Open `index.html` in a browser, or serve this folder with any static web server.

## Publish with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. The workflow in `.github/workflows/deploy.yml` will publish the site after a push to `main`.

## Live profile integration

The profile page is connected to a server-side API Worker in `worker/`. It resolves a Java Edition username and reads the player's SkyBlock profiles, Slayer XP and boss kill counts from the Hypixel Public API. It does not import inventories or equipment yet.

The Worker code is ready, but the live lookup is not active until a Hypixel API application is registered, its key is stored as the encrypted `HYPIXEL_API_KEY` Worker secret, and the deployed Worker URL is configured in `api-config.js`.

See [worker/README.md](worker/README.md) for the one-time setup. Never put a Hypixel API key in browser code or commit it to this repository.

## Game-data reference

Unlock requirements and the primary Slayer crafting materials are based on the [Hypixel SkyBlock Wiki — Slayer Quests](https://hypixelskyblock.minecraft.wiki/w/Slayer_Quests) and [Slayer Bosses](https://hypixelskyblock.minecraft.wiki/w/Slayer_Bosses). The in-game game state can change; verify important requirements in-game before relying on a guide entry.

---

Unofficial community project. Not affiliated with Hypixel.


## The Big Hypixel SkyBlock Guide Atlas

The GitHub Pages site features six detailed Slayer field guides and seven dedicated progression guides: Mining, Foraging, Hunting, Farming, Dungeons, Combat, and Fishing. Each progression guide includes a staged roadmap, key mechanics, upgrade priorities, Ironman advice, common mistakes and community reference links. Guide content is stored in `guide-data.json` and rendered through `guide.html`.

Slayer loadout recommendations live in `slayer-loadouts.json`; boss statistics and mechanics live in `slayer-data.json`. These community-guide recommendations can change with game updates, so verify important requirements in-game before committing to a long Ironman grind.
