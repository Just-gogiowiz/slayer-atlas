# Slayer Atlas

A dark, beginner-friendly Slayer guide and progression companion for Hypixel SkyBlock, with an Ironman-first approach. Built to make the Slayer grind easier to understand and help friends find their next goal.

## Current features

- Overview of all six current Slayer paths: Zombie, Spider, Wolf, Enderman, Vampire and Blaze.
- Search by Slayer name, boss or unlock requirement.
- Select a Slayer to view its boss, unlock requirement and core crafting materials.
- Starter progression checklist with progress saved in the browser using local storage.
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

The GitHub Pages site currently features six detailed Slayer field guides with tier-by-tier boss information, beginner explanations, and recommended armor, weapons, and support items. The guide hub also lists Mining, Foraging, Hunting, Farming, Dungeons, Combat, and Fishing as upcoming sections.

Slayer loadout recommendations live in `slayer-loadouts.json`; boss statistics and mechanics live in `slayer-data.json`. These community-guide recommendations can change with game updates, so verify important requirements in-game before committing to a long Ironman grind.
