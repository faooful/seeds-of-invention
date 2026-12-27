{
const $=i=>document.getElementById(i),view=$("view"),card=$("card"),menu=$("menu"),tools=$("tools"),modeBar=$("mode");
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const icon=d=>`<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
const X=icon("M4 4l8 8M12 4l-8 8");
const by=Tree.by,narrow=()=>innerWidth<760;
// one pastel per branch; the first ring sets it
// crayon colours: each is a base, a lighter stroke and a deeper stroke. Slices are filled with slanted strokes of the three
const CRAYON=[["#9fd0f0","#d3ecfb","#5fa5d6"],["#c3e27c","#e6f4b8","#8fbd43"],["#f3e488","#fbf4c4","#d9c145"],["#f5b39c","#fbdccf","#e07f5f"],["#cdbdea","#e8dff6","#9c84cf"],["#9adbd2","#d0f0eb","#5db5a9"],["#f7cf9a","#fcead0","#e3a455"],["#f0b7cb","#f9dde7","#d97f9f"],["#c2c6cc","#e3e5e9","#858b95"]];
const KINDS_IN=Object.keys(FIELDS),HUES=CRAYON.map(c=>c[0]),ink=id=>CRAYON[KINDS_IN.indexOf(FIELD_OF[id])%CRAYON.length];
const hueOf=n=>ink(n.id)[0];window.hueFor=id=>hueOf(by[id]);
// the card text, documents and pictures are most of the download, so they are fetched once the tree is on screen (or sooner, the moment something needs them)
const LATER={FACTS:"facts.js",DOCS:"docs.js",PHOTOS:"photos.js"},asked={};
const have=(...ks)=>ks.every(k=>window[k]);
const need=(...ks)=>Promise.all(ks.map(k=>asked[k]??=new Promise((ok,no)=>{if(window[k])return ok();const s=document.createElement("script");s.src=LATER[k];s.onload=()=>ok();s.onerror=()=>{delete asked[k];s.remove();no()};document.head.append(s)})));
const pics=n=>(window.PHOTOS||{})[n.id]||[],hasPics=true;
const wiki=p=>"https://en.wikipedia.org/wiki/"+p;
const initials=n=>n.name.replace(/^The game of /,"").split(/[ -]/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join("");
// a real picture where there is one, otherwise the initials
const mono=n=>`<span class="mono" style="--h:${hueOf(n)}">${initials(n)}</span>`;
const thumb=n=>pics(n)[0]?`<img class="thumb" src="images/${pics(n)[0].file}" alt="" loading="lazy" draggable="false">`:mono(n);
const print=(n,p=pics(n)[0])=>`<img class="print" src="images/${esc(p.file)}" width="${p.w}" height="${p.h}" alt="${esc(p.caption)}" loading="lazy" draggable="false">`;
const place=n=>SPOTS[WHERE[n.id]][0];
// the part of the world each place is in, worked out from where it sits on the map sheet
const REGIONS=["Britain and Ireland","Europe","North America","Middle East","Asia","Africa","South America","Oceania"];
const regionAt=(x,y)=>{const t=(277.3-y)/184.84;let p=t;for(let i=0;i<8;i++){const a=p*p,b=a*a;p-=(p*(1.007226+a*(.015085+b*(-.044475+.028874*a-.005916*b)))-t)/(1.007226+a*(.045255+b*(-.311325+.259866*a-.065076*b)))}
 const a=p*p,b=a*a,lat=p*180/Math.PI,lon=(x-500)/184.84/(.8707-.131979*a+b*(-.013791+b*(.003971*a-.001529*b)))*180/Math.PI;
 return lon<-30?lat>13?"North America":"South America":lon>110&&lat<-8?"Oceania":lon>-11&&lon<2.5&&lat>49.8&&lat<61?"Britain and Ireland":lon>=25&&lon<63&&lat>12&&lat<42&&!(lon<29&&lat>36)?"Middle East":lon<45&&lat>=36?"Europe":lon<52&&lat<36?"Africa":"Asia"};
const REGION_OF={};for(const id in SPOTS)REGION_OF[id]=regionAt(SPOTS[id][1],SPOTS[id][2]);
const regionOf=n=>REGION_OF[WHERE[n.id]];

/* ---- where we are: #view-root-selected, so Back works and any spot can be linked ---- */
const VIEWS={tree:"Tree",objects:"Objects",timeline:"Timeline",game:"Missing Links"};
const MODES={tree:{to:"Led to",from:"Came from"},objects:hasPics?{gallery:"Gallery",index:"Index"}:{},timeline:{stories:"Stories",all:"All"}};
const at={view:"tree",root:"all",sel:null}; // root "all" is every invention on one tree
const mode={tree:"to",objects:hasPics?"gallery":"index",timeline:"stories"};
let steps=99,era=0,region=null,field=null,tab="story",drawn="";
const go=o=>{const n={...at,...o};const h=`#${n.view==="tree"&&n.root!=="all"&&mode.tree==="from"?"roots":n.view}-${n.root}${n.sel?"-"+n.sel:""}`;if(h===location.hash)read();else location.hash=h};
const read=()=>{
 const[v,r,s]=location.hash.slice(1).split("-");
 at.view=v==="roots"?"tree":VIEWS[v]?v:"tree";
 if(v==="roots")mode.tree="from";else if(v==="tree")mode.tree="to";
 at.root=by[r]?r:"all";at.sel=by[s]||Past.by[s]?s:null;
 render();
};

/* ---- drag, pinch and wheel for the tree and the map ---- */
let cam=null;
const camera=(svg,g,{min,max,onZoom})=>{
 const c={x:0,y:0,k:1,moved:false},pts=new Map();
 // several finger events can land in one frame: the page is only redrawn once for them
 let wrote=false,dirty=false,pct="";
 const put=()=>{if(wrote){dirty=true;return}wrote=true;requestAnimationFrame(()=>{wrote=false;if(dirty){dirty=false;put()}});
  g.setAttribute("transform",`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.k.toFixed(4)})`);const o=$("pct"),s=Math.round(c.k*100)+"%";if(o&&s!==pct)o.textContent=pct=s;onZoom?.(c.k)};
 let run=0;
 c.set=(x,y,k)=>{Object.assign(c,{x,y,k});put()};
 c.fly=(x,y,k)=>{cancelAnimationFrame(run);if(matchMedia("(prefers-reduced-motion: reduce)").matches)return c.set(x,y,k);
  const a={x:c.x,y:c.y,k:c.k},t0=performance.now();const f=t=>{const p=Math.max(0,Math.min(1,(t-t0)/450)),e=1-(1-p)**3;c.set(a.x+(x-a.x)*e,a.y+(y-a.y)*e,a.k+(k-a.k)*e);if(p<1)run=requestAnimationFrame(f)};run=requestAnimationFrame(f)};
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
// inner and outer edge: by century on the big tree, by step on a single one
const radii=k=>k.r0?[k.r0,k.r0+fan.ring]:[fan.r0+(k.depth-1)*fan.ring,fan.r0+k.depth*fan.ring];
// a slice drawn by hand: its edges wander a little, and a sliver of paper is left between neighbours
const jit=()=>0;
// a circle drawn in one go with a pencil: not quite round, and it overshoots where it closes
const loop=(r,s)=>{const out=[];for(let j=0;j<=66;j++){const a=-1.9+j/62*2*Math.PI;out.push(pt(r+jit(s,j>>2)*2.2,a))}return"M"+out.join("L")};
// each slice is a petal: straight sides, and an outer end rounded like a crayon-drawn petal tip
const shaky=(r0,r1,a,b)=>{const gap=1.4,R=Math.max(r0,20),ro=r1-gap,ri=r0+gap,m=(a+b)/2;
 // a thin slice gets a thin gap, so it never shrinks to nothing
 const g0=Math.min(gap/r1,(b-a)*.15),g1=Math.min(gap/R,(b-a)*.15),a0=a+g0,b0=b-g0,a1=a+g1,b1=b-g1;
 return`M${pt(ro,a0)}A${ro.toFixed(2)} ${ro.toFixed(2)} 0 ${b0-a0>Math.PI?1:0} 1 ${pt(ro,b0)}L${pt(ri,b1)}A${ri.toFixed(2)} ${ri.toFixed(2)} 0 ${b1-a1>Math.PI?1:0} 0 ${pt(ri,a1)}Z`};
// a growth ring: a wobbly pencil circle that overshoots where it closes
const ringLine=r=>`M${pt(r,0)}A${r} ${r} 0 1 1 ${pt(r,Math.PI)}A${r} ${r} 0 1 1 ${pt(r,2*Math.PI)}Z`;
// labels cost the most to draw, so only the ones on screen and big enough to read are kept
let seen={x:0,y:0,k:0};
// a name is only made into an element the first time it comes into view: with thousands of slices, most never do
const parts=svg=>{if(svg._p)return svg._p;const el=a=>{const m={};for(const e of svg.querySelectorAll(`[data-${a}]`))m[e.dataset[a]]??=e;return i=>m[i]||null},I=el("i"),S=el("stem");return svg._p=fan.list.map((k,i)=>{const[r0,r1]=radii(k),m=(k.a+k.b)/2,r=(r0+r1)/2;return{w:I(i),t:null,s:S(i),x:r*Math.cos(m),y:r*Math.sin(m),half:(r1-r0)/2+r*(k.b-k.a)/2,fs:fan.lab[i][0],on:false}})};
let scratch=null;const label=(p,i)=>{scratch??=document.createElementNS("http://www.w3.org/2000/svg","g");scratch.innerHTML=fan.lab[i][1];const t=p.t=scratch.firstChild;for(const c of["off","later"])if(p.w.classList.contains(c))t.classList.add(c);return t};
const cull=(svg,force)=>{if(!fan||!cam)return;const c=cam,far=svg.classList.contains("far");if(!force&&svg._p&&far===seen.far&&Math.abs(c.k/seen.k-1)<.04&&Math.abs(c.x-seen.x)<90&&Math.abs(c.y-seen.y)<90)return;seen={x:c.x,y:c.y,k:c.k,far};
 const W=innerWidth,H=innerHeight,pad=140,ps=parts(svg);for(let i=0;i<ps.length;i++){const p=ps[i],X=c.x+p.x*c.k,Y=c.y+p.y*c.k,e=p.half*c.k+pad,on=!far&&p.fs*c.k>=3.2&&X>-e&&X<W+e&&Y>-e&&Y<H+e;if(on!==p.on){p.on=on;if(on)p.w.after(p.t||label(p,i));else p.t.remove()}}};
const wedge=(k,i)=>{
  const[r0,r1]=radii(k),big=k.b-k.a>Math.PI?1:0,n=by[k.id],m=(k.a+k.b)/2,rm=(r0+r1)/2;
  const arc=(k.b-k.a)*rm,flip=Math.cos(m)<-.001,deg=m*180/Math.PI+(flip?180:0);
  let lines=wrap(n.name,15);const room=Math.max(1,Math.floor((arc-3)/(fan.fs+1)));
  const yr=room>lines.length;if(lines.length>room)lines=[n.name.length>16&&room===1?n.name.slice(0,14).trimEnd()+"…":n.name];
  // a name is never longer than its tile is deep: it shrinks to fit, and the date is left off if it would spill
  const len=r1-r0-9,longest=Math.max(...lines.map(l=>l.length)),base=arc<14?Math.max(5,arc*.72):fan.fs;
  const size=Math.max(3.5,Math.min(base,len/(longest*.58))),ds=Math.min(10,size*.85),dated=yr&&n.date.length*ds*.54<=len,step=size+1.5,rows=lines.length+(dated?1:0);
  const txt=lines.map((l,j)=>`<tspan x="0" y="${((j-(rows-1)/2)*step+size*.34).toFixed(1)}">${esc(l)}</tspan>`).join("")+(dated?`<tspan class="yr" style="font-size:${ds.toFixed(1)}px" x="0" y="${((rows-1)/2*step+3.5).toFixed(1)}">${esc(n.date)}</tspan>`:"");
  (fan.lab??=[])[i]=[size,`<text style="--d:${k.band??k.depth}" data-t="${i}" text-anchor="middle" font-size="${size}" transform="rotate(${deg.toFixed(2)}) translate(${flip?-rm:rm} 0)">${txt}</text>`];
  return`<path class="w0${k.myth?" myth":""}" style="--d:${k.band??k.depth};--s:${ink(k.id)[2]}" data-i="${i}" data-id="${k.id}" tabindex="0" role="button" aria-label="${esc(n.name)}, ${esc(n.date)}, step ${k.depth}${k.myth?", not proven":""}" d="${shaky(r0,r1,k.a,k.b,i)}" ${k.myth?"":`fill="${k.fill||HUES[k.h]}" fill-opacity="${k.fill?1:Math.max(.42,1-(k.depth-1)*.1).toFixed(2)}"`}/>`};
const stroke=(id,[a,b,c])=>`<pattern id="${id}" width="80" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-33)"><rect width="80" height="60" fill="${a}"/><path d="M-4 1.3h27M30 2.1h20M54 2.0h20M76 1.1h30M-4 6.5h41M41 8.2h36M82 8.2h29M-4 12.5h26M25 13.9h27M55 13.5h34M-4 17.8h20M19 18.6h37M60 18.6h34M-4 24.1h38M40 25.4h33M79 25.6h26M-4 29.2h39M41 30.2h19M67 30.6h34M-4 35.7h35M36 36.5h42M83 34.7h37M-4 41.9h46M46 41.6h29M77 40.6h31M-4 45.2h40M39 46.7h29M71 46.0h31M-4 51.4h42M43 52.6h28M80 51.2h22M-4 57.0h32M31 56.6h18M54 57.7h34" stroke="${b}" stroke-width="3" stroke-linecap="round" opacity=".75"/><path d="M37 40.6h9M54 46.8h20M48 23.5h14M6 38.1h9M4 12.5h10M20 3.2h8M9 6.1h13M2 52.5h17M9 15.1h13M22 7.4h20M60 28.0h15M5 6.1h13M16 49.7h10M1 57.1h15M9 32.6h8M32 58.7h20" stroke="${c}" stroke-width="1.3" stroke-linecap="round" opacity=".5"/><path d="M46 15.7h8M11 46.3h9M51 19.8h7M54 59.1h12M53 49.1h11M15 31.1h8M2 1.7h7M17 41.6h13M30 56.2h13" stroke="#f8f6f0" stroke-width="1" stroke-linecap="round" opacity=".7"/></pattern>`;
const HATCH=`<defs>${stroke("hatch",["#eceae2","#f6f4ee","#bdbab0"])}${CRAYON.map((c,i)=>stroke("c"+i,c)).join("")}</defs>`;
// taps, for either kind of tree
const listen=svg=>{
 const hub=()=>go({sel:at.root==="all"?null:at.root});
 cam?.off();cam=camera(svg,$("cam"),{min:.06,max:5,onZoom:k=>{fan?.zoomed?.(k);cull(svg);Past.follow()}});
 // a finger is wider than most slices: a tap that just misses, with nothing selected, picks the nearest slice within 9 px
 let touch=false;svg.addEventListener("pointerdown",e=>{touch=e.pointerType==="touch"});
 const near=(x,y)=>{for(const r of [2,4,6,9])for(let a=0;a<8;a++){const w=document.elementFromPoint(x+r*Math.cos(a*Math.PI/4),y+r*Math.sin(a*Math.PI/4))?.closest("#fan [data-i]");if(w)return w}};
 svg.addEventListener("click",e=>{const w=e.target.closest("[data-i]")||(touch&&e.detail&&!at.sel&&!e.target.closest(".hub")?near(e.clientX,e.clientY):null);if(w)return pick(fan.list[w.dataset.i]);if(e.target.closest(".hub"))return hub();if(at.sel)go({sel:null})});
 svg.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const w=e.target.closest("[data-i]");if(w){e.preventDefault();pick(fan.list[w.dataset.i])}else if(e.target.closest(".hub")){e.preventDefault();hub()}});
};

/* ---- everything on one tree: each invention once, on the branch it owes most to ---- */
const ofKind=n=>!field||FIELD_OF[n.id]===field;
const inFilter=n=>ofKind(n)&&n.year>=ERAS[era][1]&&n.year<=ERAS[era][2]&&(!region||regionOf(n)===region);
const STRENGTH={grew:0,made:1,part:2,idea:3,need:4};
const GAP=.3; // the alley in the full circle that holds the ring names
const RINGS=[["BCE",0],["1 to 999",999],["1000 to 1599",1599],["1600s",1699],["1700s",1799],["1800s",1899],["1900s",1999],["2000s",2099]];
const drawAll=()=>{
 const here=NODES.filter(inFilter),ids=new Set(here.map(n=>n.id)),main={};
 for(const e of EDGES)if(e.kind!=="myth"&&ids.has(e.from)&&ids.has(e.to)&&(!main[e.to]||STRENGTH[e.kind]<STRENGTH[main[e.to].kind]))main[e.to]=e;
 const kidsOf={};for(const e of Object.values(main))(kidsOf[e.from]??=[]).push(e);
 const node=(id,depth,trail)=>{const t=[...trail,id];return{id,edge:main[id]||null,depth,trail:t,fill:HUES[KINDS_IN.indexOf(FIELD_OF[id])%HUES.length],kids:(kidsOf[id]||[]).map(e=>node(e.to,depth+1,t))}};
 const order=Object.keys(FIELDS),kids=here.filter(n=>!main[n.id]).sort((a,b)=>order.indexOf(FIELD_OF[a.id])-order.indexOf(FIELD_OF[b.id])||a.year-b.year).map(n=>node(n.id,1,[]));
 const total=kids.reduce((s,k)=>s+weigh(k),0),span=(2*Math.PI-GAP)*Math.min(1,total/5),list=[];
 const lay=(ks,a)=>ks.forEach(k=>{k.a=a;k.b=a+span*k.w/total;list.push(k);lay(k.kids,a);a=k.b});
 const start=-Math.PI/2+GAP/2;lay(kids,start);
 // each ring is a century or an older stretch of time. It is as deep as the longest chain inside it
 const ring=88,bands=RINGS.map(([label,to],i)=>({label,from:i?RINGS[i-1][1]+1:-1e9,to,deep:0}));
 const age=(k,up)=>{const y=by[k.id].year,b=bands.findIndex(b=>y<=b.to);k.band=b;k.sub=up&&up.band===b?up.sub+1:0;bands[b].deep=Math.max(bands[b].deep,k.sub+1);k.kids.forEach(q=>age(q,k))};
 kids.forEach(k=>age(k));
 let out=104;for(const b of bands){b.r0=out;out+=b.deep*ring}
 list.forEach(k=>k.kids.forEach(q=>q.up=k));
 list.forEach(k=>{k.r0=bands[k.band].r0+k.sub*ring});
 const shown=bands.filter(b=>b.deep),deepest=Math.max(0,...list.map(k=>k.depth));
 fan={list,deepest,all:true,r0:104,ring,fs:12,R:out};
 const am=-Math.PI/2;
 const sheet=shown.map((b,i)=>{const r0=b.r0,r1=b.r0+b.deep*ring;return`<path class="band" d="${ringLine(r1,i)}"/>`}).join("");
 const place=new Map(list.map((k,i)=>[k,i]));
 const stems=list.filter(k=>k.up&&k.r0>k.up.r0+ring+1).map(k=>{const m=(k.a+k.b)/2;return`<path class="stem" data-stem="${place.get(k)}" d="M${pt(k.up.r0+ring,m)}L${pt(k.r0,m)}"/>`}).join("");
 // far out the small names would be unreadable, so a few landmarks are named at reading size instead
 const weight=new Map(list.map(k=>[k,Tree.reach(k.id).length+Tree.before(k.id).length])),marks=[...list].sort((a,b)=>weight.get(b)-weight.get(a));let last=0;
 // only the best known of each ring are tried, which keeps zooming quick without emptying the outer rings
 const tally={},known=marks.filter(q=>(tally[q.band]=(tally[q.band]||0)+1)<=100);
 fan.zoomed=k=>{const svg=$("fan"),g=$("names");if(!g||Math.abs(k/last-1)<.03)return;last=k;const small=k*12<6.5,u=1/k;svg.classList.toggle("far",small);
  const f=11.5*u,boxes=[[-96,-96,96,96]],hit=(x,y,w,h)=>boxes.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+h>b[1]);
  $("years").innerHTML=shown.map(b=>{const r=b.r0+b.deep*ring/2,z=Math.min(12*u,Math.max(15,b.deep*ring*.62)),w=b.label.length*z*.58+z,x=r*Math.cos(am),y=r*Math.sin(am);boxes.push([x-w/2,y-z*.8,x+w/2,y+z*.8]);return`<g><rect x="${x-w/2}" y="${y-z*.78}" width="${w}" height="${z*1.56}" rx="${z*.78}"/><text x="${x}" y="${y+z*.35}" font-size="${z}" text-anchor="middle">${b.label}</text></g>`}).join("");
  g.innerHTML=small?known.map(q=>{const m=(q.a+q.b)/2,r=q.r0+ring/2,t=by[q.id].name,w=t.length*f*.54+f*.5,h=f*1.5,x=r*Math.cos(m)-w/2,y=r*Math.sin(m)-h/2;if(hit(x,y,w,h)||x<-out||x+w>out)return"";boxes.push([x,y,x+w,y+h]);return`<text x="${x+w/2}" y="${y+h*.68}" font-size="${f}" stroke-width="${3*u}" text-anchor="middle">${esc(t)}</text>`}).join(""):""};
 const what=field?FIELDS[field][0]:"Everything";
 view.className="fixed";
 view.innerHTML=`<svg id="fan" role="group" aria-label="${esc(what)}, ${here.length} inventions on one tree">${HATCH}<g id="cam"><g class="enter">${sheet}${stems}${list.map(wedge).join("")}<g id="arcs"></g><g id="names"></g><g id="years"></g><g class="hub"><circle r="96" fill="#fff"/><path class="loop" d="${loop(92,5)}"/><g class="seed" transform="translate(0 -34)"><path d="M0 12C-3 -2 -1 -14 6 -24" class="stalk"/><path d="M6 -24C16 -32 28 -28 30 -20C20 -12 10 -14 6 -24Z" fill="#c3e27c"/><path d="M-1 -6C-10 -16 -22 -14 -26 -8C-18 0 -8 0 -1 -6Z" fill="#c3e27c"/><path d="M-17 15C-17 6 -8 2 0 2S18 6 17 15C16 22 8 25 0 25S-17 22 -17 15Z" fill="#f7cf9a" class="husk"/></g><text text-anchor="middle" class="ini" font-size="${what.length>11?21:25}" y="24">${esc(what)}</text><text class="yr big" text-anchor="middle" y="44">${here.length} invention${here.length===1?"":"s"}</text></g></g></g></svg>`
 +(list.length?"":`<div class="empty" style="padding-top:260px"><p>Nothing in this collection matches both filters.</p><button class="dark" data-clear>Show everything</button></div>`);
 listen($("fan"));home(false);
};
// links that the one-place-each tree cannot show as neighbours, drawn as threads
const threads=()=>{const g=$("arcs");if(!g)return;const c=chosen;if(!c){g.innerHTML="";return}
 const find=id=>fan.list.find(k=>k.id===id),mid=(k,f=1)=>{const a=(k.a+k.b)/2,r=(radii(k)[0]+fan.ring/2)*f;return[r*Math.cos(a),r*Math.sin(a)]};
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
 view.innerHTML=`<svg id="fan" role="group" aria-label="${esc(root.name)} and what ${dir==="to"?"it led to":"led to it"}">${HATCH}<g id="cam"><g class="enter">${list.map(wedge).join("")}<g class="hub" tabindex="0" role="button" aria-label="${esc(root.name)}, open its card"><circle r="${HUB}" fill="#fff"/><path class="loop" d="${loop(HUB-2,3)}"/>${pics(root)[0]?`<clipPath id="hubclip"><circle cy="-24" r="24"/></clipPath><image href="images/${esc(pics(root)[0].file)}" x="-24" y="-48" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#hubclip)"/>`:`<circle cy="-26" r="19" fill="${hueOf(root)}"/><text class="ini" text-anchor="middle" y="-20" font-size="17">${initials(root)}</text>`}${nl.map((l,j)=>`<text text-anchor="middle" font-size="14" y="${16+j*14}">${esc(l)}</text>`).join("")}<text class="yr" text-anchor="middle" y="${16+nl.length*14}">${esc(root.date)}</text></g></g></g></svg>`
 +(list.length?"":`<div class="empty" style="padding-top:${wide?0:260}px"><p>${dir==="to"?"Nothing in this collection grew from it yet.":"Nothing earlier is linked to it yet."}</p><button class="dark" id="flip">${dir==="to"?"See what led to it":"See what it led to"}</button></div>`);
 listen($("fan"));
 $("flip")?.addEventListener("click",()=>{mode.tree=dir==="to"?"from":"to";go({sel:null})});
 home(false);
};
let chosen=null;
const pick=k=>{chosen=k;go({sel:k.id})};
// opening view: labels at reading size. Fit view: the whole fan
const home=(fly,all)=>{
 const f=fan,ev=Past.showing(),W=innerWidth-(at.sel&&!narrow()?414:0),H=innerHeight*(ev&&narrow()?.4:1),put=fly?cam.fly:cam.set;
 if(f.all){const pts=[[-96,-96],[96,96],[0,-f.R],[-f.R,0],[f.R,0],...(narrow()?[]:[[0,f.R]]),...f.list.flatMap(k=>{const r=radii(k)[1];return[k.a,(k.a+k.b)/2,k.b].map(a=>[r*Math.cos(a),r*Math.sin(a)])})],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),top=70,low=ev&&narrow()?16:f.all?narrow()?226:206:narrow()?130:76;
  const k=Math.min(1.15,(W-20)/(x1-x0),(H-top-low)/(y1-y0));return put(W/2-(x0+x1)/2*k,top+(H-top-low)/2-(y0+y1)/2*k,k)}
 if(f.wide){const xs=[-HUB,HUB,...f.list.flatMap(k=>{const r=HUB+8+k.depth*RING;return[k.a,k.b].map(a=>r*Math.cos(a))})],tall=Math.max(HUB,...f.list.map(k=>HUB+8+k.depth*RING));
  const lo=Math.min(...xs),hi=Math.max(...xs),k=Math.min(1.25,(W-60)/(hi-lo),(H-190)/(tall+HUB));put(W/2-(lo+hi)/2*k,H-100-HUB*k,k)}
 else{const s=f.dir==="to"?1:-1,side=f.dir==="to"?0:W,cy=H/2-22;
  if(all){const k=Math.min(1,(W-24)/(f.R+HUB),(H-190)/(2*f.R*Math.sin(Math.min(1.4,(f.list.length?Math.max(...f.list.map(q=>Math.abs(Math.sin(q.a))),...f.list.map(q=>Math.abs(Math.sin(q.b)))):1)))));put(side+s*(12+HUB*k),cy,k)}
  else put(f.list.length?side+s*(10+HUB):W/2,cy,1)}
};
const mark=still=>{
 const svg=$("fan");if(!svg)return;svg.classList.remove("by-event");
 if(Past.showing()){chosen=null;threads();return}
 if(!at.sel||at.sel===at.root){svg.classList.remove("picked");chosen=null;threads();return}
 if(!chosen||chosen.id!==at.sel||!fan.list.includes(chosen))chosen=fan.list.find(k=>k.id===at.sel&&!k.myth)||fan.list.find(k=>k.id===at.sel)||null;
 svg.classList.toggle("picked",!!chosen);threads();if(!chosen)return;
 const key=chosen.trail.join(),kin=fan.all&&new Set([at.sel,...Tree.reach(at.sel,"before"),...Tree.reach(at.sel)]);
 const ps=parts(svg);fan.list.forEach((k,i)=>{const on=kin?kin.has(k.id):key===k.trail.join()||key.startsWith(k.trail.join()+","),p=ps[i];p.w.classList.toggle("off",!on);p.t?.classList.toggle("off",!on);if(p.s){p.s.classList.toggle("off",!on);const kt=k.trail.join();p.s.classList.toggle("near",k.up===chosen||key===kt||key.startsWith(kt+","))}});
 if(still===true)return;
 // bring the chosen part into the space the card leaves free
 const a=(chosen.a+chosen.b)/2,r=radii(chosen)[0]+fan.ring/2,k=Math.max(cam.k,narrow()?.9:.8);
 const fx=narrow()?innerWidth/2:(innerWidth-414)/2,fy=narrow()?innerHeight*.23+16:innerHeight*.45;
 cam.fly(fx-r*Math.cos(a)*k,fy-r*Math.sin(a)*k,k);
};

/* ---- detail card ---- */
const linkRow=(e,other,side)=>{const n=by[other];return`<div class="lk${e.kind==="myth"?" un":""}"><button data-sel="${n.id}" aria-hidden="true" tabindex="-1">${thumb(n)}</button><button class="nm" data-sel="${n.id}">${esc(n.name)}<small>${esc(n.date)}</small></button><p class="tx"><b>${KIND_TEXT[side][e.kind]}</b>${esc(e.text)}</p></div>`};
const drawCard=()=>{
 if(Past.showing()){card.hidden=false;if(card.dataset.id!==at.sel){card.innerHTML=Past.card(at.sel);card.scrollTop=0;card.dataset.id=at.sel}return}
 const n=at.sel&&by[at.sel];card.hidden=!n;if(!n){card.dataset.id="";return}
 if(!have("FACTS","DOCS","PHOTOS")){card.dataset.id="";card.innerHTML=`<div class="bar"><button class="x" id="shut" aria-label="Close">${X}</button></div><div class="who">${mono(n)}<div><h2>${esc(n.name)}</h2><p>${esc(n.date)} · ${esc(place(n))}<br>${esc(n.who)}</p></div></div><p class="tale" role="status">Loading the story…</p>`;card.scrollTop=0;return void later().catch(()=>{const p=card.querySelector("[role=status]");if(p&&at.sel===n.id)p.textContent="The story could not be loaded. Check the connection and open it again."})}
 const same=card.dataset.id===n.id;if(!same)tab="story";card.dataset.id=n.id;
 const pre=Tree.before(n.id),post=Tree.after(n.id);
 let body="";
 if(tab==="story"){
  const t=at.view==="tree"&&chosen&&chosen.id===n.id?chosen:null;
  let route="";
  const fwd=at.root==="all"||mode.tree==="to";if(t&&(at.root!=="all"||t.trail.length>1)){const ids=at.root==="all"?t.trail:[at.root,...t.trail],seq=fwd?ids:[...ids].reverse();route=`<div class="route" aria-label="The route">${seq.map(i=>i===n.id?`<strong>${esc(by[i].name)}</strong>`:`<button data-sel="${i}">${esc(by[i].name)}</button>`).join(`<span aria-hidden="true">›</span>`)}</div>`}
  const e=t?.edge;
  body=route+`${pics(n).length?`<div class="strip">${pics(n).map((p,i)=>`<button data-box="${n.id}" data-i2="${i}" aria-label="See larger: ${esc(p.caption)}">${print(n,p)}</button>`).join("")}</div>`:""}<p class="tale">${esc(n.line)}</p><dl class="facts">${FACTS[n.id][2].map(([l,t])=>`<dt>${esc(l)}</dt><dd>${esc(t)}</dd>`).join("")}<dt>Where</dt><dd>${esc(place(n))}. ${esc(FACTS[n.id][1][1])}.<br><button class="light where" data-reg="${esc(regionOf(n))}">More from ${esc(regionOf(n))}</button></dd></dl>`+(e?`<h3>${fwd?"How "+esc(by[e.from].name)+" led here":"How it led to "+esc(by[e.to].name)}</h3><p>${esc(e.text)}</p>${e.kind==="myth"?'<p class="note">Often linked, not proven.</p>':""}`:"")
  +Past.part(n.id)+(post.length?`<h3>What came next</h3><div class="chain">${post.map(q=>`<button data-sel="${q.to}">${thumb(by[q.to])}${esc(by[q.to].name)}</button>`).join("")}</div>`:"");
 }else if(tab==="links")body=(pre.length?`<h3>What led to it</h3>${pre.map(e=>linkRow(e,e.from,"before")).join("")}`:"")+(post.length?`<h3>What it led to</h3>${post.map(e=>linkRow(e,e.to,"after")).join("")}`:"");
 else{const F=FACTS[n.id],pages=[...new Set([wiki(F[0]),...F[2].filter(f=>f[2]).map(f=>wiki(f[2])),...(F[1][2]?[wiki(F[1][2])]:[]),...pre.map(e=>e.src),...post.map(e=>e.src)])];
  body=`<div style="margin-top:18px">${pages.map(u=>`<a class="src" href="${esc(u)}" target="_blank" rel="noopener"><span>${esc(decodeURIComponent(u.split("/").pop()).replace(/_/g," "))}</span><span>Wikipedia</span></a>`).join("")}</div>${[["Original documents",DOCS[n.id]],["Elsewhere",(window.MORE||{})[n.id]]].map(([h,rows])=>(rows||[]).length?`<h3>${h}</h3>${rows.map(([t,sub,u,k])=>`<a class="src" href="${esc(u)}" target="_blank" rel="noopener"><span>${esc(t)}<br><small>${esc(sub)}</small></span><span>${esc(k||"Patent")}</span></a>`).join("")}`:"").join("")}<p class="note">The facts, the place and the links on this card were read on these pages in December 2026.</p>${pics(n).length?`<h3>Pictures</h3>${pics(n).map(p=>`<a class="src" href="${esc(p.page)}" target="_blank" rel="noopener"><span>${esc(p.caption)}<br><small>${esc([p.author,p.licence].filter(Boolean).join(", "))}</small></span></a>`).join("")}`:""}`}
 const top=same?card.scrollTop:0;
 card.innerHTML=`<div class="bar"><button class="x" id="shut" aria-label="Close">${X}</button></div>
 <div class="who">${pics(n).length?`<button data-box="${n.id}" aria-label="See the picture larger">${thumb(n)}</button>`:mono(n)}<div><h2>${esc(n.name)}</h2><p>${esc(n.date)} · ${esc(place(n))}<br>${esc(n.who)}</p></div></div>
 <div class="acts"><button class="dark" data-root="${n.id}">${icon("M8 14V8M8 8L3 3M8 8l5-5M8 8V2")}Start tree here</button>${pics(n).length?`<button class="light" data-box="${n.id}">${icon("M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3")}Picture</button>`:""}</div>
 <div class="seg" role="group" aria-label="Card sections">${[["story","Story"],["links",`Links ${pre.length+post.length}`],["sources","Sources"]].map(([k,l])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${l}</button>`).join("")}</div>${body}`;
 card.scrollTop=top;
};
const plant=id=>{ // start a tree here, facing whichever way has something to show
 const d=mode.tree;if(!(d==="to"?Tree.after(id):Tree.before(id)).length)mode.tree=d==="to"?"from":"to";go({view:"tree",root:id,sel:null})};

/* ---- the other views ---- */
const oldest=[...NODES].sort((a,b)=>a.year-b.year);
let shots=oldest.flatMap(n=>pics(n).map(p=>({n,p})));
const row=n=>`<li><button data-sel="${n.id}">${thumb(n)}<span><b>${esc(n.name)}</b><small>${esc(n.who)}</small></span><i>${esc(n.date)}</i></button></li>`;
const pages={
 objects:()=>!have("PHOTOS")?(later().catch(()=>{}),`<div class="page"><p class="tale" role="status" style="padding:40px 0;text-align:center">Loading the pictures…</p></div>`):mode.objects==="index"?`<div class="page"><ul class="rows">${NODES.filter(ofKind).sort((a,b)=>a.name.localeCompare(b.name)).map(row).join("")}</ul></div>`
  :`<div class="page"><div class="wall">${shots.map((s,i)=>ofKind(s.n)?`<button data-shot="${i}">${print(s.n,s.p)}<span>${esc(s.n.name)}</span></button>`:"").join("")}</div></div>`,
 timeline:()=>mode.timeline==="all"?`<div class="page"><ul class="rows">${oldest.filter(ofKind).map(row).join("")}</ul></div>`
  :`<div class="page"><ol class="time">${STORIES.filter(s=>ofKind(by[s.edge.from])||ofKind(by[s.edge.to])).sort((a,b)=>by[a.edge.to].year-by[b.edge.to].year).map(s=>{const a=by[s.edge.from],b=by[s.edge.to];return`<li><span class="y">${b.year<0?(-b.year).toLocaleString("en-US")+" BCE":b.year<1000?b.year+" CE":b.year}</span><span class="rail" style="--c:${ink(b.id)[2]}"></span>${pics(b)[0]||pics(a)[0]?`<button class="art-b" data-box="${pics(b)[0]?b.id:a.id}" aria-label="See the picture larger">${print(pics(b)[0]?b:a)}</button>`:`<span class="art-b"></span>`}<div class="body"><h2>${esc(s.title)}</h2><p>${esc(s.edge.text)}</p>${s.edge.kind==="myth"?'<span class="un-tag">Often linked, not proven</span>':""}<div class="tags">${[a,b].map(n=>`<button data-sel="${n.id}"><span class="av">${thumb(n)}</span>${esc(n.name)}</button>`).join("")}</div></div></li>`}).join("")}</ol></div>`,
 game:()=>Game.html
};

/* ---- places ---- */
const ERAS=[["All years",-9e9,9999],["Before 1800",-9e9,1799],["1800 to 1899",1800,1899],["1900 to 1949",1900,1949],["1950 onwards",1950,9999]];
const drawMap=()=>{
 view.className="fixed";
 view.innerHTML=`<svg id="map" role="group" aria-label="Map of where inventions began">${HATCH}<g id="cam"><rect x="-3000" y="-3000" width="7000" height="6480" fill="#cfe6f5" transform="scale(.35)"/><path class="land" d="${MAP.land}"/><path class="bord" d="${MAP.borders}"/><g id="dots"></g></g></svg>`;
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
let wasEvent=false,evBack=null,evTo=null;
const render=()=>{
 closeMenu();
 const key=[at.view,at.view==="tree"?at.root+(at.root==="all"?[era,region,field]:steps):at.view==="places"?[era,field]:at.view==="game"?"":field,mode[at.view],narrow()].join();
 $("tabs").innerHTML=Object.entries(VIEWS).map(([k,l])=>`<button data-view="${k}"${k===at.view?' aria-current="page"':""}>${l}</button>`).join("");
 modeBar.innerHTML=Object.entries(at.view==="tree"&&at.root==="all"?{}:MODES[at.view]||{}).map(([k,l])=>`<button data-mode="${k}" aria-pressed="${mode[at.view]===k}">${l}</button>`).join("");
 const fresh=key!==drawn;
 if(fresh){drawn=key;Game.hide();
  document.title=at.view==="tree"?at.root==="all"?"Seeds of Invention":`${by[at.root].name} · Seeds of Invention`:`${VIEWS[at.view]} · Seeds of Invention`;
  const deep=(i,d,s=new Set())=>Math.max(0,...(d==="to"?Tree.after(i):Tree.before(i)).map(e=>1+(e.kind==="myth"?0:deep(d==="to"?e.to:e.from,d))));
  const all=at.view==="tree"&&at.root==="all",pickable=all||at.view==="places";
  $("chips").innerHTML=at.view==="tree"&&!all?`<button class="pill" data-clear>${icon("M9 3L4 8l5 5")}Everything</button>`:"";
  $("title").firstChild.textContent=field&&(at.view!=="tree"||all)&&at.view!=="game"?FIELDS[field][0]:"Seeds of Invention";
  tools.innerHTML=at.view==="tree"&&!all?`<button class="pill" id="steps" aria-haspopup="menu">${icon("M8 2l6 3-6 3-6-3zM2 8l6 3 6-3M2 11l6 3 6-3")}${(n=>`${n} step${n===1?"":"s"}`)(Math.min(steps,deep(at.root,mode.tree)))}${icon("M4 6l4 4 4-4")}</button>${zoomPills}`:pickable?`<button class="pill" id="reg" aria-haspopup="menu">${region||"Everywhere"}${icon("M4 6l4 4 4-4")}</button><button class="pill" id="era" aria-haspopup="menu">${ERAS[era][0]}${icon("M4 6l4 4 4-4")}</button>${zoomPills}`:"";
  if(at.view==="tree")drawTree();else if(at.view==="places")drawMap();else{cam?.off();cam=null;view.className=at.view==="game"?"play":"";view.innerHTML=pages[at.view]();view.scrollTop=0;if(at.view==="game")Game.show(view)}
 }
 if(at.view==="tree"){const had=wasEvent,ev=Past.showing()&&at.root==="all";mark();
  // an event moves the tree to show its inventions; closing it goes back to the view from before, unless the tree was moved since
  if(fresh)evBack=evTo=null;
  if(ev){if(!had&&!fresh)evBack=[cam.x,cam.y,cam.k];const f=cam.fly,s=cam.set,c=cam;c.fly=(...p)=>{evTo=[...p,performance.now()];f(...p)};c.set=(...p)=>{evTo=[...p,0];s(...p)};home(!fresh);c.fly=f;c.set=s}
  else{if(!at.sel&&had&&!fresh){if(!evBack||!evTo)home(true);else if(performance.now()-evTo[3]<500||Math.abs(cam.x-evTo[0])<2&&Math.abs(cam.y-evTo[1])<2&&Math.abs(cam.k/evTo[2]-1)<.002)cam.fly(...evBack)}evBack=evTo=null}}else{chosen=null;if(at.view==="places"&&!fresh)cam.redo()}
 wasEvent=Past.showing();
 drawCard();
 document.body.classList.toggle("has-card",!!at.sel);
 Past.sync();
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
const credit=p=>[esc(p.date),esc(p.author),p.licence_url?link(p.licence_url,p.licence):esc(p.licence),link(p.page,p.page.includes("commons.wikimedia.org")?"Wikimedia Commons":"Smithsonian")].filter(Boolean).join(" · ");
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
 else if("reg"in d){region=d.reg;era=0;field=null;go({view:"tree",root:"all",sel:null})}
 else if("clear"in d){field=null;era=0;region=null;if(at.root==="all"&&!at.sel)render();else go({view:"tree",root:"all",sel:null})}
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
 else if(b.id==="reg")under(b,[[null,"Everywhere"],...REGIONS.map(r=>[r,r])].map(([k,l])=>[k?`${l} (${NODES.filter(n=>ofKind(n)&&regionOf(n)===k).length})`:l,()=>{region=k;at.sel?go({sel:null}):render()},region===k]),true);
 else if(b.id==="era")under(b,ERAS.map(([l],i)=>[l,()=>{era=i;at.sel?go({sel:null}):render()},era===i]),true);
 else if(b.id==="title"){b.setAttribute("aria-expanded","true");under(b,[[null,["All kinds"]],...Object.entries(FIELDS)].map(([k,[l]],i)=>[l,()=>{field=k;if(at.view==="game"||at.view==="tree"&&at.root!=="all")go({view:"tree",root:"all",sel:null});else if(at.sel)go({sel:null});else render()},field===k,k?CRAYON[(i-1)%CRAYON.length][0]:"conic-gradient("+KINDS_IN.map((f,j,a)=>`${CRAYON[j%CRAYON.length][0]} ${j*360/a.length}deg ${(j+1)*360/a.length}deg`).join()+")"]).concat([["About this tree",()=>$("about").showModal()]]))}
});
addEventListener("keydown",e=>{
 if((e.metaKey||e.ctrlKey)&&e.key==="k"){e.preventDefault();showFinder()}
 if(e.key==="Escape"&&!document.querySelector("dialog[open]")){if(!menu.hidden){closeMenu();opener?.focus?.()}else if(at.sel)go({sel:null})}
});
Past.ready({at,go,by,esc,icon,X,ink,rings:RINGS,thumb,narrow,parts,fan:()=>fan,cam:()=>cam,remark:()=>mark(true),moved:()=>!!cam?.moved});
addEventListener("hashchange",read);
// when the later files land: pictures join the gallery, and whatever is open that was waiting for them is drawn again
const landed=()=>{shots=oldest.flatMap(n=>pics(n).map(p=>({n,p})));if(at.view!=="tree"&&at.view!=="game"){const y=view.scrollTop;drawn="";render();view.scrollTop=y}else if(at.sel){card.dataset.id="";drawCard()}};
let all=null;const later=()=>all??=need("FACTS","DOCS","PHOTOS").then(landed,e=>{all=null;throw e});
let was=innerWidth;addEventListener("resize",()=>{if(innerWidth===was)return;was=innerWidth;drawn="";render()});
read();
// left until the opening has played, so that reading these big files does not make it stutter
setTimeout(()=>later().catch(()=>{}),/^#?(tree-all)?$/.test(location.hash)?2600:0);
}
