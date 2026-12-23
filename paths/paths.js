// Paths and Trails preview. Reads the explorer's own data.js, fields.js and photos.js; draws nothing on the live page.
const $=s=>document.querySelector(s),by=Object.fromEntries(NODES.map(n=>[n.id,n]));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// unproven links never carry a path
const real=EDGES.filter(e=>e.kind!=="myth");
const walk=(a,b,p=[])=>a===b?[p]:real.filter(e=>e.from===a).flatMap(e=>walk(e.to,b,[...p,e]));
const memo={},routes=(a,b)=>memo[a+">"+b]??=walk(a,b).sort((x,y)=>x.length-y.length);
const joins=(a,b)=>a!==b&&routes(a,b).length>0;
const starts=NODES.filter(n=>real.some(e=>e.from===n.id)),ends=NODES.filter(n=>real.some(e=>e.to===n.id));
// the furthest invention this one reaches (or is reached from): most steps, then latest (or earliest)
const furthest=(id,side)=>NODES.filter(n=>side==="to"?joins(id,n.id):joins(n.id,id)).map(n=>[n,(side==="to"?routes(id,n.id):routes(n.id,id))[0].length]).sort((x,y)=>y[1]-x[1]||(side==="to"?y[0].year-x[0].year:x[0].year-y[0].year))[0][0].id;
const VERB={grew:"Grew into",part:"Became part of",made:"Made possible",idea:"Gave the idea for",need:"Created the need for"};
const TRIES=[["go","qr"],["sputnik","smart"],["geissler","web"],["pile","cd"],["bicycle","line"],["telegraph","scanner"],["mauve","prontosil"]];
// hand-picked trails: a title, a few words, and the inventions in order
const TRAILS=[
 {id:"pocket",title:"The light bulb in your pocket",text:"A stray current inside Edison’s lamp began a chain that ends in your hand.",ids:"bulb valve triode transistor ic cpu smart"},
 {id:"glow",title:"A glowing tube becomes a screen",text:"A glass tube of thin gas, emptied a little more each time, until it could draw a picture.",ids:"geissler crookes crt tv"},
 {id:"sputnik",title:"Listening to Sputnik",text:"Two physicists tracked a beeping satellite, then turned the sum round.",ids:"sputnik transit gps smart"}
].map(t=>{const ids=t.ids.split(" ");return{...t,edges:ids.slice(1).map((to,i)=>real.find(e=>e.from===ids[i]&&e.to===to))}});

const pic=(id,big)=>{const p=PHOTOS[id]?.[0];return p?`<img class="thumb" src="../images/${p.file}" alt="" ${big?"":'loading="lazy"'}>`:`<span class="mono" style="--h:${FIELDS[FIELD_OF[id]][1]}">${by[id].name.replace(/^The /,"").split(" ").slice(0,2).map(w=>w[0].toUpperCase()).join("")}</span>`};
const stops=edges=>[edges[0].from,...edges.map(e=>e.to)];
const span=(a,b)=>{const y=by[b].year-by[a].year;return y>300?"about "+(Math.round(y/50)*50).toLocaleString("en")+" years":y+(y===1?" year":" years")};
const steps=n=>n+(n===1?" step":" steps");
const credit=id=>{const p=PHOTOS[id]?.[0];return p?`${esc(p.author||"Unknown author")}, <a href="${esc(p.page)}">${esc(p.licence)}</a>`:""};

let at={from:"sprengel",to:"smart",way:0},moved="";

function paths(){
 const all=routes(at.from,at.to),way=Math.min(at.way,all.length-1),edges=all[way],ids=stops(edges),a=by[at.from],b=by[at.to];
 const slot=(n,side)=>`<button class="slot" data-pick="${side}" aria-label="${side==="from"?"Start":"End"}: ${esc(n.name)}. Change">${pic(n.id,1)}<span>${esc(n.name)}</span><svg class="i" viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg></button>`;
 $("#view").innerHTML=`<div class="page">
<p class="eyebrow">Paths</p>
<h1 class="ask">How do you get from ${slot(a,"from")} to ${slot(b,"to")}?</h1>
<p class="count"><b>${steps(edges.length)}</b> over ${span(at.from,at.to)}.${all.length>1?` There are ${all.length} ways through.`:""}</p>
${moved?`<p class="moved">${moved}</p>`:""}
${all.length>1?`<div class="ways" role="group" aria-label="Routes">${all.map((r,i)=>`<button data-way="${i}" aria-pressed="${i===way}">${i?"Route "+(i+1):"Shortest"} · ${steps(r.length)}</button>`).join("")}</div>`:""}
<ol class="chain">${ids.map((id,i)=>{const n=by[id],e=edges[i];return`<li class="stop">${pic(id)}<div><h2>${esc(n.name)}</h2><small>${esc(n.date)} · ${esc(n.who)}</small></div></li>${e?`<li class="hop"><span class="rail"></span><div><b>${VERB[e.kind]}</b><p>${esc(e.text)} <a href="${esc(e.src)}">Source</a></p></div></li>`:""}`}).join("")}</ol>
<div class="acts"><button class="dark" data-play>Play as a trail</button><button class="light" data-rand>Surprise me</button></div>
<h3>Try another</h3>
<div class="tries">${TRIES.filter(([x,y])=>x!==at.from||y!==at.to).map(([x,y])=>`<button data-try="${x}-${y}">${esc(by[x].name)}<i>to</i>${esc(by[y].name)}</button>`).join("")}</div>
<p class="note">A path only follows links that have a source. Links that are often repeated but not proven are left out, so some famous pairs have no path.</p>
<details><summary>Picture credits</summary><ul>${ids.filter(id=>PHOTOS[id]).map(id=>`<li>${esc(by[id].name)}: ${credit(id)}</li>`).join("")}</ul></details>
</div>`;
 moved="";
}

function trails(){
 $("#view").innerHTML=`<div class="page">
<p class="eyebrow">Trails</p>
<h1 class="lede">Short stories, one invention at a time</h1>
<p class="sub">Each trail follows one line through the tree. Swipe through it, or build your own from any path.</p>
<div class="shelf">${TRAILS.map(t=>{const ids=stops(t.edges);return`<button class="tcard" data-trail="${t.id}"><div class="strip">${ids.filter(id=>PHOTOS[id]).slice(0,4).map(id=>pic(id)).join("")}</div><div><h2>${esc(t.title)}</h2><small>${ids.length} inventions · ${esc(by[ids[0]].date)} to ${esc(by[ids.at(-1)].date)}</small><p>${esc(t.text)}</p></div></button>`}).join("")}</div>
<details><summary>Picture credits</summary><ul>${[...new Set(TRAILS.flatMap(t=>stops(t.edges).filter(id=>PHOTOS[id]).slice(0,4)))].map(id=>`<li>${esc(by[id].name)}: ${credit(id)}</li>`).join("")}</ul></details>
</div>`;
}

// the trail player: a cover, one card per invention, an end card
let back="paths";
function play(edges,title,text){
 const ids=stops(edges),a=by[ids[0]],b=by[ids.at(-1)],el=$("#trail");
 const cards=[`<article class="slide cover"><div><div class="mosaic">${ids.filter(id=>PHOTOS[id]).slice(0,4).map(id=>pic(id,1)).join("")}</div><h1>${esc(title)}</h1><p>${esc(text)}</p><small>${ids.length} inventions · ${esc(a.date)} to ${esc(b.date)}</small></div></article>`,
 ...ids.map((id,i)=>{const n=by[id],e=edges[i],p=PHOTOS[id]?.[0];return`<article class="slide"><div><figure>${p?`<img src="../images/${p.file}" alt="${esc(p.caption)}" ${i>1?'loading="lazy"':""}>`:pic(id)}</figure>${p?`<p class="cap">${esc(p.caption)} ${credit(id)}</p>`:""}<p class="when">${esc(n.date)} · ${esc(n.who)}</p><h2>${esc(n.name)}</h2><p class="line">${esc(n.line)}</p>${e?`<div class="next"><b>${VERB[e.kind]}</b><strong>${esc(by[e.to].name)}</strong><p>${esc(e.text)} <a href="${esc(e.src)}">Source</a></p></div>`:""}</div></article>`}),
 `<article class="slide end"><div><h1>From ${esc(a.name.replace(/^The /,"the "))} to ${esc(b.name.replace(/^The /,"the "))}</h1><p>${steps(edges.length)[0].toUpperCase()+steps(edges.length).slice(1)} over ${span(a.id,b.id)}. Every step has a source you can open.</p><div class="acts"><button class="dark" data-see="${a.id}-${b.id}">See it as a path</button><button class="light" data-close>Done</button></div></div></article>`];
 el.innerHTML=`<div class="bars" aria-hidden="true">${cards.map(()=>"<i></i>").join("")}</div><button class="x" data-close aria-label="Close trail"><svg class="i" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg></button><div class="deck" tabindex="0" aria-label="${esc(title)}">${cards.join("")}</div><div class="nav"><button class="pill back">Back</button><button class="pill fwd">Start</button></div>`;
 el.hidden=false;
 const deck=el.querySelector(".deck"),last=cards.length-1;let i=0;
 const show=()=>{el.querySelectorAll(".bars i").forEach((b,j)=>b.classList.toggle("on",j<=i));el.querySelector(".back").disabled=i===0;const f=el.querySelector(".fwd");f.disabled=i===last;f.textContent=i===0?"Start":"Next"};
 const to=j=>deck.scrollTo({left:Math.max(0,Math.min(last,j))*deck.clientWidth});
 deck.addEventListener("scroll",()=>{const j=Math.round(deck.scrollLeft/deck.clientWidth);if(j!==i){i=j;show()}},{passive:true});
 el.querySelector(".back").onclick=()=>to(i-1);el.querySelector(".fwd").onclick=()=>to(i+1);
 el.onkeydown=e=>{if(e.key==="ArrowRight")to(i+1);if(e.key==="ArrowLeft")to(i-1);if(e.key==="Escape")location.hash=back};
 show();deck.focus({preventScroll:true});
}

// picking an end
let side="from";
function fill(){
 const t=$("#pick-text").value.trim().toLowerCase(),other=side==="from"?at.to:at.from,pool=(side==="from"?starts:ends).filter(n=>(n.name+" "+n.who).toLowerCase().includes(t));
 const ok=n=>side==="from"?joins(n.id,other):joins(other,n.id),yes=pool.filter(ok),no=pool.filter(n=>!ok(n)&&n.id!==other);
 const row=n=>`<button data-id="${n.id}" ${n.id===at[side]?'aria-current="true"':""}>${pic(n.id)}<span><b>${esc(n.name)}</b><small>${esc(n.date)} · ${esc(n.who)}</small></span></button>`;
 $("#pick-list").innerHTML=(yes.length?`<h4>${side==="from"?"Lead to "+esc(by[other].name):"Reached from "+esc(by[other].name)}</h4>${yes.map(row).join("")}`:"")+(no.length?`<h4>${side==="from"?"Other starting points":"Other endings"}</h4>${no.map(row).join("")}`:"")||`<p class="nope">Nothing matches “${esc(t)}”. Try an inventor’s name.</p>`;
}
function choose(id){
 const old={...at};at[side]=id;at.way=0;
 if(!joins(at.from,at.to)){const o=side==="from"?"to":"from";at[o]=furthest(id,o);
  moved=side==="from"?`Nothing sourced leads from ${esc(by[id].name)} to ${esc(by[old.to].name)}, so this shows the furthest it reaches.`:`Nothing sourced leads from ${esc(by[old.from].name)} to ${esc(by[id].name)}, so this starts from its most distant ancestor.`}
 $("#picker").close();location.hash=`path-${at.from}-${at.to}`;
}

function read(){
 const h=location.hash.slice(1),m=h.match(/^(path|play)-(\w+)-(\w+?)(?:-(\d+))?$/),tr=h.match(/^trail-(\w+)$/),t=tr&&TRAILS.find(x=>x.id===tr[1]);
 if(m&&joins(m[2],m[3]))at={from:m[2],to:m[3],way:Math.min((+m[4]||1)-1,routes(m[2],m[3]).length-1)};
 const onTrails=h==="trails"||!!t;
 document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-current",(b.dataset.go==="trails")===onTrails?"page":"false"));
 onTrails?trails():paths();
 const here=`path-${at.from}-${at.to}${at.way?"-"+(at.way+1):""}`;
 if(t){back="trails";play(t.edges,t.title,t.text)}
 else if(m?.[1]==="play"&&joins(m[2],m[3])){back=here;play(routes(at.from,at.to)[at.way],`From ${by[at.from].name.replace(/^The /,"the ")} to ${by[at.to].name.replace(/^The /,"the ")}`,`${steps(routes(at.from,at.to)[at.way].length)[0].toUpperCase()+steps(routes(at.from,at.to)[at.way].length).slice(1)}, each with the reason it happened.`)}
 else{$("#trail").hidden=true;$("#trail").innerHTML="";$("#view").scrollTop=0}
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.go)location.hash=d.go==="paths"?`path-${at.from}-${at.to}${at.way?"-"+(at.way+1):""}`:"trails";
 else if(d.pick){side=d.pick;$("#pick-text").value="";fill();$("#picker").showModal();$("#pick-list").scrollTop=0}
 else if(d.id)choose(d.id);
 else if(d.way)location.hash=`path-${at.from}-${at.to}${+d.way?"-"+(+d.way+1):""}`;
 else if("play" in d)location.hash=`play-${at.from}-${at.to}${at.way?"-"+(at.way+1):""}`;
 else if("rand" in d){const pairs=starts.flatMap(a=>ends.filter(z=>joins(a.id,z.id)&&routes(a.id,z.id)[0].length>2&&!(a.id===at.from&&z.id===at.to)).map(z=>[a.id,z.id])),[a,z]=pairs[Math.floor(Math.random()*pairs.length)];location.hash=`path-${a}-${z}`}
 else if(d.try||d.see)location.hash="path-"+(d.try||d.see);
 else if(d.trail)location.hash="trail-"+d.trail;
 else if("close" in d){if(b.closest("#picker"))$("#picker").close();else location.hash=back}
});
$("#pick-text").addEventListener("input",fill);
$("#picker").addEventListener("click",e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
addEventListener("hashchange",read);read();
