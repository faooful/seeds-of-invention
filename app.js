{
const $=i=>document.getElementById(i),view=$("view"),card=$("card"),menu=$("menu"),tools=$("tools"),modeBar=$("mode");
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const icon=d=>`<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
const X=icon("M4 4l8 8M12 4l-8 8");
const by=Tree.by,narrow=()=>innerWidth<760;
// one pastel per branch; the first ring sets it
const HUES=["#c9ddc4","#c5d5e4","#e2c9c8","#ddd0ba","#d3cbe0","#c3dcd9"];
const DEEP=["#87ab80","#7f9dba","#b98583","#ab9468","#9384ad","#74a5a0"];
const hueOf=n=>HUES[NODES.indexOf(n)%HUES.length];
const pics=n=>PHOTOS[n.id]||[],hasPics=Object.keys(PHOTOS).length>0;
const wiki=p=>"https://en.wikipedia.org/wiki/"+p;
const initials=n=>n.name.replace(/^The game of /,"").split(/[ -]/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join("");
// a real picture where there is one, otherwise the initials
const mono=n=>`<span class="mono" style="--h:${hueOf(n)}">${initials(n)}</span>`;
const thumb=n=>pics(n)[0]?`<img class="thumb" src="images/${pics(n)[0].file}" alt="" loading="lazy" draggable="false">`:mono(n);
const print=(n,p=pics(n)[0])=>`<img class="print" src="images/${esc(p.file)}" width="${p.w}" height="${p.h}" alt="${esc(p.caption)}" loading="lazy" draggable="false">`;
const place=n=>SPOTS[WHERE[n.id]][0];

/* ---- where we are: #view-root-selected, so Back works and any spot can be linked ---- */
const VIEWS={tree:"Tree",objects:"Objects",timeline:"Timeline",places:"Places",summary:"Summary"};
const MODES={tree:{to:"Led to",from:"Came from"},objects:hasPics?{gallery:"Gallery",index:"Index"}:{},timeline:{stories:"Stories",all:"All"}};
const at={view:"tree",root:"all",sel:null}; // root "all" is every invention on one tree
const mode={tree:"to",objects:hasPics?"gallery":"index",timeline:"stories"};
let steps=99,era=0,field=null,tab="story",drawn="";
const go=o=>{const n={...at,...o};const h=`#${n.view==="tree"&&n.root!=="all"&&mode.tree==="from"?"roots":n.view}-${n.root}${n.sel?"-"+n.sel:""}`;if(h===location.hash)read();else location.hash=h};
const read=()=>{
 const[v,r,s]=location.hash.slice(1).split("-");
 at.view=v==="roots"?"tree":VIEWS[v]?v:"tree";
 if(v==="roots")mode.tree="from";else if(v==="tree")mode.tree="to";
 at.root=by[r]?r:"all";at.sel=by[s]?s:null;
 render();
};

/* ---- drag, pinch and wheel for the tree and the map ---- */
let cam=null;
const camera=(svg,g,{min,max,onZoom})=>{
 const c={x:0,y:0,k:1,moved:false},pts=new Map();
 const put=()=>{g.setAttribute("transform",`translate(${c.x} ${c.y}) scale(${c.k})`);const o=$("pct");if(o)o.textContent=Math.round(c.k*100)+"%";onZoom?.(c.k)};
 let run=0;
 c.set=(x,y,k)=>{Object.assign(c,{x,y,k});put()};
 c.fly=(x,y,k)=>{cancelAnimationFrame(run);if(matchMedia("(prefers-reduced-motion: reduce)").matches)return c.set(x,y,k);
  const a={x:c.x,y:c.y,k:c.k},t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/450),e=1-(1-p)**3;c.set(a.x+(x-a.x)*e,a.y+(y-a.y)*e,a.k+(k-a.k)*e);if(p<1)run=requestAnimationFrame(f)};run=requestAnimationFrame(f)};
 const about=(px,py,k,fly)=>{k=Math.max(min,Math.min(max,k));const r=k/c.k;(fly?c.fly:c.set)(px-(px-c.x)*r,py-(py-c.y)*r,k)};
 c.zoom=f=>about(innerWidth/2,innerHeight/2,c.k*f,true);
 svg.addEventListener("wheel",e=>{e.preventDefault();cancelAnimationFrame(run);about(e.clientX,e.clientY,c.k*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)))},{passive:false});
 svg.addEventListener("pointerdown",e=>{cancelAnimationFrame(run);if(!pts.size)c.moved=false;pts.set(e.pointerId,[e.clientX,e.clientY])});
 const move=e=>{const p=pts.get(e.pointerId);if(!p||!svg.isConnected)return;
  const o=[...pts.values()].find(q=>q!==p),dx=e.clientX-p[0],dy=e.clientY-p[1];
  if(!c.moved&&!o&&Math.hypot(dx,dy)<6)return;c.moved=true;
  if(o){const d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);c.x+=dx/2;c.y+=dy/2;about((e.clientX+o[0])/2,(e.clientY+o[1])/2,c.k*d1/(d0||1))}
  else c.set(c.x+dx,c.y+dy,c.k);
  pts.set(e.pointerId,[e.clientX,e.clientY])};
 const up=e=>pts.delete(e.pointerId);
 const stop=new AbortController();c.off=()=>{stop.abort();cancelAnimationFrame(run)};
 addEventListener("pointermove",move,{signal:stop.signal});addEventListener("pointerup",up,{signal:stop.signal});addEventListener("pointercancel",up,{signal:stop.signal});
 // a drag must not also count as a tap
 svg.addEventListener("click",e=>{if(c.moved&&e.detail){e.stopPropagation();e.preventDefault()}},true);
 return c;
};
const zoomPills=`<div class="pill zoom"><button data-z=".77" aria-label="Zoom out">${icon("M3 8h10")}</button><output id="pct">100%</output><button data-z="1.3" aria-label="Zoom in">${icon("M8 3v10M3 8h10")}</button></div><button class="pill round" id="fit" aria-label="Fit to screen">${icon("M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3")}</button>`;

/* ---- tree ---- */
const HUB=62,RING=104;
let fan=null;
// every route out of the root becomes its own branch, so shared descendants repeat
const grow=(id,dir,depth,trail)=>(dir==="to"?Tree.after(id):Tree.before(id)).map(e=>{
 const other=dir==="to"?e.to:e.from,myth=e.kind==="myth";
 return{id:other,edge:e,myth,depth,trail:[...trail,other],kids:myth||depth>=steps?[]:grow(other,dir,depth+1,[...trail,other])}});
const weigh=n=>n.w=n.kids.length?n.kids.reduce((s,k)=>s+weigh(k),0):1;
const wrap=(s,max)=>{const out=[""];for(const w of s.split(" ")){const l=out[out.length-1];if(l&&(l+" "+w).length>max)out.push(w);else out[out.length-1]=l?l+" "+w:w}return out};
const pt=(r,a)=>`${(r*Math.cos(a)).toFixed(2)} ${(r*Math.sin(a)).toFixed(2)}`;
const wedge=(k,i)=>{
  const r0=fan.r0+(k.depth-1)*fan.ring,r1=r0+fan.ring,big=k.b-k.a>Math.PI?1:0,n=by[k.id],m=(k.a+k.b)/2,rm=(r0+r1)/2;
  const arc=(k.b-k.a)*rm,flip=Math.cos(m)<-.001,deg=m*180/Math.PI+(flip?180:0);
  let lines=wrap(n.name,15);const room=Math.max(1,Math.floor((arc-3)/(fan.fs+1)));
  const yr=room>lines.length;if(lines.length>room)lines=[n.name.length>16&&room===1?n.name.slice(0,14).trimEnd()+"…":n.name];
  const size=arc<14?Math.max(5,arc*.72):fan.fs,step=size+1.5,rows=lines.length+(yr?1:0);
  const txt=lines.map((l,j)=>`<tspan x="0" y="${((j-(rows-1)/2)*step+size*.34).toFixed(1)}">${esc(l)}</tspan>`).join("")+(yr?`<tspan class="yr" x="0" y="${((rows-1)/2*step+3.5).toFixed(1)}">${esc(n.date)}</tspan>`:"");
  return`<path class="w0${k.myth?" myth":""}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(n.name)}, ${esc(n.date)}, step ${k.depth}${k.myth?", not proven":""}" d="M${pt(r0,k.a)}L${pt(r1,k.a)}A${r1} ${r1} 0 ${big} 1 ${pt(r1,k.b)}L${pt(r0,k.b)}A${r0} ${r0} 0 ${big} 0 ${pt(r0,k.a)}Z" ${k.myth?"":`fill="${k.fill||HUES[k.h]}" fill-opacity="${k.fill?1:Math.max(.42,1-(k.depth-1)*.1).toFixed(2)}"`}/><text data-t="${i}" text-anchor="middle" font-size="${size}" transform="rotate(${deg.toFixed(2)}) translate(${flip?-rm:rm} 0)">${txt}</text>`};
const HATCH=`<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#efeee6"/><path d="M0 0v6" stroke="#c3c1b4" stroke-width="2"/></pattern></defs>`;
// taps, for either kind of tree
const listen=svg=>{
 const hub=()=>go({sel:at.root==="all"?null:at.root});
 cam?.off();cam=camera(svg,$("cam"),{min:.12,max:5});
 svg.addEventListener("click",e=>{const w=e.target.closest("[data-i]");if(w)return pick(fan.list[w.dataset.i]);if(e.target.closest(".hub"))return hub();if(at.sel)go({sel:null})});
 svg.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const w=e.target.closest("[data-i]");if(w){e.preventDefault();pick(fan.list[w.dataset.i])}else if(e.target.closest(".hub")){e.preventDefault();hub()}});
};

/* ---- everything on one tree: each invention once, on the branch it owes most to ---- */
const ofKind=n=>!field||FIELD_OF[n.id]===field;
const inFilter=n=>ofKind(n)&&n.year>=ERAS[era][1]&&n.year<=ERAS[era][2];
const STRENGTH={grew:0,made:1,part:2,idea:3,need:4};
const drawAll=()=>{
 const here=NODES.filter(inFilter),ids=new Set(here.map(n=>n.id)),main={};
 for(const e of EDGES)if(e.kind!=="myth"&&ids.has(e.from)&&ids.has(e.to)&&(!main[e.to]||STRENGTH[e.kind]<STRENGTH[main[e.to].kind]))main[e.to]=e;
 const node=(id,depth,trail)=>{const t=[...trail,id];return{id,edge:main[id]||null,depth,trail:t,fill:FIELDS[FIELD_OF[id]][1],kids:Object.values(main).filter(e=>e.from===id).map(e=>node(e.to,depth+1,t))}};
 const order=Object.keys(FIELDS),kids=here.filter(n=>!main[n.id]).sort((a,b)=>order.indexOf(FIELD_OF[a.id])-order.indexOf(FIELD_OF[b.id])||a.year-b.year).map(n=>node(n.id,1,[]));
 const total=kids.reduce((s,k)=>s+weigh(k),0),span=Math.min(2*Math.PI,.4+total*.25),list=[];
 const lay=(ks,a)=>ks.forEach(k=>{k.a=a;k.b=a+span*k.w/total;list.push(k);lay(k.kids,a);a=k.b});
 lay(kids,-Math.PI/2-span/2);
 const deepest=Math.max(0,...list.map(k=>k.depth));
 // a full circle is turned so its longest branch points up, where a phone has room
 if(span>6.2&&list.length){const far=list.find(k=>k.depth===deepest),turn=-Math.PI/2-(far.a+far.b)/2;list.forEach(k=>{k.a+=turn;k.b+=turn})}
 fan={list,deepest,all:true,r0:104,ring:88,fs:12};
 const what=field?FIELDS[field][0]:"Everything";
 view.className="fixed";
 view.innerHTML=`<svg id="fan" role="group" aria-label="${esc(what)}, ${here.length} inventions on one tree">${HATCH}<g id="cam"><g class="enter">${list.map(wedge).join("")}<g id="arcs"></g><g class="hub"><circle r="96" fill="#fff"/><text text-anchor="middle" class="ini" font-size="${what.length>11?23:29}" y="2">${esc(what)}</text><text class="yr big" text-anchor="middle" y="24">${here.length} invention${here.length===1?"":"s"}</text></g></g></g></svg>`
 +(list.length?"":`<div class="empty" style="padding-top:260px"><p>Nothing in this collection matches both filters.</p><button class="dark" data-clear>Show everything</button></div>`);
 listen($("fan"));home(false);
};
// links that the one-place-each tree cannot show as neighbours, drawn as threads
const threads=()=>{const g=$("arcs");if(!g)return;const c=chosen;if(!c){g.innerHTML="";return}
 const find=id=>fan.list.find(k=>k.id===id),mid=(k,f=1)=>{const a=(k.a+k.b)/2,r=(fan.r0+(k.depth-.5)*fan.ring)*f;return[r*Math.cos(a),r*Math.sin(a)]};
 g.innerHTML=EDGES.filter(e=>e.from===c.id||e.to===c.id).map(e=>{const o=find(e.from===c.id?e.to:e.from);if(!o||c.edge===e||o.edge===e)return"";const[x,y]=mid(c),[u,v]=mid(o),[p,q]=mid(c,.72),[s,t]=mid(o,.72);return`<path class="thread${e.kind==="myth"?" un":""}" d="M${x} ${y}C${p} ${q} ${s} ${t} ${u} ${v}"/><circle class="knot" cx="${u}" cy="${v}" r="4"/>`}).join("")};
const drawTree=()=>{
 if(at.root==="all")return drawAll();
 const dir=mode.tree,root=by[at.root],kids=grow(root.id,dir,1,[]);
 const total=kids.reduce((s,k)=>s+weigh(k),0),wide=!narrow();
 const mid=wide?-Math.PI/2:dir==="to"?0:Math.PI;
 const span=Math.min(wide?2.9:2.45,.55+total*.42);
 const list=[],place1=(ks,a0,a1,h)=>{const w=ks.reduce((s,k)=>s+k.w,0);let a=a0;ks.forEach((k,i)=>{const b=a+(a1-a0)*k.w/w;k.a=a;k.b=b;k.h=h??i%HUES.length;list.push(k);place1(k.kids,a,b,k.h);a=b})};
 // on the left side angles run the other way, so the oldest stays on top
 if(!wide&&dir==="from")kids.reverse();
 place1(kids,mid-span/2,mid+span/2);
 const deepest=Math.max(0,...list.map(k=>k.depth));
 fan={list,deepest,wide,dir,r0:HUB+8,ring:RING,fs:13,R:HUB+8+deepest*RING};
 const nl=wrap(root.name,14);
 view.className="fixed";
 view.innerHTML=`<svg id="fan" role="group" aria-label="${esc(root.name)} and what ${dir==="to"?"it led to":"led to it"}">${HATCH}<g id="cam"><g class="enter">${list.map(wedge).join("")}<g class="hub" tabindex="0" role="button" aria-label="${esc(root.name)}, open its card"><circle r="${HUB}" fill="#fff"/>${pics(root)[0]?`<clipPath id="hubclip"><circle cy="-24" r="24"/></clipPath><image href="images/${esc(pics(root)[0].file)}" x="-24" y="-48" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#hubclip)"/>`:`<circle cy="-26" r="19" fill="${hueOf(root)}"/><text class="ini" text-anchor="middle" y="-20" font-size="17">${initials(root)}</text>`}${nl.map((l,j)=>`<text text-anchor="middle" font-size="14" y="${16+j*14}">${esc(l)}</text>`).join("")}<text class="yr" text-anchor="middle" y="${16+nl.length*14}">${esc(root.date)}</text></g></g></g></svg>`
 +(list.length?"":`<div class="empty" style="padding-top:${wide?0:260}px"><p>${dir==="to"?"Nothing in this collection grew from it yet.":"Nothing earlier is linked to it yet."}</p><button class="dark" id="flip">${dir==="to"?"See what led to it":"See what it led to"}</button></div>`);
 listen($("fan"));
 $("flip")?.addEventListener("click",()=>{mode.tree=dir==="to"?"from":"to";go({sel:null})});
 home(false);
};
let chosen=null;
const pick=k=>{chosen=k;go({sel:k.id})};
// opening view: labels at reading size. Fit view: the whole fan
const home=(fly,all)=>{
 const f=fan,W=innerWidth-(at.sel&&!narrow()?414:0),H=innerHeight,put=fly?cam.fly:cam.set;
 if(f.all){const pts=[[-96,-96],[96,96],...f.list.flatMap(k=>{const r=f.r0+k.depth*f.ring;return[k.a,(k.a+k.b)/2,k.b].map(a=>[r*Math.cos(a),r*Math.sin(a)])})],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),top=70,low=narrow()?130:76;
  const k=Math.min(1.15,(W-20)/(x1-x0),(H-top-low)/(y1-y0));return put(W/2-(x0+x1)/2*k,top+(H-top-low)/2-(y0+y1)/2*k,k)}
 if(f.wide){const xs=[-HUB,HUB,...f.list.flatMap(k=>{const r=HUB+8+k.depth*RING;return[k.a,k.b].map(a=>r*Math.cos(a))})],tall=Math.max(HUB,...f.list.map(k=>HUB+8+k.depth*RING));
  const lo=Math.min(...xs),hi=Math.max(...xs),k=Math.min(1.25,(W-60)/(hi-lo),(H-190)/(tall+HUB));put(W/2-(lo+hi)/2*k,H-100-HUB*k,k)}
 else{const s=f.dir==="to"?1:-1,side=f.dir==="to"?0:W,cy=H/2-22;
  if(all){const k=Math.min(1,(W-24)/(f.R+HUB),(H-190)/(2*f.R*Math.sin(Math.min(1.4,(f.list.length?Math.max(...f.list.map(q=>Math.abs(Math.sin(q.a))),...f.list.map(q=>Math.abs(Math.sin(q.b)))):1)))));put(side+s*(12+HUB*k),cy,k)}
  else put(f.list.length?side+s*(10+HUB):W/2,cy,1)}
};
const mark=()=>{
 const svg=$("fan");if(!svg)return;
 if(!at.sel||at.sel===at.root){svg.classList.remove("picked");chosen=null;threads();return}
 if(!chosen||chosen.id!==at.sel||!fan.list.includes(chosen))chosen=fan.list.find(k=>k.id===at.sel&&!k.myth)||fan.list.find(k=>k.id===at.sel)||null;
 svg.classList.toggle("picked",!!chosen);threads();if(!chosen)return;
 const key=chosen.trail.join(),kin=fan.all&&new Set([at.sel,...Tree.reach(at.sel,"before"),...Tree.reach(at.sel)]);
 fan.list.forEach((k,i)=>{const on=kin?kin.has(k.id):key===k.trail.join()||key.startsWith(k.trail.join()+",");svg.querySelector(`[data-i="${i}"]`).classList.toggle("off",!on);svg.querySelector(`[data-t="${i}"]`).classList.toggle("off",!on)});
 // bring the chosen part into the space the card leaves free
 const a=(chosen.a+chosen.b)/2,r=fan.r0+(chosen.depth-.5)*fan.ring,k=Math.max(cam.k,narrow()?.9:.8);
 const fx=narrow()?innerWidth/2:(innerWidth-414)/2,fy=narrow()?innerHeight*.23+16:innerHeight*.45;
 cam.fly(fx-r*Math.cos(a)*k,fy-r*Math.sin(a)*k,k);
};

/* ---- detail card ---- */
const linkRow=(e,other,side)=>{const n=by[other];return`<div class="lk${e.kind==="myth"?" un":""}"><button data-sel="${n.id}" aria-hidden="true" tabindex="-1">${thumb(n)}</button><button class="nm" data-sel="${n.id}">${esc(n.name)}<small>${esc(n.date)}</small></button><p class="tx"><b>${KIND_TEXT[side][e.kind]}</b>${esc(e.text)}</p></div>`};
const drawCard=()=>{
 const n=at.sel&&by[at.sel];card.hidden=!n;if(!n){card.dataset.id="";return}
 const same=card.dataset.id===n.id;if(!same)tab="story";card.dataset.id=n.id;
 const pre=Tree.before(n.id),post=Tree.after(n.id);
 let body="";
 if(tab==="story"){
  const t=at.view==="tree"&&chosen&&chosen.id===n.id?chosen:null;
  let route="";
  const fwd=at.root==="all"||mode.tree==="to";if(t&&(at.root!=="all"||t.trail.length>1)){const ids=at.root==="all"?t.trail:[at.root,...t.trail],seq=fwd?ids:[...ids].reverse();route=`<div class="route" aria-label="The route">${seq.map(i=>i===n.id?`<strong>${esc(by[i].name)}</strong>`:`<button data-sel="${i}">${esc(by[i].name)}</button>`).join(`<span aria-hidden="true">›</span>`)}</div>`}
  const e=t?.edge;
  body=route+`${pics(n).length?`<div class="strip">${pics(n).map((p,i)=>`<button data-box="${n.id}" data-i2="${i}" aria-label="See larger: ${esc(p.caption)}">${print(n,p)}</button>`).join("")}</div>`:""}<p class="tale">${esc(n.line)}</p><dl class="facts">${FACTS[n.id][2].map(([l,t])=>`<dt>${esc(l)}</dt><dd>${esc(t)}</dd>`).join("")}<dt>On the map</dt><dd>${esc(place(n))}. ${esc(FACTS[n.id][1][1])}.</dd></dl>`+(e?`<h3>${fwd?"How "+esc(by[e.from].name)+" led here":"How it led to "+esc(by[e.to].name)}</h3><p>${esc(e.text)}</p>${e.kind==="myth"?'<p class="note">Often linked, not proven.</p>':""}`:"")
  +(post.length?`<h3>What came next</h3><div class="chain">${post.map(q=>`<button data-sel="${q.to}">${thumb(by[q.to])}${esc(by[q.to].name)}</button>`).join("")}</div>`:"");
 }else if(tab==="links")body=(pre.length?`<h3>What led to it</h3>${pre.map(e=>linkRow(e,e.from,"before")).join("")}`:"")+(post.length?`<h3>What it led to</h3>${post.map(e=>linkRow(e,e.to,"after")).join("")}`:"");
 else{const F=FACTS[n.id],pages=[...new Set([wiki(F[0]),...F[2].filter(f=>f[2]).map(f=>wiki(f[2])),...(F[1][2]?[wiki(F[1][2])]:[]),...pre.map(e=>e.src),...post.map(e=>e.src)])];
  body=`<div style="margin-top:18px">${pages.map(u=>`<a class="src" href="${esc(u)}" target="_blank" rel="noopener"><span>${esc(decodeURIComponent(u.split("/").pop()).replace(/_/g," "))}</span><span>Wikipedia</span></a>`).join("")}</div><p class="note">The facts, the place and the links on this card were read on these pages on 23 December 2026.</p>${pics(n).length?`<h3>Pictures</h3>${pics(n).map(p=>`<a class="src" href="${esc(p.page)}" target="_blank" rel="noopener"><span>${esc(p.caption)}<br><small>${esc([p.author,p.licence].filter(Boolean).join(", "))}</small></span></a>`).join("")}`:""}`}
 const top=same?card.scrollTop:0;
 card.innerHTML=`<div class="bar"><button class="x" id="shut" aria-label="Close">${X}</button></div>
 <div class="who">${pics(n).length?`<button data-box="${n.id}" aria-label="See the picture larger">${thumb(n)}</button>`:mono(n)}<div><h2>${esc(n.name)}</h2><p>${esc(n.date)}<br>${esc(n.who)}</p></div></div>
 <div class="acts"><button class="dark" data-root="${n.id}">${icon("M8 14V8M8 8L3 3M8 8l5-5M8 8V2")}Start tree here</button>${pics(n).length?`<button class="light" data-box="${n.id}">${icon("M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3")}Picture</button>`:""}</div>
 <div class="seg" role="group" aria-label="Card sections">${[["story","Story"],["links",`Links ${pre.length+post.length}`],["sources","Sources"]].map(([k,l])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${l}</button>`).join("")}</div>${body}`;
 card.scrollTop=top;
};
const plant=id=>{ // start a tree here, facing whichever way has something to show
 const d=mode.tree;if(!(d==="to"?Tree.after(id):Tree.before(id)).length)mode.tree=d==="to"?"from":"to";go({view:"tree",root:id,sel:null})};

/* ---- the other views ---- */
const oldest=[...NODES].sort((a,b)=>a.year-b.year);
const shots=oldest.flatMap(n=>pics(n).map(p=>({n,p})));
const row=n=>`<li><button data-sel="${n.id}">${thumb(n)}<span><b>${esc(n.name)}</b><small>${esc(n.who)}</small></span><i>${esc(n.date)}</i></button></li>`;
const pages={
 objects:()=>mode.objects==="index"?`<div class="page"><ul class="rows">${NODES.filter(ofKind).sort((a,b)=>a.name.localeCompare(b.name)).map(row).join("")}</ul></div>`
  :`<div class="page"><div class="wall">${shots.map((s,i)=>ofKind(s.n)?`<button data-shot="${i}">${print(s.n,s.p)}<span>${esc(s.n.name)}</span></button>`:"").join("")}</div></div>`,
 timeline:()=>mode.timeline==="all"?`<div class="page"><ul class="rows">${oldest.filter(ofKind).map(row).join("")}</ul></div>`
  :`<div class="page"><ol class="time">${STORIES.filter(s=>ofKind(by[s.edge.from])||ofKind(by[s.edge.to])).sort((a,b)=>by[a.edge.to].year-by[b.edge.to].year).map(s=>{const a=by[s.edge.from],b=by[s.edge.to];return`<li><span class="y">${b.year}</span><span class="rail"></span>${pics(b)[0]||pics(a)[0]?`<button class="art-b" data-box="${pics(b)[0]?b.id:a.id}" aria-label="See the picture larger">${print(pics(b)[0]?b:a)}</button>`:`<span class="art-b"></span>`}<div class="body"><h2>${esc(s.title)}</h2><p>${esc(s.edge.text)}</p>${s.edge.kind==="myth"?'<span class="un-tag">Often linked, not proven</span>':""}<div class="tags">${[a,b].map(n=>`<button data-sel="${n.id}"><span class="av">${thumb(n)}</span>${esc(n.name)}</button>`).join("")}</div></div></li>`}).join("")}</ol></div>`,
 summary:()=>{
  const top=NODES.map(n=>[n,Tree.reach(n.id).length]).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const memo={},longest=id=>memo[id]??=Tree.after(id).filter(e=>e.kind!=="myth").map(e=>longest(e.to)).reduce((m,p)=>p.length>m.length?p:m,[]).concat(id);
  const chain=NODES.map(n=>longest(n.id)).reduce((m,p)=>p.length>m.length?p:m,[]).slice().reverse();
  const myths=EDGES.filter(e=>e.kind==="myth");
  return`<div class="page"><div class="sum"><h1>The ${esc(top[0][0].name.toLowerCase())} led to more here than anything else</h1>
  <div class="figs"><div><b>${NODES.length}</b><span>inventions</span></div><div><b>${EDGES.length}</b><span>links, each with a source</span></div><div><b>${myths.length}</b><span>links not proven</span></div></div>
  <h2>Most inventions downstream</h2><div class="bars">${top.map(([n,c],i)=>`<button data-root="${n.id}"><span>${esc(n.name)}</span><i style="width:${c/top[0][1]*100}%;background:${HUES[i%6]}"></i><u>${c}</u></button>`).join("")}</div>
  <h2>The longest chain, ${chain.length-1} steps</h2><div class="chain">${chain.map(i=>`<button data-sel="${i}">${thumb(by[i])}${esc(by[i].name)}</button>`).join("")}</div>
  <h2>Links that people repeat, but nobody has proved</h2>${myths.map(e=>linkRow(e,e.from,"before").replace("</small>",` to ${esc(by[e.to].name)}</small>`)).join("")}<p style="margin-top:36px"><button class="light" data-about>About this tree</button></p></div></div>`}
};

/* ---- places ---- */
const ERAS=[["All years",-9999,9999],["Before 1800",-9999,1799],["1800 to 1899",1800,1899],["1900 to 1949",1900,1949],["1950 onwards",1950,9999]];
const drawMap=()=>{
 view.className="fixed";
 view.innerHTML=`<svg id="map" role="group" aria-label="Map of where inventions began"><g id="cam"><path class="land" d="${MAP.land}"/><path class="bord" d="${MAP.borders}"/><g id="dots"></g></g></svg>`;
 const svg=$("map"),here=NODES.filter(inFilter);let last=0,groups=[];
 const dots=k=>{ // places closer than a fingertip share one dot
  if(Math.abs(k/last-1)<.04)return;last=k;
  const by1={};here.forEach(n=>(by1[WHERE[n.id]]??=[]).push(n));
  groups=[];Object.entries(by1).sort((a,b)=>b[1].length-a[1].length).forEach(([id,ns])=>{const[nm,x,y]=SPOTS[id],g=groups.find(g=>Math.hypot(g.x-x,g.y-y)*k<44);if(g)g.ns.push(...ns),g.more++;else groups.push({x,y,nm,ns:[...ns],more:0})});
  $("dots").innerHTML=groups.map((g,i)=>{const r=(11+Math.min(9,g.ns.length*.7))/k,on=at.sel&&g.ns.some(n=>n.id===at.sel);return`<g class="dot${on?" on":""}" data-g="${i}" tabindex="0" role="button" aria-label="${esc(g.nm)}, ${g.ns.length} inventions"><circle cx="${g.x}" cy="${g.y}" r="${22/k}" style="fill:transparent;stroke:none"/><circle cx="${g.x}" cy="${g.y}" r="${r}" stroke-width="${2/k}"/><text x="${g.x}" y="${g.y+4/k}" font-size="${12/k}">${g.ns.length}</text><text class="lab" style="stroke-width:${3/k}px" x="${g.x}" y="${g.y+r+13/k}" font-size="${12/k}">${esc(g.nm)}${g.more?" area":""}</text></g>`}).join("")};
 cam?.off();cam=camera(svg,$("cam"),{min:.3,max:30,onZoom:dots});
 cam.redo=()=>{last=0;dots(cam.k)};
 const tap=e=>{const d=e.target.closest("[data-g]");if(!d){if(at.sel)go({sel:null});return}
  const g=groups[d.dataset.g];if(g.ns.length===1)return go({sel:g.ns[0].id});
  const b=d.getBoundingClientRect();openMenu(b.left+b.width/2,b.bottom,g.ns.sort((a,b)=>a.year-b.year).map(n=>[`${n.name}, ${n.date}`,()=>go({sel:n.id})]))};
 svg.addEventListener("click",tap);svg.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tap(e)}});
 home2(false);
};
const home2=(fly,all)=>{const W=innerWidth,H=innerHeight,put=fly?cam.fly:cam.set;
 if(narrow()&&!all){const k=H/540;put(W/2-395*k,36,k)} // the Atlantic, where most of this happened
 else{const k=all||W/H<2.08?Math.min(W/1000,H/480)*1:W/1000;const q=narrow()?k:Math.max(W/1000,H/480);put((W-1000*q)/2,(H-480*q)/2,q)}};

/* ---- frame ---- */
const render=()=>{
 closeMenu();
 const key=[at.view,at.view==="tree"?at.root+(at.root==="all"?[era,field]:steps):at.view==="places"?[era,field]:at.view==="summary"?"":field,mode[at.view],narrow()].join();
 $("tabs").innerHTML=Object.entries(VIEWS).map(([k,l])=>`<button data-view="${k}"${k===at.view?' aria-current="page"':""}>${l}</button>`).join("");
 modeBar.innerHTML=Object.entries(at.view==="tree"&&at.root==="all"?{}:MODES[at.view]||{}).map(([k,l])=>`<button data-mode="${k}" aria-pressed="${mode[at.view]===k}">${l}</button>`).join("");
 const fresh=key!==drawn;
 if(fresh){drawn=key;
  document.title=at.view==="tree"?at.root==="all"?"Seeds of Invention":`${by[at.root].name} · Seeds of Invention`:`${VIEWS[at.view]} · Seeds of Invention`;
  const deep=(i,d,s=new Set())=>Math.max(0,...(d==="to"?Tree.after(i):Tree.before(i)).map(e=>1+(e.kind==="myth"?0:deep(d==="to"?e.to:e.from,d))));
  const all=at.view==="tree"&&at.root==="all",pickable=all||at.view==="places";
  $("chips").innerHTML=at.view==="tree"&&!all?`<button class="pill" data-clear>${icon("M9 3L4 8l5 5")}Everything</button>`:"";
  $("title").firstChild.textContent=field&&(at.view!=="tree"||all)&&at.view!=="summary"?FIELDS[field][0]:"Seeds of Invention";
  tools.innerHTML=at.view==="tree"&&!all?`<button class="pill" id="steps" aria-haspopup="menu">${icon("M8 2l6 3-6 3-6-3zM2 8l6 3 6-3M2 11l6 3 6-3")}${(n=>`${n} step${n===1?"":"s"}`)(Math.min(steps,deep(at.root,mode.tree)))}${icon("M4 6l4 4 4-4")}</button>${zoomPills}`:pickable?`<button class="pill" id="era" aria-haspopup="menu">${ERAS[era][0]}${icon("M4 6l4 4 4-4")}</button>${zoomPills}`:"";
  if(at.view==="tree")drawTree();else if(at.view==="places")drawMap();else{cam?.off();cam=null;view.className="";view.innerHTML=pages[at.view]();view.scrollTop=0}
 }
 if(at.view==="tree"){const had=!!chosen;mark();if(!at.sel&&had&&!fresh)home(true)}else{chosen=null;if(at.view==="places"&&!fresh)cam.redo()}
 drawCard();
 document.body.classList.toggle("has-card",!!at.sel);
};

/* ---- menus, search, drawings ---- */
let opener=null;
const closeMenu=()=>{if(menu.hidden)return;menu.hidden=true;$("title").setAttribute("aria-expanded","false")};
const openMenu=(x,y,items,up)=>{menu.innerHTML=items.map(([l,,on,dot],i)=>`<button role="menuitem${on===undefined?"":"radio"}" ${on===undefined?"":`aria-checked="${on}"`} data-m="${i}">${dot?`<i style="background:${dot}"></i>`:""}${esc(l)}</button>`).join("");menu.items=items;menu.hidden=false;menu.style.maxHeight="60vh";menu.style.overflow="auto";
 const w=menu.offsetWidth,h=menu.offsetHeight;menu.style.left=Math.max(10,Math.min(innerWidth-w-10,x-w/2))+"px";menu.style.top=Math.max(10,Math.min(innerHeight-h-10,up?y-h-8:y+8))+"px";opener=document.activeElement;menu.querySelector("button").focus({preventScroll:true})};
const under=(b,items,up)=>{const r=b.getBoundingClientRect();openMenu(r.left+r.width/2,up?r.top:r.bottom,items,up)};
const showFinder=()=>{closeMenu();$("find-text").value="";fill();$("finder").showModal()};
const fill=()=>{const t=$("find-text").value.trim().toLowerCase();const hit=oldest.filter(n=>`${n.name} ${n.who} ${place(n)}`.toLowerCase().includes(t));
 $("found").innerHTML=hit.map(n=>`<li><button data-root="${n.id}">${thumb(n)}<span>${esc(n.name)}<br><small>${esc(n.who)}</small></span><small>${esc(n.date)}</small></button></li>`).join("")||"<li><p>Nothing here by that name yet.</p></li>"};
let shown=0;
const link=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const credit=p=>[esc(p.date),esc(p.author),p.licence_url?link(p.licence_url,p.licence):esc(p.licence),link(p.page,"Wikimedia Commons")].filter(Boolean).join(" · ");
const drawBox=()=>{const{n,p}=shots[shown];$("box").innerHTML=`<div class="hd"><span>${shown+1} / ${shots.length}</span><button class="x" data-close aria-label="Close">${X}</button></div>${print(n,p).replace('loading="lazy"',"")}<div class="cap"><b>${esc(n.name)}</b><span>${esc(p.caption)}</span><span class="cr">${credit(p)}</span><div class="nav"><button data-step="-1">Previous</button><button data-open="${n.id}">Read its story</button><button data-step="1">Next</button></div></div>`};
const step=d=>{const keep=ofKind(shots[shown].n);do shown=(shown+d+shots.length)%shots.length;while(keep&&!ofKind(shots[shown].n));drawBox();$("box").querySelector(`[data-step="${d}"]`).focus()};
$("box").addEventListener("keydown",e=>{if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1)});
$("find-text").addEventListener("input",fill);
$("find-text").addEventListener("keydown",e=>{if(e.key!=="Enter")return;e.preventDefault();$("found").querySelector("button")?.click()});

document.addEventListener("click",e=>{
 const b=e.target.closest("button");
 if(!menu.hidden&&!e.target.closest("#menu")&&!e.target.closest("[data-g]"))closeMenu();
 if(e.target.tagName==="DIALOG")return e.target.close();
 if(!b)return;const d=b.dataset;
 if(d.m){const f=menu.items[d.m][1];closeMenu();f()}
 else if("about"in d)$("about").showModal();
 else if("clear"in d){field=null;era=0;if(at.root==="all"&&!at.sel)render();else go({view:"tree",root:"all",sel:null})}
 else if(d.view)go({view:d.view,sel:null});
 else if(d.mode){mode[at.view]=d.mode;if(at.view==="tree")go({sel:null});else render()}
 else if(d.root){$("finder").close();plant(d.root)}
 else if(d.sel){chosen=null;go({sel:d.sel})}
 else if(d.shot||d.box){shown=d.shot?+d.shot:shots.findIndex(s=>s.n.id===d.box)+(+d.i2||0);drawBox();$("box").showModal()}
 else if(d.step)step(+d.step);
 else if(d.open){$("box").close();go({sel:d.open})}
 else if("close"in d)b.closest("dialog").close();
 else if(d.tab){tab=d.tab;drawCard();card.querySelector(`[data-tab="${tab}"]`).focus({preventScroll:true})}
 else if(d.z)cam?.zoom(+d.z);
 else if(b.id==="fit")at.view==="tree"?home(true,true):home2(true,true);
 else if(b.id==="shut")go({sel:null});
 else if(b.id==="search")showFinder();
 else if(b.id==="steps")under(b,[["1 step",1],["2 steps",2],["3 steps",3],["All steps",99]].map(([l,n])=>[l,()=>{steps=n;render()},steps===n]),true);
 else if(b.id==="era")under(b,ERAS.map(([l],i)=>[l,()=>{era=i;at.sel?go({sel:null}):render()},era===i]),true);
 else if(b.id==="title"){b.setAttribute("aria-expanded","true");under(b,[[null,["All kinds"]],...Object.entries(FIELDS)].map(([k,[l,c]])=>[l,()=>{field=k;if(at.view==="summary"||at.view==="tree"&&at.root!=="all")go({view:"tree",root:"all",sel:null});else if(at.sel)go({sel:null});else render()},field===k,c||"conic-gradient("+Object.values(FIELDS).map((f,i)=>`${f[1]} ${i*60}deg ${i*60+60}deg`).join()+")"]))}
});
addEventListener("keydown",e=>{
 if((e.metaKey||e.ctrlKey)&&e.key==="k"){e.preventDefault();showFinder()}
 if(e.key==="Escape"&&!document.querySelector("dialog[open]")){if(!menu.hidden){closeMenu();opener?.focus?.()}else if(at.sel)go({sel:null})}
});
addEventListener("hashchange",read);
let was=innerWidth;addEventListener("resize",()=>{if(innerWidth===was)return;was=innerWidth;drawn="";render()});
read();
}
