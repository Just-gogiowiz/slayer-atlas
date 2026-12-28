/* Animated atmosphere shared by every page. */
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
  let width=0,height=0,frame=0,particles=[];
  const palette=[[124,232,220],[120,174,255],[210,165,255],[242,183,128]];
  const rand=(min,max)=>Math.random()*(max-min)+min;
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    width=window.innerWidth;height=window.innerHeight;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    canvas.style.width=width+"px";canvas.style.height=height+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=width<700?20:Math.min(58,Math.round(width/24));
    particles=Array.from({length:count},()=>({x:rand(0,width),y:rand(0,height),r:rand(.45,1.6),vx:rand(-.1,.1),vy:rand(-.18,-.04),phase:rand(0,Math.PI*2),twinkle:rand(.006,.018),color:palette[Math.floor(rand(0,palette.length))]}));
    draw(0);
  }
  function draw(time){
    ctx.clearRect(0,0,width,height);
    for(const p of particles){
      if(!reduceMotion&&time){p.x+=p.vx;p.y+=p.vy;p.phase+=p.twinkle;if(p.y< -8){p.y=height+8;p.x=rand(0,width)}if(p.x< -8)p.x=width+8;if(p.x>width+8)p.x=-8;}
      const alpha=reduceMotion?.22:(.14+(Math.sin(p.phase)+1)*.16);
      const [r,g,b]=p.color;ctx.beginPath();ctx.fillStyle=`rgba(${r},${g},${b},${alpha})`;ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
    }
    if(!reduceMotion){
      for(let i=0;i<particles.length;i++)for(let j=i+1;j<particles.length;j++){const a=particles[i],b=particles[j],dist=Math.hypot(a.x-b.x,a.y-b.y);if(dist<105){ctx.beginPath();ctx.strokeStyle=`rgba(119,193,205,${(1-dist/105)*.065})`;ctx.lineWidth=.5;ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}
      frame=requestAnimationFrame(draw);
    }
  }
  resize();if(!reduceMotion)frame=requestAnimationFrame(draw);
  window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(frame);else if(!reduceMotion){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}});
  let scheduled=false;
  window.addEventListener("pointermove",e=>{if(e.pointerType==="touch"||scheduled)return;scheduled=true;requestAnimationFrame(()=>{document.documentElement.style.setProperty("--pointer-x",e.clientX+"px");document.documentElement.style.setProperty("--pointer-y",e.clientY+"px");scheduled=false;});},{passive:true});
})();

/* Gentle, transparent snowfall across the atlas. */
(function initAtlasSnow(){
  if (typeof window === "undefined" || !document.body) return;
  const reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduceMotion)return;
  const canvas=document.createElement("canvas");
  canvas.id="atlas-snow";
  canvas.setAttribute("aria-hidden","true");
  document.body.appendChild(canvas);
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  let width=0,height=0,frame=0,flakes=[];
  const rand=(min,max)=>Math.random()*(max-min)+min;
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    width=window.innerWidth;height=window.innerHeight;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    canvas.style.width=width+"px";canvas.style.height=height+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(118,Math.max(46,Math.round(width*height/14500)));
    flakes=Array.from({length:count},()=>({
      x:rand(0,width),y:rand(-height,height),r:rand(.65,2.4),
      fall:rand(.35,1.35),drift:rand(-.22,.22),phase:rand(0,Math.PI*2),
      alpha:rand(.18,.62),blur:rand(0,.8)
    }));
  }
  function draw(){
    ctx.clearRect(0,0,width,height);
    for(const f of flakes){
      f.phase+=.009;
      f.y+=f.fall;
      f.x+=f.drift+Math.sin(f.phase)*.18;
      if(f.y>height+5){f.y=-6;f.x=rand(0,width);}
      if(f.x>width+5)f.x=-5;
      if(f.x< -5)f.x=width+5;
      ctx.save();
      ctx.globalAlpha=f.alpha;
      ctx.fillStyle="#eef8ff";
      ctx.shadowColor="rgba(210,235,255,.55)";
      ctx.shadowBlur=f.blur;
      ctx.beginPath();
      ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    frame=requestAnimationFrame(draw);
  }
  resize();frame=requestAnimationFrame(draw);
  window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden)cancelAnimationFrame(frame);
    else{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}
  });
})();

const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

function initSidebar(){
  const page=document.body.dataset.page||"overview";
  const activeKey=page==="slayer-detail"?"slayers":page;
  const active=document.querySelector(`.sidebar .nav[data-nav="${activeKey}"]`);
  if(active){active.classList.add("active");active.setAttribute("aria-current","page");}
  const sidebar=document.querySelector(".sidebar");
  if(sidebar&&active){
    requestAnimationFrame(()=>{const a=active.getBoundingClientRect(),s=sidebar.getBoundingClientRect();if(a.top<s.top||a.bottom>s.bottom)active.scrollIntoView({block:"nearest"});});
  }
  // Update the sidebar's highlighted page on navigation and keep the active item visible.
  document.querySelectorAll(".sidebar .nav").forEach(link=>{
    link.addEventListener("click",()=>{document.querySelectorAll(".sidebar .nav").forEach(x=>{x.classList.remove("active");x.removeAttribute("aria-current");});link.classList.add("active");link.setAttribute("aria-current","page");});
  });
}
initSidebar();

async function initChecklist(){
  const host=document.getElementById("slayer-progress-planner");
  if(!host)return;
  host.innerHTML='<div class="detail-loading">Loading your Slayer progression planner…</div>';
  const storageKey="big-atlas-slayer-progress-v1";
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(storageKey)||"{}")||{};}catch(e){saved={};}
  let bosses,loadouts;
  try{
    const responses=await Promise.all([fetch("./slayer-data.json"),fetch("./slayer-loadouts.json")]);
    if(responses.some(r=>!r.ok))throw new Error("Unable to load Slayer databases");
    [bosses,loadouts]=await Promise.all(responses.map(r=>r.json()));
  }catch(error){
    host.innerHTML='<div class="empty">The Slayer checklist could not load its guide data. Refresh the page and try again.</div>';
    console.error(error);return;
  }
  const ids=Object.keys(bosses);
  const savedSlayer=localStorage.getItem("atlas-progress-selected-slayer");
  let selectedSlayer=ids.includes(savedSlayer)?savedSlayer:"zombie";
  let selectedTarget=localStorage.getItem("atlas-progress-target-"+selectedSlayer)||"I";

  function isDone(id){
    return !!(saved[id]&&saved[id]);
  }
  function setDone(id,value){
    saved[id]=!!value;
    localStorage.setItem(storageKey,JSON.stringify(saved));
  }
  function getTierLoadout(id,tier){
    return loadouts[id]?.tierLoadouts?.[tier]||null;
  }
  function summaryGear(id,tier){
    const g=getTierLoadout(id,tier);
    if(!g)return {armor:"Use your current best survivable armor",weapon:"Use your strongest available weapon"};
    const armor=(g.armor||[]).slice(0,2).map(x=>x.name).join(" / ")||"No specific armor listed";
    const weapon=(g.weapons||[]).slice(0,2).map(x=>x.name).join(" / ")||"No specific weapon listed";
    return {armor,weapon};
  }
  function render(){
    const s=bosses[selectedSlayer];
    if(!s)return;
    const targetIndex=Math.max(0,s.tiers.findIndex(x=>x.tier===selectedTarget));
    selectedTarget=s.tiers[targetIndex]?.tier||s.tiers[0].tier;
    const totalTasks=1+(targetIndex+1)*4;
    const taskIds=[selectedSlayer+":unlock"];
    for(let i=0;i<=targetIndex;i++){
      const tier=s.tiers[i];
      taskIds.push(selectedSlayer+":"+tier.tier+":gear",selectedSlayer+":"+tier.tier+":ready",selectedSlayer+":"+tier.tier+":mechanics",selectedSlayer+":"+tier.tier+":kill");
    }
    const completed=taskIds.filter(isDone).length;
    const percent=Math.round(completed/totalTasks*100);
    const tierOptions=s.tiers.map(t=>'<option value="'+escapeHtml(t.tier)+'" '+(t.tier===selectedTarget?"selected":"")+'>'+escapeHtml("Tier "+t.tier)+'</option>').join("");
    const slayerOptions=ids.map(id=>'<option value="'+escapeHtml(id)+'" '+(id===selectedSlayer?"selected":"")+'>'+escapeHtml(bosses[id].name)+'</option>').join("");
    const tierCards=s.tiers.slice(0,targetIndex+1).map((t,i)=>{
      const roman=t.tier;
      const gear=summaryGear(selectedSlayer,roman);
      const guide=getTierLoadout(selectedSlayer,roman);
      const abilityNames=(t.abilities||[]).map(x=>x.name).filter(Boolean);
      const mechanics=abilityNames.length?abilityNames.join(" · "):"No new tier-specific ability listed. Review the base boss behavior.";
      const gearId=selectedSlayer+":"+roman+":gear";
      const readyId=selectedSlayer+":"+roman+":ready";
      const mechanicsId=selectedSlayer+":"+roman+":mechanics";
      const killId=selectedSlayer+":"+roman+":kill";
      const doneCount=[gearId,readyId,mechanicsId,killId].filter(isDone).length;
      return `<article class="progress-tier-card ${doneCount===3?"tier-complete":""}">
        <div class="progress-tier-head">
          <div><span class="eyebrow">BOSS CHECKPOINT ${i+1}</span><h3>${escapeHtml(s.name)} · Tier ${escapeHtml(roman)}</h3></div>
          <span class="tier-progress-count">${doneCount}/3</span>
        </div>
        <div class="progress-requirements">
          <div><small>UNLOCK / PREVIOUS TIER</small><strong>${escapeHtml(t.requirement||"Check Maddox in-game")}</strong></div>
          <div><small>COMBAT XP TO SPAWN</small><strong>${escapeHtml(t.combatReq||"Check in-game")}</strong></div>
          <div><small>QUEST COST</small><strong>${escapeHtml(t.cost||"Check in-game")}</strong></div>
          <div><small>SLAYER XP REWARD</small><strong>${escapeHtml(t.slayerXP||"Not listed")}</strong></div>
        </div>
        <div class="progress-mechanics"><small>MECHANICS TO KNOW</small><span>${escapeHtml(mechanics)}</span></div>
        <div class="progress-task-list">
          <label class="progress-task ${isDone(gearId)?"done":""}">
            <input type="checkbox" data-task="${escapeHtml(gearId)}" ${isDone(gearId)?"checked":""}>
            <span><strong>My gear is ready</strong><em>Armor: ${escapeHtml(gear.armor)}<br>Weapon: ${escapeHtml(gear.weapon)}</em></span>
          </label>
          <label class="progress-task ${isDone(readyId)?"done":""}">
            <input type="checkbox" data-task="${escapeHtml(readyId)}" ${isDone(readyId)?"checked":""}>
            <span><strong>I have the quest requirements ready</strong><em>Make sure you meet the Combat XP requirement and can pay the quest cost above.</em></span>
          </label>
          <label class="progress-task ${isDone(mechanicsId)?"done":""}">
            <input type="checkbox" data-task="${escapeHtml(mechanicsId)}" ${isDone(mechanicsId)?"checked":""}>
            <span><strong>I understand the boss mechanics</strong><em>Review ${escapeHtml(mechanics)} and know how you will respond to each phase.</em></span>
          </label>
          <label class="progress-task ${isDone(killId)?"done":""}">
            <input type="checkbox" data-task="${escapeHtml(killId)}" ${isDone(killId)?"checked":""}>
            <span><strong>I defeated the Tier ${escapeHtml(roman)} boss</strong><em>Only tick this after your own boss kill. A kill from another player does not progress your Slayer XP.</em></span>
          </label>
        </div>
        ${guide?.note?'<div class="progress-tier-tip"><strong>GEAR TIP</strong>'+escapeHtml(guide.note)+'</div>':""}
      </article>`;
    }).join("");
    host.innerHTML=`
      <div class="planner-controls">
        <label><span>SLAYER TRACK</span><select id="planner-slayer">${slayerOptions}</select></label>
        <label><span>YOUR TARGET</span><select id="planner-target">${tierOptions}</select></label>
        <button type="button" class="planner-reset" id="planner-reset">RESET THIS SLAYER</button>
      </div>
      <div class="planner-summary">
        <div><small>YOUR TARGET</small><strong>${escapeHtml(s.name)} · Tier ${escapeHtml(selectedTarget)}</strong><span>Complete the steps in order, from Tier I up to your selected target.</span></div>
        <div class="planner-completion"><strong>${completed} / ${totalTasks}</strong><small>CHECKPOINTS COMPLETE</small><div class="progress-track"><div style="width:${percent}%"></div></div><b>${percent}%</b></div>
      </div>
      <div class="planner-unlock-card">
        <label class="progress-task ${isDone(selectedSlayer+":unlock")?"done":""}">
          <input type="checkbox" data-task="${escapeHtml(selectedSlayer+":unlock")}" ${isDone(selectedSlayer+":unlock")?"checked":""}>
          <span><strong>Unlock ${escapeHtml(s.name)}</strong><em>${escapeHtml(s.unlock||"Check Maddox for the unlock requirement.")}</em></span>
        </label>
      </div>
      <div class="planner-tier-list">${tierCards}</div>
      <div class="planner-footnote">Progress is saved in this browser on this device. The checklist is a personal tracker; it does not connect to your Hypixel profile or verify boss kills automatically.</div>`;
    host.querySelector("#planner-slayer").addEventListener("change",e=>{
      selectedSlayer=e.target.value;
      localStorage.setItem("atlas-progress-selected-slayer",selectedSlayer);
      selectedTarget=localStorage.getItem("atlas-progress-target-"+selectedSlayer)||"I";
      render();
    });
    host.querySelector("#planner-target").addEventListener("change",e=>{
      selectedTarget=e.target.value;
      localStorage.setItem("atlas-progress-target-"+selectedSlayer,selectedTarget);
      render();
    });
    host.querySelectorAll("input[data-task]").forEach(input=>input.addEventListener("change",e=>{
      setDone(e.target.dataset.task,e.target.checked);
      render();
    }));
    host.querySelector("#planner-reset").addEventListener("click",()=>{
      const prefix=selectedSlayer+":";
      Object.keys(saved).forEach(key=>{if(key===prefix+"unlock"||key.startsWith(prefix))delete saved[key];});
      localStorage.setItem(storageKey,JSON.stringify(saved));
      render();
    });
  }
  render();
}
initChecklist();

function renderSlayerCards(items,query=""){
  const root=document.getElementById("slayer-grid");if(!root)return;
  const q=query.toLowerCase();
  const found=items.filter(s=>(s.name+" "+s.slayer+" "+s.area+" "+s.unlock).toLowerCase().includes(q));
  root.innerHTML=found.length?found.map(s=>`<a class="slayer-card" href="slayer.html?id=${encodeURIComponent(s.id)}" data-symbol="${escapeHtml(s.symbol)}" style="--accent:var(--${escapeHtml(s.accent)},#7ce6db)">
    <div class="card-top"><span class="card-type">${escapeHtml(s.slayer)}</span><span class="card-tier">${s.tiers.length} TIERS</span></div>
    <h3>${escapeHtml(s.name)}</h3><div class="boss-name">${escapeHtml(s.description)}</div>
    <div class="card-unlock">UNLOCK · ${escapeHtml(s.unlock)}</div><span class="card-action">↗</span>
  </a>`).join(""):'<div class="empty">No Slayer matches that search.</div>';
}
async function loadSlayerIndex(){
  const root=document.getElementById("slayer-grid");if(!root)return;
  try{
    const response=await fetch("./slayer-data.json");if(!response.ok)throw new Error("Unable to load Slayer database");
    const slayers=Object.values(await response.json());
    renderSlayerCards(slayers);
    const search=document.getElementById("slayer-search");
    if(search)search.addEventListener("input",()=>renderSlayerCards(slayers,search.value));
  }catch(error){root.innerHTML='<div class="empty">The Slayer database could not be loaded. Refresh the page and try again.</div>';console.error(error);}
}
loadSlayerIndex();

function renderList(items,emptyText){
  if(!items||!items.length)return '<p class="detail-muted">'+escapeHtml(emptyText||"No details supplied.")+'</p>';
  return '<ul class="detail-list">'+items.map(item=>'<li>'+escapeHtml(item)+'</li>').join("")+'</ul>';
}
function renderGearItems(items){
  if(!items||!items.length)return '<p class="detail-muted">No items listed.</p>';
  return '<ul class="gear-item-list">'+items.map(item=>'<li><strong>'+escapeHtml(item.name)+'</strong><p>'+escapeHtml(item.why)+'</p>'+(item.requirement?'<small>'+escapeHtml(item.requirement)+'</small>':'')+'</li>').join("")+'</ul>';
}
function renderLoadout(data,tier){
  const current=data?.tierLoadouts?.[tier];
  if(!current)return '<section class="loadout-section"><p class="detail-muted">No tier-specific recommendations have been added for this boss yet.</p></section>';
  const renderGroup=(title,items)=>`<div class="gear-group"><h5>${title}</h5>${renderGearItems(items)}</div>`;
  return `<section class="loadout-section tier-loadout-section">
    <div class="loadout-heading">
      <div><div class="eyebrow">ONLY FOR THE SELECTED BOSS TIER</div><h3>Recommended setup · Tier ${escapeHtml(tier)}</h3><p>${escapeHtml(current.overview||"Recommendations for this boss tier.")}</p></div>
      <span class="loadout-pill">TIER ${escapeHtml(tier)} LOADOUT</span>
    </div>
    <div class="loadout-level-note">Boss Tier and Slayer Level are two different things. These recommendations match the selected boss tier; any separate Slayer-level unlock is written under the item.</div>
    <div class="gear-stage-grid tier-gear-grid">
      ${renderGroup("ARMOR",current.armor)}
      ${renderGroup("WEAPONS",current.weapons)}
      ${renderGroup("SUPPORT & UTILITY",current.utility)}
    </div>
    ${current.note?'<div class="ironman-note"><strong>IMPORTANT FOR THIS TIER</strong>'+escapeHtml(current.note)+'</div>':""}
    ${data.recommendationNote?'<div class="gear-source">'+escapeHtml(data.recommendationNote)+'</div>':""}
    <div class="gear-source">These are recommendations, not mandatory minimums. Check each item's Slayer-level unlock before crafting it. <a href="${escapeHtml(data.sourceUrl||"https://hypixelskyblock.minecraft.wiki/w/Tutorial%3ASlayer_Guide")}" target="_blank" rel="noopener noreferrer">Open guide source ↗</a></div>
  </section>`;
}

/* Location copy and artwork for each Slayer field guide. */
const SLAYER_SCENES={
  zombie:{
    title:"The Hub Crypts",
    region:"Hub Island · beneath the Graveyard",
    subtitle:"Crypt Ghoul & Golden Ghoul hunting grounds",
    description:"Head below the Hub Graveyard and farm Crypt Ghouls. They are the classic, reliable route for filling a Zombie Slayer quest.",
    route:"Hub Crypts — Crypt Ghouls. Golden Ghouls give more Combat XP when you can handle them.",
    image:"https://wiki.hypixel.net/images/5/5c/SkyBlock_renders_hubcrypts2.png",
    source:"https://hypixelskyblock.minecraft.wiki/w/Zombie_Slayer",
    tint:"rgba(170,75,82,.34)"
  },
  spider:{
    title:"Arachne's Burrow",
    region:"Spider's Den · Arachne's tunnels",
    subtitle:"Spider Slayer grinding ground",
    description:"The deeper tunnels hold stronger spiders and are a familiar place to grind Tarantula Broodfather quests. Arachne herself is summoned in the nearby Arachne's Sanctuary.",
    route:"Spider's Den — Arachne's Burrow / Sanctuary. For high-tier fast spawns, Flaming Spiders in the Burning Desert are another route.",
    image:"https://wiki.hypixel.net/images/c/c1/SkyBlock_renders_spider_mound.png",
    source:"https://hypixelskyblock.minecraft.wiki/w/Spider_Slayer",
    tint:"rgba(156,91,177,.34)"
  },
  wolf:{
    title:"The Howling Cave",
    region:"The Park · behind the Dark Thicket",
    subtitle:"Wolf Slayer XP hunting grounds",
    description:"The Howling Cave and its connected Spirit and Soul caves are excellent for filling the Sven quest bar. Travel to the Ruins or the Mountain pond for the boss if you need more control over the fight.",
    route:"Howling Cave / Spirit Cave for XP. Mountain pond near the Ruins is a safer boss-fight option for players who struggle to tank Sven.",
    image:"https://wiki.hypixel.net/images/8/88/SkyBlock_renders_howlingcaves.png",
    source:"https://hypixelskyblock.minecraft.wiki/w/Wolf_Slayer",
    tint:"rgba(106,160,197,.34)"
  },
  enderman:{
    title:"Void Sepulture",
    region:"The End · advanced Enderman zone",
    subtitle:"Voidling Fanatic & Extremist hunting ground",
    description:"Void Sepulture contains powerful Endermen that give much more Combat XP than the regular End. It is the dedicated high-level area for Enderman Slayer progression.",
    route:"Void Sepulture — Voidling Fanatics and Extremists. Higher-tier quests can also bring tougher Slayer minibosses into the grind.",
    image:"https://hypixel.net/attachments/2584585/",
    source:"https://hypixelskyblock.minecraft.wiki/w/Enderman_Slayer",
    tint:"rgba(130,92,211,.36)"
  },
  blaze:{
    title:"The Crimson Isle Stronghold",
    region:"Crimson Isle · Nether fortress",
    subtitle:"Blaze Slayer's fiery hunting grounds",
    description:"The Stronghold is the standard place to hunt Blazes for Inferno Demonlord quests. Once you can safely reach tougher areas, the Smoldering Tomb has higher-XP Blaze mobs.",
    route:"Stronghold Blazes for the standard route. Smoldering Tomb Blazes give more Combat XP for higher-level players who can handle them.",
    image:"https://wiki.hypixel.net/images/f/f6/SkyBlock_renders_stronghold.png",
    source:"https://hypixelskyblock.minecraft.wiki/w/Blaze_Slayer",
    tint:"rgba(225,112,62,.36)"
  },
  vampire:{
    title:"Stillgore Château",
    region:"The Rift · Vampire Slayer territory",
    subtitle:"Thrall, Fledgling & Splatter hunting grounds",
    description:"Vampire Slayer is Rift-exclusive. Hunt the vampire mobs throughout Stillgore Château to fill the quest bar before facing the Riftstalker Bloodfiend.",
    route:"Stillgore Château — Thralls, Fledglings and Splatters. Remember that mobs here damage Rift Hearts, not normal SkyBlock health.",
    image:"https://wiki.hypixel.net/images/0/09/SkyBlock_renders_stillgore_chateau.png",
    source:"https://hypixelskyblock.minecraft.wiki/w/Vampire_Slayer",
    tint:"rgba(181,67,113,.36)"
  }
};

function renderSlayerDetail(s,loadout){
  const host=document.getElementById("slayer-detail");if(!host)return;
  let activeTier=0;
  const scene=SLAYER_SCENES[s.id]||{title:s.area,region:"Hypixel SkyBlock",subtitle:"Slayer grinding area",description:s.description,route:"See the field guide below for the recommended route.",image:"",source:""};
  document.body.dataset.slayerScene=s.id;
  document.body.style.setProperty("--scene-tint",scene.tint||"rgba(90,160,180,.25)");
  if(scene.image)document.body.style.setProperty("--slayer-scene-image",`url("${scene.image}")`);
  function paint(){
    const t=s.tiers[activeTier];
    const abilities=(t.abilities||[]).map(a=>`<article class="ability-card"><h4>${escapeHtml(a.name)}</h4><p>${escapeHtml(a.description)}</p></article>`).join("");
    const drops=(s.drops||[]).map(d=>`<tr><td>${escapeHtml(d.item)}</td><td>${escapeHtml(d.amount)}</td><td>${escapeHtml(d.chance)}</td></tr>`).join("");
    const demonStats=(s.demonStats||[]).map(d=>`<article class="ability-card"><h4>${escapeHtml(d.name)}</h4><p><strong>Tier stats:</strong> ${escapeHtml(d.tiers)}</p><p>${escapeHtml(d.ability)}</p></article>`).join("");
    host.innerHTML=`
      <section class="slayer-scene-hero" style="--scene-image:url('${escapeHtml(scene.image)}')">
        <div class="scene-shade"></div>
        <div class="scene-copy">
          <div class="eyebrow">SLAYER GRINDING LOCATION · ${escapeHtml(scene.region)}</div>
          <div class="scene-location-title">${escapeHtml(scene.title)}</div>
          <div class="scene-subtitle">${escapeHtml(scene.subtitle||"Slayer grinding ground")}</div>
          <h1>${escapeHtml(s.name)}</h1>
          <p>${escapeHtml(scene.description)}</p>
          <div class="scene-route"><strong>RECOMMENDED GRINDING ROUTE</strong><span>${escapeHtml(scene.route)}</span></div>
        </div>
        <span class="scene-stamp">HYPIXEL SKYBLOCK<br>FIELD LOCATION</span>
      </section>
      <div class="detail-topline"><div><div class="eyebrow" style="color:var(--${escapeHtml(s.accent)})">${escapeHtml(s.slayer)} · BOSS FIELD GUIDE</div><h2>${escapeHtml(s.name)}</h2><p class="detail-intro">${escapeHtml(s.description)}</p></div><a class="detail-close" href="slayers.html" aria-label="Back to Slayer guides">×</a></div>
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
      ${renderLoadout(loadout,t.tier)}
      <div class="detail-columns">
        <section class="detail-block"><div class="eyebrow">ENCOUNTER MECHANICS</div><h3>Boss behavior</h3>${renderList(s.baseMechanics)}</section>
        <section class="detail-block ability-block"><div class="eyebrow">TIER-SPECIFIC ATTACKS</div><h3>Abilities & special attacks</h3><div class="ability-list">${abilities}</div></section>
      </div>
      ${demonStats?'<section class="detail-block extra-bosses"><div class="eyebrow">SPLIT PHASE</div><h3>Summoned demons</h3><div class="ability-list">'+demonStats+'</div></section>':""}
      <div class="detail-columns lower-columns">
        <section class="detail-block"><div class="eyebrow">REWARD TABLE</div><h3>Boss drops</h3><div class="drop-table-wrap"><table class="drop-table"><thead><tr><th>ITEM</th><th>AMOUNT</th><th>CHANCE</th></tr></thead><tbody>${drops}</tbody></table></div></section>
        <section class="detail-block"><div class="eyebrow">IRONMAN FIELD NOTES</div><h3>Tips & preparation</h3>${renderList(s.tips)}</section>
      </div>
      <div class="source-note"><strong>DATA NOTE</strong> ${escapeHtml(s.sourceNote||"Values are based on the supplied source material and have not yet been independently verified in-game.")}</div>
      <div class="detail-footer"><span>THE BIG HYPIXEL SKYBLOCK GUIDE ATLAS · FIELD GUIDE</span><a class="back-to-top" href="slayers.html">← ALL SLAYERS</a></div>`;
    host.querySelectorAll(".tier-tab").forEach(btn=>btn.addEventListener("click",()=>{activeTier=Number(btn.dataset.tier);paint();}));
  }
  paint();
}
async function loadSlayerDetail(){
  const host=document.getElementById("slayer-detail");if(!host)return;
  const id=new URLSearchParams(location.search).get("id");
  if(!id){host.innerHTML='<div class="empty">No Slayer was selected. <a href="slayers.html">Return to all Slayer guides.</a></div>';return;}
  try{
    const [bossResponse,gearResponse]=await Promise.all([fetch("./slayer-data.json"),fetch("./slayer-loadouts.json")]);
    if(!bossResponse.ok||!gearResponse.ok)throw new Error("Unable to load Slayer guide files");
    const [bosses,loadouts]=await Promise.all([bossResponse.json(),gearResponse.json()]);
    const s=bosses[id];if(!s){host.innerHTML='<div class="empty">That Slayer guide could not be found. <a href="slayers.html">Return to all Slayer guides.</a></div>';return;}
    document.title=s.name+" · The Big Hypixel SkyBlock Guide Atlas";
    renderSlayerDetail(s,loadouts[id]);
  }catch(error){host.innerHTML='<div class="empty">This Slayer guide could not be loaded. Refresh the page and try again.</div>';console.error(error);}
}
loadSlayerDetail();


const GUIDE_PATHS=[
  {id:"mining",name:"Mining",icon:"⛏"},
  {id:"combat",name:"Combat",icon:"✦"},
  {id:"dungeons",name:"Dungeons",icon:"⚔"},
  {id:"farming",name:"Farming",icon:"❀"},
  {id:"fishing",name:"Fishing",icon:"♧"},
  {id:"foraging",name:"Foraging",icon:"♧"},
  {id:"hunting",name:"Hunting",icon:"⌖"}
];

async function initGuidePage(){
  if(document.body.dataset.page!=="guide")return;
  const host=document.getElementById("guide-view");
  const title=document.getElementById("guide-page-title");
  const subtitle=document.getElementById("guide-page-subtitle");
  if(!host||!title||!subtitle)return;
  const id=new URLSearchParams(location.search).get("id")||"mining";
  host.innerHTML='<div class="detail-loading">Loading your guide…</div>';
  try{
    const response=await fetch("./guide-data.json");
    if(!response.ok)throw new Error("Guide database request failed ("+response.status+").");
    const guides=await response.json();
    const guide=guides[id];
    if(!guide){
      host.innerHTML='<div class="empty guide-load-error">This guide path was not found. <a href="index.html#guides">Return to all guide paths.</a></div>';
      title.textContent="Guide not found";
      subtitle.textContent="Choose one of the available Atlas guide paths.";
      return;
    }
    const nav=GUIDE_PATHS.map(item=>'<a class="guide-switch-card '+(item.id===id?"is-current":"")+'" href="guide.html?id='+encodeURIComponent(item.id)+'"><span>'+item.icon+'</span><strong>'+escapeHtml(item.name)+'</strong><b>'+(item.id===id?"CURRENT GUIDE":"OPEN ↗")+'</b></a>').join("");
    const quick=guide.essentials.map(item=>'<article class="guide-quick-card"><small>'+escapeHtml(item.label)+'</small><strong>'+escapeHtml(item.value)+'</strong><p>'+escapeHtml(item.detail)+'</p></article>').join("");
    const stages=guide.stages.map((stage,index)=>'<article class="guide-stage-card"><div class="guide-stage-top"><span>STAGE '+(index+1)+'</span><b>'+escapeHtml(stage.tag)+'</b></div><h3>'+escapeHtml(stage.title)+'</h3><p>'+escapeHtml(stage.summary)+'</p><ol>'+stage.steps.map(step=>'<li>'+escapeHtml(step)+'</li>').join("")+'</ol></article>').join("");
    const mechanics=guide.mechanics.map(item=>'<article class="guide-info-card"><h4>'+escapeHtml(item.name)+'</h4><p>'+escapeHtml(item.detail)+'</p></article>').join("");
    const priorities=guide.priorities.map(item=>'<article class="guide-priority-card"><small>'+escapeHtml(item.area)+'</small><strong>'+escapeHtml(item.path)+'</strong><p>'+escapeHtml(item.why)+'</p></article>').join("");
    const ironman=guide.ironman.map(item=>'<li>'+escapeHtml(item)+'</li>').join("");
    const mistakes=guide.mistakes.map(item=>'<li>'+escapeHtml(item)+'</li>').join("");
    const links=guide.links.map(item=>{
      const external=/^https:\/\//i.test(item.url);
      return '<a class="guide-resource-link" href="'+escapeHtml(item.url)+'" '+(external?'target="_blank" rel="noopener noreferrer"':'')+'><span>'+escapeHtml(item.label)+'</span><b>↗</b></a>';
    }).join("");
    title.textContent=guide.name+" guide";
    subtitle.textContent=guide.subtitle;
    document.title=guide.name+" Guide · The Big Hypixel SkyBlock Guide Atlas";
    document.body.style.setProperty("--guide-accent",guide.accent||"#83d6d3");
    document.querySelectorAll("[data-guide-nav]").forEach(link=>{
      const active=link.dataset.guideNav===id;
      link.classList.toggle("active",active);
      if(active)link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    });
    host.innerHTML=`
      <section class="guide-overview-card">
        <div class="guide-overview-copy">
          <div class="eyebrow"><span></span> ${escapeHtml(guide.name.toUpperCase())} · PROGRESSION FIELD GUIDE</div>
          <div class="guide-overview-title"><span>${guide.icon}</span><h2>${escapeHtml(guide.name)}</h2></div>
          <p>${escapeHtml(guide.intro)}</p>
          <div class="guide-goal"><small>YOUR MAIN GOAL</small><span>${escapeHtml(guide.goal)}</span></div>
        </div>
        <div class="guide-overview-mark">${guide.icon}</div>
      </section>
      <section class="guide-content-section">
        <div class="guide-section-heading"><div><div class="eyebrow">KNOW THE BASICS</div><h2>What matters most</h2><p>Understand these systems before spending heavily on upgrades.</p></div></div>
        <div class="guide-quick-grid">${quick}</div>
      </section>
      <section class="guide-content-section" id="guide-progression">
        <div class="guide-section-heading"><div><div class="eyebrow">YOUR ROUTE FORWARD</div><h2>Progression roadmap</h2><p>Follow the stages in order, but move on when your profile is ready. These are milestones, not strict requirements.</p></div></div>
        <div class="guide-stage-grid">${stages}</div>
      </section>
      <section class="guide-content-section">
        <div class="guide-section-heading"><div><div class="eyebrow">UNDERSTAND THE SYSTEM</div><h2>Important mechanics</h2><p>These are the mechanics that make the biggest difference to your results.</p></div></div>
        <div class="guide-info-grid">${mechanics}</div>
      </section>
      <section class="guide-content-section">
        <div class="guide-section-heading"><div><div class="eyebrow">UPGRADE PATH</div><h2>What to upgrade first</h2><p>Use this as a priority order, not a shopping list. Check requirements before crafting or buying.</p></div></div>
        <div class="guide-priority-grid">${priorities}</div>
      </section>
      <section class="guide-dual-grid">
        <article class="guide-note-panel ironman-panel"><div class="eyebrow">IRONMAN ROUTE</div><h2>Progress without the Bazaar</h2><p>These priorities help you turn collections and drops into steady account progression.</p><ul>${ironman}</ul></article>
        <article class="guide-note-panel mistakes-panel"><div class="eyebrow">AVOID THESE TRAPS</div><h2>Common mistakes</h2><p>Save time and resources by avoiding these habits.</p><ul>${mistakes}</ul></article>
      </section>
      <section class="guide-content-section">
        <div class="guide-section-heading"><div><div class="eyebrow">KEEP LEARNING</div><h2>Reference resources</h2><p>Community wiki pages for detailed item stats, requirements and mechanics.</p></div></div>
        <div class="guide-resource-grid">${links}</div>
        ${guide.note?'<div class="guide-source-note"><strong>DATA & PATCH NOTE</strong><span>'+escapeHtml(guide.note)+'</span></div>':""}
      </section>
      <section class="guide-content-section guide-switch-section">
        <div class="guide-section-heading"><div><div class="eyebrow">THE REST OF THE ATLAS</div><h2>Explore another path</h2><p>Every section has its own progression roadmap.</p></div></div>
        <div class="guide-switch-grid">${nav}</div>
      </section>
      <div class="guide-bottom-link"><a href="index.html#guides">← BACK TO THE ATLAS OVERVIEW</a><a href="slayers.html">OPEN SLAYER GUIDES ↗</a></div>`;
  }catch(error){
    host.innerHTML='<div class="empty guide-load-error">The guide library could not be loaded. Refresh the page and try again.</div>';
    console.error("Atlas guide load failed:",error);
  }
}
initGuidePage();

function initComingSoon(){
  if(document.body.dataset.page!=="coming-soon")return;
  const category=new URLSearchParams(location.search).get("category")||"This guide";
  const title=document.getElementById("coming-title"),description=document.getElementById("coming-description");
  if(title)title.textContent=category+" guide coming soon";
  if(description)description.textContent="The "+category+" section is planned as its own part of the Hypixel SkyBlock Guide Atlas. It will include beginner explanations, progression steps, useful items and practical recommendations.";
  document.title=category+" · Coming Soon · The Big Hypixel SkyBlock Guide Atlas";
}
initComingSoon();

function formatApiNumber(value){
  const n=Number(value)||0;
  return new Intl.NumberFormat("en-US",{maximumFractionDigits:0}).format(n);
}
function profileModeLabel(profile){
  const mode=String(profile.gameMode||"normal").replace(/[_-]/g," ");
  return mode.toUpperCase();
}
function renderProfileLookup(data){
  const result=document.getElementById("profile-result");
  if(!result)return;
  const profiles=Array.isArray(data.profiles)?data.profiles:[];
  if(!profiles.length){
    result.innerHTML='<div class="profile-empty"><strong>No SkyBlock profiles found.</strong><span>This username has no returned SkyBlock profiles. They may not have played SkyBlock yet, or Hypixel may not currently return profile data.</span></div>';
    return;
  }
  let activeIndex=Math.max(0,profiles.findIndex(p=>p.selected));
  function paint(){
    const profile=profiles[activeIndex]||profiles[0];
    const slayers=Array.isArray(profile.slayers)?profile.slayers:[];
    const mode=profileModeLabel(profile);
    const cards=slayers.map(s=>{
      const tierKills=(s.tierKills||[]).map((count,index)=>count>0?'T'+(index+1)+': '+formatApiNumber(count):null).filter(Boolean);
      return `<article class="profile-slayer-card">
        <div class="profile-slayer-top"><strong>${escapeHtml(s.name)}</strong><span>${formatApiNumber(s.xp)} XP</span></div>
        <div class="profile-slayer-meta"><span>${formatApiNumber(s.totalKills)} boss kills</span><span>${tierKills.length?tierKills.join(" · "):"No tier kills returned"}</span></div>
      </article>`;
    }).join("");
    const profileOptions=profiles.map((p,index)=>`<option value="${index}" ${index===activeIndex?"selected":""}>${escapeHtml(p.profileName)} · ${escapeHtml(profileModeLabel(p))}</option>`).join("");
    result.innerHTML=`
      <section class="live-profile-card">
        <div class="live-profile-header">
          <div class="live-player-avatar">${escapeHtml((data.player.username||"?").slice(0,1).toUpperCase())}</div>
          <div class="live-player-identity"><span class="eyebrow">MINECRAFT PLAYER</span><h2>${escapeHtml(data.player.username)}</h2><code>${escapeHtml(data.player.uuid)}</code></div>
          <span class="live-profile-badge">${profile.isIronman?"IRONMAN":escapeHtml(mode)}</span>
        </div>
        <div class="live-profile-controls">
          <label for="profile-select">SKYBLOCK PROFILE</label>
          <select id="profile-select">${profileOptions}</select>
        </div>
        <div class="live-profile-summary">
          <div><small>PROFILE</small><strong>${escapeHtml(profile.profileName)}</strong></div>
          <div><small>TOTAL SLAYER XP</small><strong>${formatApiNumber(profile.totalSlayerXp)}</strong></div>
          <div><small>TOTAL BOSS KILLS</small><strong>${formatApiNumber(profile.totalBossKills)}</strong></div>
          <div><small>PROFILE MODE</small><strong>${escapeHtml(mode)}</strong></div>
        </div>
        ${profile.memberFound&&profile.slayerDataAvailable?`
          <div class="profile-slayer-section">
            <div class="section-heading"><div><div class="eyebrow">SLAYER PROGRESSION</div><h2>Boss experience</h2><p>XP and kills are read from this profile's member data.</p></div><span class="section-count">06 <i>TRACKS</i></span></div>
            <div class="profile-slayer-grid">${cards}</div>
          </div>`
          :'<div class="profile-empty"><strong>Slayer stats are not available in this profile response.</strong><span>Hypixel returned the profile, but did not include this player’s Slayer member data. Check API visibility settings and try again later.</span></div>'}
        <div class="live-profile-footer">Fetched ${escapeHtml(new Date(data.fetchedAt).toLocaleString())} · Source: Hypixel Public API v2</div>
      </section>`;
    const select=result.querySelector("#profile-select");
    if(select)select.addEventListener("change",e=>{activeIndex=Number(e.target.value)||0;paint();});
  }
  paint();
}
function initProfileLookup(){
  if(document.body.dataset.page!=="profile")return;
  const form=document.getElementById("profile-lookup-form");
  const input=document.getElementById("profile-username");
  const button=document.getElementById("profile-lookup-button");
  const status=document.getElementById("profile-status");
  const result=document.getElementById("profile-result");
  if(!form||!input||!status||!result)return;
  const endpoint=String(window.ATLAS_PROFILE_API||"").trim();
  if(!endpoint){
    status.classList.add("is-warning");
    status.textContent="The profile backend has not been connected yet. The website code is ready, but the one-time Cloudflare Worker and Hypixel API secret setup is still required.";
  }
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const username=input.value.trim();
    if(!/^[A-Za-z0-9_]{3,16}$/.test(username)){
      status.className="profile-status is-error";
      status.textContent="Enter a Java Edition username with 3–16 letters, numbers or underscores.";
      return;
    }
    if(!endpoint){
      status.className="profile-status is-warning";
      status.textContent="Backend not connected yet. Complete the Worker setup in the repository's worker/README.md, then add its /api/player URL to api-config.js.";
      return;
    }
    let apiUrl;
    try{apiUrl=new URL(endpoint);apiUrl.searchParams.set("username",username);}
    catch{
      status.className="profile-status is-error";
      status.textContent="The profile API endpoint in api-config.js is not a valid URL.";
      return;
    }
    button.disabled=true;
    button.textContent="LOOKING UP…";
    status.className="profile-status is-loading";
    status.textContent="Resolving Minecraft username and requesting SkyBlock profiles…";
    result.innerHTML="";
    try{
      const response=await fetch(apiUrl.toString(),{headers:{"Accept":"application/json"}});
      let payload;
      try{payload=await response.json();}catch{throw new Error("The profile server returned an unreadable response.");}
      if(!response.ok||!payload.success){
        const messages={
          PLAYER_NOT_FOUND:"No Minecraft Java account was found with that username.",
          API_NOT_CONFIGURED:"The backend has no Hypixel API key configured yet.",
          HYPIXEL_KEY_REJECTED:"Hypixel rejected the API key. Check the encrypted Worker secret.",
          HYPIXEL_RATE_LIMIT:"The Hypixel API rate limit has been reached. Try again after it resets.",
          HYPIXEL_LOOKUP_FAILED:"Hypixel could not return SkyBlock profile data.",
          MOJANG_LOOKUP_FAILED:"Minecraft username lookup is temporarily unavailable.",
          UPSTREAM_TIMEOUT:"The profile request timed out. Try again.",
          UPSTREAM_UNAVAILABLE:"A profile service is temporarily unavailable. Try again.",
          INVALID_USERNAME:"Enter a valid Minecraft Java username."
        };
        throw new Error(messages[payload.error]||payload.message||"The profile lookup failed.");
      }
      if(!payload.player||!Array.isArray(payload.profiles))throw new Error("The profile server response is missing player data.");
      renderProfileLookup(payload);
      status.className="profile-status is-success";
      status.textContent="Profile loaded successfully.";
    }catch(error){
      status.className="profile-status is-error";
      status.textContent=error.message||"Could not load this profile. Try again.";
    }finally{
      button.disabled=false;
      button.textContent="LOOK UP PROFILE ↗";
    }
  });
}
initProfileLookup();

