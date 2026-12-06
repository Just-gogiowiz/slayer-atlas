"use client";

import { useEffect, useMemo, useState } from "react";

type Slayer = {
  id: string;
  name: string;
  subtitle: string;
  symbol: string;
  accent: string;
  description: string;
  focus: string;
  arena: string;
};

const slayers: Slayer[] = [
  { id: "zombie", name: "Revenant Horror", subtitle: "ZOMBIE SLAYER", symbol: "☠", accent: "red", description: "A durable undead hunt built around sustain, damage and careful progression.", focus: "Sustain · Undead drops", arena: "Graveyard / Hub" },
  { id: "spider", name: "Tarantula Broodfather", subtitle: "SPIDER SLAYER", symbol: "⌘", accent: "violet", description: "A fast-paced hunt where mobility and consistent damage matter.", focus: "Mobility · Spider drops", arena: "Spider's Den" },
  { id: "wolf", name: "Sven Packmaster", subtitle: "WOLF SLAYER", symbol: "狼", accent: "cyan", description: "A close-range encounter. Prepare your survivability before pushing tiers.", focus: "Survivability · Wolf drops", arena: "Ruins / Park" },
  { id: "enderman", name: "Voidgloom Seraph", subtitle: "ENDERMAN SLAYER", symbol: "✧", accent: "blue", description: "A mechanics-focused fight with increasingly demanding gear checks.", focus: "Mechanics · Endgame gear", arena: "The End" },
  { id: "blaze", name: "Inferno Demonlord", subtitle: "BLAZE SLAYER", symbol: "♨", accent: "orange", description: "A specialist hunt that rewards preparation and understanding the boss phases.", focus: "Specialist setup · Demon drops", arena: "Crimson Isle" },
  { id: "vampire", name: "Riftstalker Bloodfiend", subtitle: "VAMPIRE SLAYER", symbol: "血", accent: "pink", description: "A Rift hunt with its own progression, resources and encounter rules.", focus: "Rift progression · Vampire drops", arena: "The Rift" }
];

const starterTasks = [
  { id: "profile", label: "Choose the Ironman profile you want to track", detail: "Profile linking will be added with the Hypixel API integration." },
  { id: "slayer", label: "Pick the Slayer you want to work on first", detail: "Start with a target that matches your current gear and progression." },
  { id: "tiers", label: "Review the boss tiers and encounter mechanics", detail: "Learn the fight before spending materials on upgrades." },
  { id: "gear", label: "Make a gear and accessory upgrade plan", detail: "The detailed item-by-item planner is under construction." },
  { id: "drops", label: "Set a goal for the drops and recipes you need", detail: "Drop tables and recipe tracking will be added to each Slayer page." }
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("all");
  const [checks, setChecks] = useState<string[]>([]);
  const [player, setPlayer] = useState("");
  const [playerInput, setPlayerInput] = useState("");
  const [selected, setSelected] = useState<Slayer | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("slayer-atlas-checks");
      if (saved) setChecks(JSON.parse(saved) as string[]);
    } catch { /* Ignore invalid local browser data. */ }
  }, []);

  useEffect(() => {
    try { localStorage.setItem("slayer-atlas-checks", JSON.stringify(checks)); } catch { /* Storage may be disabled. */ }
  }, [checks]);

  const filtered = useMemo(() => slayers.filter((s) =>
    (active === "all" || s.id === active) &&
    (s.name.toLowerCase().includes(query.toLowerCase()) ||
     s.subtitle.toLowerCase().includes(query.toLowerCase()) ||
     s.arena.toLowerCase().includes(query.toLowerCase()))
  ), [active, query]);

  const toggleTask = (id: string) => setChecks((current) =>
    current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  );

  const connectPreview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = playerInput.trim();
    if (clean.length > 0) setPlayer(clean);
  };

  const completion = Math.round((checks.length / starterTasks.length) * 100);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#top"><span className="brand-mark">✦</span><span className="brand-name">SLAYER<span>ATLAS</span><small>SKYBLOCK COMPANION</small></span></a>
        <div className="side-label">WORKSPACE</div>
        <a className="nav-link active" href="#top"><span>▦</span> Overview</a>
        <a className="nav-link" href="#slayers"><span>⚔</span> Slayer guide</a>
        <a className="nav-link" href="#checklist"><span>☑</span> Progress checklist</a>
        <div className="side-label side-spaced">REFERENCE</div>
        <a className="nav-link" href="#coming-soon"><span>◇</span> Gear & accessories</a>
        <a className="nav-link" href="#coming-soon"><span>♧</span> Pets & utility</a>
        <div className="sidebar-bottom"><span className="status-dot" /> GUIDE DATABASE <b>v0.1</b><p>Unofficial community project</p></div>
      </aside>

      <main className="main" id="top">
        <header className="topbar"><div><span className="crumb">SKYBLOCK /</span> SLAYER ATLAS</div><div className="top-status"><span className="status-dot" /> GUIDE MODE <span className="version-pill">EARLY ACCESS</span></div></header>

        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> IRONMAN PROGRESSION COMPANION</div>
            <h1>Hunt smarter.<br /><em>Progress further.</em></h1>
            <p>A practical route through every Hypixel SkyBlock Slayer. Understand each hunt, plan your upgrades and keep track of your goals.</p>
            <a className="primary-button" href="#slayers">Explore slayers <span>↗</span></a>
          </div>
          <div className="hero-graphic" aria-hidden="true">
            <div className="graphic-ring ring-one" /><div className="graphic-ring ring-two" /><div className="graphic-core">✦</div>
            <div className="graphic-caption">THE HUNT<br /><strong>STARTS HERE</strong></div>
            <span className="graphic-star star-one">✧</span><span className="graphic-star star-two">✦</span>
          </div>
          <div className="hero-index">ATLAS / 001</div>
        </section>

        <section className="profile-bar">
          <div className="profile-emblem">✧</div>
          <div className="profile-copy"><strong>{player ? player : "Player profile"}</strong><span>{player ? "Local preview name only — no Hypixel profile has been fetched." : "Connect a Minecraft profile when secure API access is configured."}</span></div>
          <form className="profile-form" onSubmit={connectPreview}>
            <input aria-label="Minecraft username" placeholder="Minecraft username" maxLength={16} value={playerInput} onChange={(e) => setPlayerInput(e.target.value)} />
            <button type="submit">Preview name</button>
          </form>
          <span className="preview-label">PREVIEW ONLY</span>
        </section>

        <section className="section" id="slayers">
          <div className="section-heading">
            <div><div className="eyebrow">THE HUNTING GROUNDS</div><h2>Choose your target</h2><p>Six Slayer paths. Different mechanics, drops and progression goals.</p></div>
            <div className="section-count"><strong>06</strong><span>SLAYERS</span></div>
          </div>
          <div className="toolbar">
            <div className="filter-tabs">
              <button className={active === "all" ? "filter active-filter" : "filter"} onClick={() => setActive("all")}>All targets</button>
              {slayers.map((s) => <button key={s.id} className={active === s.id ? "filter active-filter" : "filter"} onClick={() => setActive(s.id)}>{s.subtitle.replace(" SLAYER", "")}</button>)}
            </div>
            <input className="search-input" aria-label="Search slayers" placeholder="⌕  Search targets..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="slayer-grid">
            {filtered.map((s, i) => <button key={s.id} className={`slayer-card ${s.accent}`} onClick={() => setSelected(s)}>
              <div className="card-top"><span className="card-number">0{i + 1} / TARGET</span><span className="card-arrow">↗</span></div>
              <div className="boss-symbol">{s.symbol}</div>
              <div className="card-meta">{s.subtitle}</div><h3>{s.name}</h3><p>{s.description}</p>
              <div className="card-footer"><span>{s.focus}</span><span>VIEW GUIDE →</span></div>
            </button>)}
            {filtered.length === 0 && <div className="empty-state">No Slayer matches that search. Try another name.</div>}
          </div>
        </section>

        <section className="section checklist-section" id="checklist">
          <div className="check-intro"><div className="eyebrow">YOUR NEXT STEPS</div><h2>Progress checklist</h2><p>Keep your goals in one place. Your checked tasks are saved in this browser.</p><div className="save-note"><span className="status-dot" /> SAVED LOCALLY ON THIS DEVICE</div></div>
          <div className="check-panel">
            <div className="check-panel-head"><div><span className="panel-kicker">PERSONAL ROUTE</span><h3>Ironman starter goals</h3></div><div className="completion">{checks.length}<span> / {starterTasks.length}</span></div></div>
            <div className="progress-track"><div style={{ width: `${completion}%` }} /></div>
            <div className="progress-caption"><span>YOUR PROGRESS</span><span>{completion}% COMPLETE</span></div>
            <div className="task-list">{starterTasks.map((task) => <label className={checks.includes(task.id) ? "task complete" : "task"} key={task.id}>
              <input type="checkbox" checked={checks.includes(task.id)} onChange={() => toggleTask(task.id)} />
              <span className="fake-check">{checks.includes(task.id) ? "✓" : ""}</span>
              <span className="task-copy"><strong>{task.label}</strong><small>{task.detail}</small></span>
            </label>)}</div>
          </div>
        </section>

        <section className="coming-grid" id="coming-soon">
          <article className="coming-card"><div className="eyebrow">LOADOUT PLANNING</div><div className="coming-icon">◇</div><h3>Gear & accessories</h3><p>Weapons, armor, accessory powers, enchantments and upgrade paths for every target.</p><span>IN DEVELOPMENT <b>01</b></span></article>
          <article className="coming-card"><div className="eyebrow">SUPPORT YOUR HUNT</div><div className="coming-icon">♧</div><h3>Pets & utility</h3><p>Compare pet roles, healing tools, power orbs and utility items for each encounter.</p><span>IN DEVELOPMENT <b>02</b></span></article>
          <article className="coming-card"><div className="eyebrow">COLLECT & CRAFT</div><div className="coming-icon">⌑</div><h3>Drops & recipes</h3><p>Track Slayer materials, useful drops, crafts and collection goals in one route.</p><span>IN DEVELOPMENT <b>03</b></span></article>
        </section>

        <footer><span>✦ SLAYER ATLAS</span><span>Unofficial Hypixel SkyBlock companion · Not affiliated with Hypixel Inc.</span></footer>
      </main>

      {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className={`detail-modal ${selected.accent}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setSelected(null)} aria-label="Close guide">×</button>
        <div className="eyebrow">{selected.subtitle}</div><div className="modal-symbol">{selected.symbol}</div><h2 id="modal-title">{selected.name}</h2><p>{selected.description}</p>
        <div className="detail-row"><span>HUNTING AREA</span><strong>{selected.arena}</strong></div>
        <div className="detail-row"><span>PREPARATION FOCUS</span><strong>{selected.focus}</strong></div>
        <div className="modal-notice">Detailed tier requirements, verified gear recommendations, mechanics and drop tables are being built for this guide.</div>
        <button className="primary-button modal-button" onClick={() => { setSelected(null); document.getElementById("checklist")?.scrollIntoView({ behavior: "smooth" }); }}>Open my checklist <span>↗</span></button>
      </section></div>}
    </div>
  );
}