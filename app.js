const SLAYERS = [
 {id:"zombie",name:"Zombie",boss:"Revenant Horror",symbol:"✚",color:"#79d8bb",unlock:"Unlocked by default",token:"Revenant Flesh",craft:"Revenant Viscera",about:"The starting Slayer path. Progress through Revenant Horror tiers and build up your early Slayer materials."},
 {id:"spider",name:"Spider",boss:"Tarantula Broodfather",symbol:"⌘",color:"#d39bec",unlock:"Defeat a Tier II Revenant Horror",token:"Tarantula Web",craft:"Tarantula Silk",about:"The Spider path opens after your first Revenant milestone. Its core materials are used in Spider Slayer crafting."},
 {id:"wolf",name:"Wolf",boss:"Sven Packmaster",symbol:"♢",color:"#a8c9f1",unlock:"Defeat a Tier II Tarantula Broodfather",token:"Wolf Tooth",craft:"Golden Tooth",about:"The Wolf path follows Spider Slayer. Prepare for its boss mechanics and keep its crafting materials for later upgrades."},
 {id:"enderman",name:"Enderman",boss:"Voidgloom Seraph",symbol:"◈",color:"#c6a5ff",unlock:"Defeat a Tier IV Sven Packmaster",token:"Null Sphere",craft:"Null Ovoid",about:"Enderman Slayer unlocks deeper progression and requires its own combat preparation. The Voidgloom Seraph is the boss."},
 {id:"vampire",name:"Vampire",boss:"Riftstalker Bloodfiend",symbol:"☽",color:"#f08a9d",unlock:"Secure the Globulate Timecharm in the Rift",token:"Coven Seal",craft:"Bloodbadge",about:"Vampire Slayer takes place in the Stillgore Château in the Rift. It is a separate progression route from the main-island Slayer chain."},
 {id:"blaze",name:"Blaze",boss:"Inferno Demonlord",symbol:"♨",color:"#efad72",unlock:"Defeat a Tier III Voidgloom Seraph",token:"Derelict Ashe",craft:"Molten Powder",about:"Blaze Slayer is the later main-island combat path. Its core materials are Derelict Ashe and Molten Powder."}
];
const GOALS = [
 "Unlock and talk to Maddox the Slayer",
 "Complete a Tier I Revenant Horror",
 "Reach the Tier II Revenant Horror milestone",
 "Unlock Tarantula Broodfather",
 "Save your Slayer materials instead of voiding them"
];
const root = document.getElementById("slayer-grid");
const details = document.createElement("div"); details.className="detail-panel"; details.id="slayer-detail"; root.after(details);
const tools = document.createElement("div"); tools.className="slayer-tools"; tools.innerHTML='<input class="search-input" id="slayer-search" placeholder="Search a Slayer or boss…" aria-label="Search slayers"><span class="filter-label">6 PATHS · IRONMAN GUIDE</span>';
root.before(tools);
function renderSlayers(query=""){
 const q=query.toLowerCase();
 const found=SLAYERS.filter(s=>(s.name+" "+s.boss+" "+s.unlock).toLowerCase().includes(q));
 root.innerHTML=found.length?found.map(s=>`<article class="slayer-card" data-id="${s.id}" data-symbol="${s.symbol}" style="--accent:${s.color}" tabindex="0" role="button" aria-label="View ${s.name} Slayer details">
 <div class="card-top"><span class="card-type">SLAYER PATH</span><span class="card-tier">IRONMAN</span></div>
 <h3>${s.name} Slayer</h3><div class="boss-name">${s.boss}</div><div class="card-unlock">UNLOCK · ${s.unlock}</div><span class="card-action">↗</span></article>`).join(""):'<div class="empty">No Slayer matches that search.</div>';
 root.querySelectorAll(".slayer-card").forEach(card=>{const open=()=>showDetail(card.dataset.id);card.addEventListener("click",open);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}})});
}
function showDetail(id){
 const s=SLAYERS.find(x=>x.id===id); if(!s)return;
 details.classList.add("open"); details.style.borderColor=s.color+"77";
 details.innerHTML=`<div class="eyebrow" style="color:${s.color}">SLAYER FIELD NOTES</div><h3>${s.name} Slayer <span style="color:${s.color}">·</span> ${s.boss}</h3><p>${s.about}</p><div class="detail-facts"><div class="fact"><small>UNLOCK REQUIREMENT</small><strong>${s.unlock}</strong></div><div class="fact"><small>MAIN TOKEN DROP</small><strong>${s.token}</strong></div><div class="fact"><small>CRAFTING MATERIAL</small><strong>${s.craft}</strong></div></div>`;
 details.scrollIntoView({behavior:"smooth",block:"nearest"});
}
document.getElementById("slayer-search").addEventListener("input",e=>renderSlayers(e.target.value));
renderSlayers();
const checkHost=document.getElementById("check-items");
const KEY="slayer-atlas-checks-v1";
let checked={};try{checked=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){checked={}}
function renderChecks(){
 checkHost.innerHTML=GOALS.map((g,i)=>`<label class="check-item ${checked[i]?"done":""}"><input type="checkbox" data-index="${i}" ${checked[i]?"checked":""}><span>${g}</span></label>`).join("");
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
