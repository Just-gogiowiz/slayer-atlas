/* Lightweight ambient starfield and cursor glow. Disabled for reduced-motion users. */
(function initAtlasAtmosphere(){
  if (typeof window === "undefined" || !document.body) return;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.id = "atlas-ambience";
  canvas.setAttribute("aria-hidden","true");
  const glow = document.createElement("div");
  glow.id = "atlas-pointer-glow";
  glow.setAttribute("aria-hidden","true");
  document.body.prepend(canvas,glow);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0, height = 0, frame = 0;
  let particles = [];
  const palette = [
    [124,232,220],
    [120,174,255],
    [210,165,255],
    [242,183,128]
  ];
  const rand = (min,max) => Math.random() * (max-min) + min;

  function resize(){
    const dpr = Math.min(window.devicePixelRatio || 1,1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width*dpr);
    canvas.height = Math.round(height*dpr);
    canvas.style.width = width+"px";
    canvas.style.height = height+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count = width < 700 ? 24 : Math.min(68,Math.round(width/22));
    particles = Array.from({length:count},()=>({
      x:rand(0,width), y:rand(0,height), r:rand(.45,1.65),
      vx:rand(-.11,.11), vy:rand(-.20,-.045),
      phase:rand(0,Math.PI*2), twinkle:rand(.006,.018),
      color:palette[Math.floor(rand(0,palette.length))]
    }));
    draw(0);
  }

  function draw(time){
    ctx.clearRect(0,0,width,height);
    const t = time || 0;
    for(let i=0;i<particles.length;i++){
      const p=particles[i];
      if(!reduceMotion && t){
        p.x+=p.vx;
        p.y+=p.vy;
        p.phase+=p.twinkle;
        if(p.y < -8){p.y=height+8;p.x=rand(0,width)}
        if(p.x < -8)p.x=width+8;
        if(p.x > width+8)p.x=-8;
      }
      const alpha=reduceMotion?.24:(.16 + (Math.sin(p.phase)+1)*.18);
      const [r,g,b]=p.color;
      ctx.beginPath();
      ctx.fillStyle=`rgba(${r},${g},${b},${alpha})`;
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();
      if(p.r>1.3){
        ctx.beginPath();
        ctx.strokeStyle=`rgba(${r},${g},${b},${alpha*.32})`;
        ctx.lineWidth=.6;
        ctx.moveTo(p.x-4,p.y);ctx.lineTo(p.x+4,p.y);
        ctx.moveTo(p.x,p.y-4);ctx.lineTo(p.x,p.y+4);
        ctx.stroke();
      }
    }
    if(!reduceMotion){
      for(let i=0;i<particles.length;i++){
        for(let j=i+1;j<particles.length;j++){
          const a=particles[i],b=particles[j];
          const dx=a.x-b.x,dy=a.y-b.y,dist=Math.hypot(dx,dy);
          if(dist<105){
            ctx.beginPath();
            ctx.strokeStyle=`rgba(119,193,205,${(1-dist/105)*.075})`;
            ctx.lineWidth=.55;
            ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
          }
        }
      }
      frame=requestAnimationFrame(draw);
    }
  }

  resize();
  if(!reduceMotion) frame=requestAnimationFrame(draw);
  window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){cancelAnimationFrame(frame)}
    else if(!reduceMotion){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
  });
  let pointerScheduled=false;
  window.addEventListener("pointermove",event=>{
    if(event.pointerType==="touch" || pointerScheduled)return;
    pointerScheduled=true;
    requestAnimationFrame(()=>{
      document.documentElement.style.setProperty("--pointer-x",event.clientX+"px");
      document.documentElement.style.setProperty("--pointer-y",event.clientY+"px");
      pointerScheduled=false;
    });
  },{passive:true});
})();

const GOALS = [
 "Unlock and talk to Maddox the Slayer",
 "Complete a Tier I Revenant Horror",
 "Reach the Tier II Revenant Horror milestone",
 "Unlock Tarantula Broodfather",
 "Save your Slayer materials instead of voiding them"
];
const root = document.getElementById("slayer-grid");
const details = document.createElement("section");
details.className = "detail-panel";
details.id = "slayer-detail";
details.setAttribute("aria-live","polite");
root.after(details);
const tools = document.createElement("div");
tools.className = "slayer-tools";
tools.innerHTML = '<input class="search-input" id="slayer-search" placeholder="Search a Slayer or boss…" aria-label="Search slayers"><span class="filter-label">6 PATHS · IRONMAN GUIDE</span>';
root.before(tools);

let SLAYERS = [];
let LOADOUTS = {};
let activeSlayer = null;
let activeTier = 0;

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[ch]));

function renderSlayers(query="") {
 const q=query.toLowerCase();
 const found=SLAYERS.filter(s=>(s.name+" "+s.slayer+" "+s.area+" "+s.unlock).toLowerCase().includes(q));
 root.innerHTML=found.length?found.map((s,index)=>`<article class="slayer-card" data-id="${s.id}" data-symbol="${escapeHtml(s.symbol)}" style="--accent:var(--${s.accent},#7ce6db)" tabindex="0" role="button" aria-label="Open detailed ${escapeHtml(s.name)} guide">
 <div class="card-top"><span class="card-type">${escapeHtml(s.slayer)}</span><span class="card-tier">${s.tiers.length} TIERS</span></div>
 <h3>${escapeHtml(s.name)}</h3><div class="boss-name">${escapeHtml(s.description)}</div>
 <div class="card-unlock">UNLOCK · ${escapeHtml(s.unlock)}</div><span class="card-action">↗</span></article>`).join(""):'<div class="empty">No Slayer matches that search.</div>';
 root.querySelectorAll(".slayer-card").forEach(card=>{
   const open=()=>showDetail(card.dataset.id,0);
   card.addEventListener("click",open);
   card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
 });
}
function renderGearItems(items) {
 if(!items || !items.length) return '<p class="detail-muted">No items listed.</p>';
 return '<ul class="gear-item-list">'+items.map(item=>'<li><strong>'+escapeHtml(item.name)+'</strong><p>'+escapeHtml(item.why)+'</p>'+(item.requirement?'<small>'+escapeHtml(item.requirement)+'</small>':'')+'</li>').join("")+'</ul>';
}
function renderLoadout(data) {
 if(!data) return '<section class="loadout-section"><p class="detail-muted">Recommended gear is being added for this Slayer.</p></section>';
 const stages=(data.stages||[]).map((stage,index)=>`
   <article class="gear-stage">
     <div class="gear-stage-head"><span>LOADOUT ${index+1}</span><b>${escapeHtml(stage.label)}</b><em>${escapeHtml(stage.tiers)}</em></div>
     <div class="gear-stage-grid">
       <div class="gear-group"><h5>ARMOR</h5>${renderGearItems(stage.armor)}</div>
       <div class="gear-group"><h5>WEAPONS</h5>${renderGearItems(stage.weapons)}</div>
       <div class="gear-group"><h5>SUPPORT & UTILITY</h5>${renderGearItems(stage.utility)}</div>
     </div>
   </article>`).join("");
 return `
 <section class="loadout-section">
   <div class="loadout-heading"><div><div class="eyebrow">WHAT SHOULD I BRING?</div><h3>Recommended armor & weapons</h3><p>${escapeHtml(data.overview)}</p></div><span class="loadout-pill">IRONMAN-AWARE</span></div>
   <div class="fight-plan"><div><div class="eyebrow">THE FIGHT IN PLAIN ENGLISH</div><h4>How to approach this boss</h4></div>${renderList(data.fightPlan)}</div>
   <div class="gear-stage-list">${stages}</div>
   <div class="ironman-note"><strong>IRONMAN NOTE</strong>${escapeHtml(data.ironmanNote||"Prioritize upgrades you can craft or earn yourself. These are recommendations, not strict requirements.")}</div>
   <div class="gear-source">Gear guidance adapted from current community-maintained Hypixel SkyBlock wiki tutorials. Requirements and balance can change. <a href="${escapeHtml(data.sourceUrl||"https://hypixelskyblock.minecraft.wiki/w/Tutorial%3ASlayer_Guide")}" target="_blank" rel="noopener noreferrer">Check the Slayer guide source ↗</a></div>
 </section>`;
}
function renderList(items, emptyText) {
 if(!items || !items.length) return '<p class="detail-muted">'+escapeHtml(emptyText || "No details supplied.")+'</p>';
 return '<ul class="detail-list">'+items.map(item=>'<li>'+escapeHtml(item)+'</li>').join("")+'</ul>';
}
function showDetail(id,tierIndex=activeTier) {
 const s=SLAYERS.find(x=>x.id===id); if(!s)return;
 activeSlayer=s; activeTier=Math.max(0,Math.min(tierIndex,s.tiers.length-1));
 const t=s.tiers[activeTier];
 const abilities=(t.abilities||[]).map(a=>`<article class="ability-card"><h4>${escapeHtml(a.name)}</h4><p>${escapeHtml(a.description)}</p></article>`).join("");
 const drops=(s.drops||[]).map(d=>`<tr><td>${escapeHtml(d.item)}</td><td>${escapeHtml(d.amount)}</td><td>${escapeHtml(d.chance)}</td></tr>`).join("");
 const demonStats=(s.demonStats||[]).map(d=>`<article class="ability-card"><h4>${escapeHtml(d.name)}</h4><p><strong>Tier stats:</strong> ${escapeHtml(d.tiers)}</p><p>${escapeHtml(d.ability)}</p></article>`).join("");
 const gearGuide=renderLoadout(LOADOUTS[id]);
 details.classList.add("open");
 details.style.borderColor = "var(--"+s.accent+")";
 details.innerHTML = `
 <div class="detail-topline"><div><div class="eyebrow" style="color:var(--${s.accent})">${escapeHtml(s.slayer)} · BOSS FIELD GUIDE</div><h2>${escapeHtml(s.name)}</h2><p class="detail-intro">${escapeHtml(s.description)}</p></div><button class="detail-close" type="button" aria-label="Close guide">×</button></div>
 <div class="detail-summary"><span><small>LOCATION</small><strong>${escapeHtml(s.area)}</strong></span><span><small>UNLOCK</small><strong>${escapeHtml(s.unlock)}</strong></span><span><small>MOB TYPE</small><strong>${escapeHtml(s.mobType)}</strong></span><span><small>DESPAWN</small><strong>${escapeHtml(s.despawn||"Not specified")}</strong></span></div>
 <div class="detail-section-head"><div><span class="eyebrow">BOSS PROGRESSION</span><h3>Tier breakdown</h3></div><span class="detail-small-note">Select a tier to inspect its stats and mechanics</span></div>
 <p class="tier-explainer">A higher tier is a stronger version of the same boss. Start with the lowest tier you can comfortably defeat, then move up when the fight feels consistent.</p>
 <div class="tier-tabs" role="tablist" aria-label="Boss tiers">${s.tiers.map((x,i)=>`<button type="button" class="tier-tab ${i===activeTier?"selected":""}" data-tier="${i}" role="tab" aria-selected="${i===activeTier}">TIER ${escapeHtml(x.tier)}</button>`).join("")}</div>
 <div class="tier-heading"><div><span class="tier-eyebrow">CURRENT ENCOUNTER</span><h3>${escapeHtml(t.bossName||s.name)} <span>· TIER ${escapeHtml(t.tier)}</span></h3></div><div class="slayer-xp-badge"><strong>${escapeHtml(t.slayerXP)}</strong><small>SLAYER XP</small></div></div>
 <div class="boss-stats">
   <div class="boss-stat hp-stat"><small>❤ BOSS HEALTH</small><strong>${escapeHtml(t.health)}</strong></div>
   <div class="boss-stat"><small>⚔ DAMAGE</small><strong>${escapeHtml(t.damage)}</strong></div>
   <div class="boss-stat"><small>✦ TRUE / SPECIAL DAMAGE</small><strong>${escapeHtml(t.trueDamage)}</strong></div>
   <div class="boss-stat"><small>SPAWN COST</small><strong>${escapeHtml(t.cost)}</strong></div>
   <div class="boss-stat"><small>COMBAT XP REQUIREMENT</small><strong>${escapeHtml(t.combatReq)}</strong></div>
   <div class="boss-stat"><small>TIER REQUIREMENT</small><strong>${escapeHtml(t.requirement)}</strong></div>
 </div>
 <div class="stat-explainer">
   <div><strong>Health</strong><span>How much damage the boss can take before it dies.</span></div>
   <div><strong>Damage</strong><span>The boss's listed normal damage. Some special attacks are shown separately.</span></div>
   <div><strong>True / special damage</strong><span>Extra damage from special mechanics. True Damage is not reduced by normal Defense.</span></div>
   <div><strong>Spawn cost</strong><span>The coins or Rift currency you pay to start this boss hunt.</span></div>
   <div><strong>Combat XP requirement</strong><span>Combat XP you must earn from mobs before the boss can spawn.</span></div>
   <div><strong>Slayer XP</strong><span>Progress toward levelling up this specific Slayer track.</span></div>
 </div>
 ${gearGuide}
 <div class="detail-columns">
   <section class="detail-block"><div class="eyebrow">ENCOUNTER MECHANICS</div><h3>Boss behavior</h3>${renderList(s.baseMechanics)}</section>
   <section class="detail-block ability-block"><div class="eyebrow">TIER-SPECIFIC ATTACKS</div><h3>Abilities & special attacks</h3><div class="ability-list">${abilities}</div></section>
 </div>
 ${demonStats?'<section class="detail-block extra-bosses"><div class="eyebrow">SPLIT PHASE</div><h3>Summoned demons</h3><div class="ability-list">'+demonStats+'</div></section>':""}
 <div class="detail-columns lower-columns">
   <section class="detail-block"><div class="eyebrow">REWARD TABLE</div><h3>Boss drops</h3><div class="drop-table-wrap"><table class="drop-table"><thead><tr><th>ITEM</th><th>AMOUNT</th><th>CHANCE</th></tr></thead><tbody>${drops}</tbody></table></div></section>
   <section class="detail-block"><div class="eyebrow">IRONMAN FIELD NOTES</div><h3>Tips & preparation</h3>${renderList(s.tips)}</section>
 </div>
 <div class="source-note"><strong>DATA NOTE</strong> ${escapeHtml(s.sourceNote||"The figures shown here are taken from the supplied source material and have not yet been independently verified in-game.")}</div>
 <div class="detail-footer"><span>THE BIG HYPIXEL SKYBLOCK GUIDE ATLAS · SLAYER FIELD GUIDE</span><button type="button" class="back-to-top">BACK TO TARGETS ↑</button></div>
 `;
 details.querySelectorAll(".tier-tab").forEach(btn=>btn.addEventListener("click",()=>showDetail(id,Number(btn.dataset.tier))));
 details.querySelector(".detail-close").addEventListener("click",()=>{details.classList.remove("open");});
 details.querySelector(".back-to-top").addEventListener("click",()=>root.scrollIntoView({behavior:"smooth",block:"start"}));
 details.scrollIntoView({behavior:"smooth",block:"nearest"});
}
document.getElementById("slayer-search").addEventListener("input",e=>renderSlayers(e.target.value));
const checkHost=document.getElementById("check-items");
const KEY="slayer-atlas-checks-v1";
let checked={};try{checked=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){checked={}}
function renderChecks(){
 checkHost.innerHTML=GOALS.map((g,i)=>`<label class="check-item ${checked[i]?"done":""}"><input type="checkbox" data-index="${i}" ${checked[i]?"checked":""}><span>${escapeHtml(g)}</span></label>`).join("");
 const n=GOALS.filter((_,i)=>checked[i]).length;
 document.getElementById("check-count").textContent=`${n} / ${GOALS.length}`;
 document.getElementById("progress-fill").style.width=(n/GOALS.length*100)+"%";
 checkHost.querySelectorAll("input").forEach(input=>input.addEventListener("change",e=>{checked[e.target.dataset.index]=e.target.checked;localStorage.setItem(KEY,JSON.stringify(checked));renderChecks()}));
}
renderChecks();
document.getElementById("player-form").addEventListener("submit",e=>{
 e.preventDefault();const name=document.getElementById("player-name").value.trim();
 const note=document.getElementById("profile-note");
 if(!/^[A-Za-z0-9_]{1,16}$/.test(name)){note.textContent="Enter a valid Minecraft username.";return;}
 note.textContent=name+" · preview only. Live Hypixel profile lookup is not connected yet.";
});
Promise.all([
 fetch("./slayer-data.json"),
 fetch("./slayer-loadouts.json")
]).then(async responses=>{
 if(responses.some(response=>!response.ok)) throw new Error("Unable to load guide databases");
 return Promise.all(responses.map(response=>response.json()));
}).then(([data,loadouts])=>{
 SLAYERS=Object.values(data);
 LOADOUTS=loadouts;
 renderSlayers();
}).catch(error=>{
 root.innerHTML='<div class="empty">The Slayer database could not be loaded. Refresh the page or check the repository files.</div>';
 console.error(error);
});
