const SITE_ORIGIN = "https://just-gogiowiz.github.io";
const ALLOWED_ORIGINS = new Set([
  SITE_ORIGIN,
  "http://localhost:8000",
  "http://127.0.0.1:8000",
  "http://localhost:8787",
  "http://127.0.0.1:8787"
]);
const SLAYER_NAMES = {
  zombie: "Revenant Horror",
  spider: "Tarantula Broodfather",
  wolf: "Sven Packmaster",
  enderman: "Voidgloom Seraph",
  blaze: "Inferno Demonlord",
  vampire: "Riftstalker Bloodfiend"
};
const TIER_LABELS = ["I", "II", "III", "IV", "V"];

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=60, s-maxage=300" : "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders
    }
  });
}

function withCors(response, origin) {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.set("Vary", "Origin");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function normalizeUuid(value) {
  return String(value || "").replace(/-/g, "").toLowerCase();
}

function numberOrZero(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function readTierKills(boss, tierIndex) {
  const legacy = boss?.[`tier_${tierIndex}`] || boss?.[`tier${tierIndex}`];
  const candidates = [
    boss?.[`bossKillsTier${tierIndex}`],
    boss?.[`boss_kills_tier_${tierIndex}`],
    boss?.[`tier_${tierIndex}_kills`],
    boss?.[`tier${tierIndex}Kills`],
    legacy?.kills
  ];
  for (const candidate of candidates) {
    if (candidate !== undefined && candidate !== null) return numberOrZero(candidate);
  }
  return 0;
}

function readSlayerBosses(member) {
  const raw = member?.slayer?.bosses
    || member?.slayer_bosses
    || member?.slayer?.slayer_bosses
    || member?.profile?.slayer?.bosses
    || null;

  if (!raw) return { available: false, bosses: {} };
  if (Array.isArray(raw)) {
    const mapped = {};
    for (const boss of raw) {
      const key = String(boss?.type || boss?.name || boss?.id || "").toLowerCase();
      if (key) mapped[key] = boss;
    }
    return { available: true, bosses: mapped };
  }
  return { available: true, bosses: raw };
}

function extractSlayers(member) {
  const source = readSlayerBosses(member);
  let totalXp = 0;
  let totalKills = 0;

  const slayers = Object.entries(SLAYER_NAMES).map(([id, name]) => {
    const boss = source.bosses?.[id] || source.bosses?.[id.toUpperCase()] || {};
    const xp = numberOrZero(boss.xp ?? boss.experience);
    const tierKills = TIER_LABELS.map((_, index) => readTierKills(boss, index));
    const reportedTotal = numberOrZero(boss.totalKills ?? boss.total_kills);
    const kills = reportedTotal || tierKills.reduce((sum, value) => sum + value, 0);
    totalXp += xp;
    totalKills += kills;
    return { id, name, xp, totalKills: kills, tierKills };
  });

  return { available: source.available, totalXp, totalKills, slayers };
}

function findPlayerMember(profile, uuid) {
  const members = profile?.members || {};
  const target = normalizeUuid(uuid);
  if (!target) return null;
  if (!Array.isArray(members) && normalizeUuid(members.player_id) === target) return members;
  if (Array.isArray(members)) {
    return members.find(member => normalizeUuid(member?.player_id) === target) || null;
  }
  for (const [memberKey, member] of Object.entries(members)) {
    if (normalizeUuid(memberKey) === target || normalizeUuid(member?.player_id) === target) {
      return member;
    }
  }
  return null;
}

function normalizeProfile(profile, uuid) {
  const member = findPlayerMember(profile, uuid);
  const slayerData = member ? extractSlayers(member) : {
    available: false,
    totalXp: 0,
    totalKills: 0,
    slayers: Object.entries(SLAYER_NAMES).map(([id, name]) => ({
      id, name, xp: 0, totalKills: 0, tierKills: [0, 0, 0, 0, 0]
    }))
  };
  return {
    profileId: profile.profile_id || null,
    profileName: profile.cute_name || "Unknown profile",
    gameMode: profile.game_mode || "normal",
    isIronman: String(profile.game_mode || "").toLowerCase().includes("ironman"),
    selected: Boolean(profile.selected),
    memberFound: Boolean(member),
    slayerDataAvailable: slayerData.available,
    totalSlayerXp: slayerData.totalXp,
    totalBossKills: slayerData.totalKills,
    slayers: slayerData.slayers
  };
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(10000)
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("UPSTREAM_INVALID_RESPONSE");
  }
  return { response, data };
}

export default {
  async fetch(request, env, ctx) {
    const requestUrl = new URL(request.url);
    const origin = request.headers.get("Origin") || SITE_ORIGIN;

    if (!ALLOWED_ORIGINS.has(origin)) {
      return jsonResponse({ success: false, error: "ORIGIN_NOT_ALLOWED" }, 403);
    }

    if (request.method === "OPTIONS") {
      return withCors(new Response(null, { status: 204 }), origin);
    }

    if (request.method !== "GET" || requestUrl.pathname !== "/api/player") {
      return withCors(jsonResponse({ success: false, error: "NOT_FOUND" }, 404), origin);
    }

    const username = (requestUrl.searchParams.get("username") || "").trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) {
      return withCors(jsonResponse({
        success: false,
        error: "INVALID_USERNAME",
        message: "Enter a Minecraft username containing 3–16 letters, numbers or underscores."
      }, 400), origin);
    }

    if (!env.HYPIXEL_API_KEY) {
      return withCors(jsonResponse({
        success: false,
        error: "API_NOT_CONFIGURED",
        message: "The server is missing its HYPIXEL_API_KEY secret."
      }, 503), origin);
    }

    // Cache by username to avoid repeating the same Mojang and Hypixel requests.
    const normalizedName = username.toLowerCase();
    const cacheKey = new Request(
      "https://atlas-profile-cache.invalid/api/player?username=" + encodeURIComponent(normalizedName)
    );
    try {
      const cached = await caches.default.match(cacheKey);
      if (cached) return withCors(cached, origin);
    } catch {
      // Continue without edge cache if the runtime cache is temporarily unavailable.
    }

    try {
      const mojangUrl = "https://api.minecraftservices.com/minecraft/profile/lookup/name/" + encodeURIComponent(username);
      const mojang = await fetchJson(mojangUrl, {
        headers: { "Accept": "application/json" }
      });

      if (mojang.response.status === 404 || !mojang.data?.id) {
        return withCors(jsonResponse({
          success: false,
          error: "PLAYER_NOT_FOUND",
          message: "No Java Edition Minecraft account was found with that username."
        }, 404), origin);
      }
      if (!mojang.response.ok) {
        return withCors(jsonResponse({
          success: false,
          error: "MOJANG_LOOKUP_FAILED",
          message: "Minecraft account lookup is temporarily unavailable. Try again shortly."
        }, 502), origin);
      }

      const uuid = normalizeUuid(mojang.data.id);
      const hypixelUrl = "https://api.hypixel.net/v2/skyblock/profiles?uuid=" + encodeURIComponent(uuid);
      const hypixel = await fetchJson(hypixelUrl, {
        headers: {
          "Accept": "application/json",
          "API-Key": env.HYPIXEL_API_KEY
        }
      });

      if (hypixel.response.status === 403) {
        return withCors(jsonResponse({
          success: false,
          error: "HYPIXEL_KEY_REJECTED",
          message: "Hypixel rejected the API key. Check that the secret is the active key for this registered application."
        }, 502), origin);
      }
      if (hypixel.response.status === 429) {
        const reset = hypixel.response.headers.get("RateLimit-Reset");
        return withCors(jsonResponse({
          success: false,
          error: "HYPIXEL_RATE_LIMIT",
          message: "The Hypixel API request limit has been reached. Try again after the rate limit resets.",
          retryAfter: reset ? Number(reset) : null
        }, 429), origin);
      }
      if (!hypixel.response.ok || hypixel.data?.success === false) {
        return withCors(jsonResponse({
          success: false,
          error: "HYPIXEL_LOOKUP_FAILED",
          message: "Hypixel could not return SkyBlock profiles for this player."
        }, 502), origin);
      }

      const rawProfiles = Array.isArray(hypixel.data?.profiles) ? hypixel.data.profiles : [];
      const profiles = rawProfiles
        .map(profile => normalizeProfile(profile, uuid))
        .sort((a, b) => Number(b.selected) - Number(a.selected));

      const result = {
        success: true,
        player: {
          username: mojang.data.name || username,
          uuid
        },
        profiles,
        fetchedAt: new Date().toISOString(),
        source: "Hypixel Public API v2"
      };

      const response = jsonResponse(result, 200);
      try {
        ctx.waitUntil(caches.default.put(cacheKey, response.clone()));
      } catch {
        // Successful lookup still works if edge caching is unavailable.
      }
      return withCors(response, origin);
    } catch (error) {
      const isTimeout = error?.name === "TimeoutError" || error?.name === "AbortError";
      return withCors(jsonResponse({
        success: false,
        error: isTimeout ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE",
        message: "A profile service is temporarily unavailable. Please try again."
      }, 502), origin);
    }
  }
};
