// History along the bottom of the tree. The strip stays put while the tree moves, and an event's lines follow its inventions.
// app.js calls in: ready(api) once, sync() after every render, follow() whenever the tree moves, card(id) to fill the detail card.
window.Past=(()=>{
const by=Object.fromEntries(EVENTS.map(e=>[e.id,e])),of={};
EVENTS.forEach(e=>e.links.forEach(l=>(of[l.inv]??=[]).push(e)));
const MONTHS="January February March April May June July August September October November December".split(" ");
const when=n=>{const w=window.WHEN?.[n.id];if(!w?.date)return n.date;const[y,m,d]=w.date.split("-").map(Number);return`${d?d+" ":""}${MONTHS[m-1]} ${y}`};
const HEAD={part:["Inventions that played a part","Played a part"],after:["What came out of it","Came out of it"],myth:["Often blamed, not proven","Often blamed, not proven"]};
const short=e=>e.year<0?-e.year+" BCE":e.year<1000?e.year+" CE":e.year;
let still=false;
let A,strip,rail,tip,svg,hover=null,peek=null,lit=null,queued=false,marks="";
const eraOf=e=>A.rings.find(r=>e.year<=r[1])[0];
const on=()=>A.at.view==="tree"&&A.at.root==="all";
const now=()=>hover||(by[A.at.sel]?A.at.sel:null)||peek;

const ready=api=>{A=api;const{esc}=A;
 document.body.insertAdjacentHTML("beforeend",`<svg id="hist-lines" aria-hidden="true"></svg><section id="hist" aria-label="Historical events" hidden><button class="hist-go" data-by="-1" aria-label="Earlier events">${A.icon("M10 3L5 8l5 5")}</button><ol id="eras">${A.rings.map(([l])=>[l,EVENTS.filter(e=>eraOf(e)===l)]).filter(g=>g[1].length).map(([l,es])=>`<li><h3>${l}</h3><ol>${es.map(e=>`<li><button data-ev="${e.id}" tabindex="${e===EVENTS[0]?0:-1}"><time>${short(e)}</time><span>${esc(e.name)}</span></button></li>`).join("")}</ol></li>`).join("")}</ol><button class="hist-go" data-by="1" aria-label="Later events">${A.icon("M6 3l5 5-5 5")}</button></section><div id="hist-tip" role="status" hidden></div>`);
 strip=document.getElementById("hist");rail=document.getElementById("eras");tip=document.getElementById("hist-tip");svg=document.getElementById("hist-lines");
 rail.addEventListener("pointerover",e=>{const b=e.target.closest("[data-ev]");if(b&&e.pointerType==="mouse"&&!still)set(b.dataset.ev)});
 // when the strip slides by itself, whatever lands under a resting mouse is not a choice
 rail.addEventListener("pointermove",e=>{if(!still||!(e.movementX||e.movementY))return;still=false;const b=e.target.closest("[data-ev]");if(b&&e.pointerType==="mouse")set(b.dataset.ev)});
 rail.addEventListener("pointerleave",()=>set(null));
 rail.addEventListener("focusin",e=>{const b=e.target.closest("[data-ev]");if(b?.matches(":focus-visible")){center(b.dataset.ev);set(b.dataset.ev)}});
 rail.addEventListener("focusout",()=>set(null));
 // a mouse has already seen the connections by hovering, so a click opens the card. A finger sees them first
 let touch=false;rail.addEventListener("pointerdown",e=>touch=e.pointerType!=="mouse");
 rail.addEventListener("click",e=>{const id=e.target.closest("[data-ev]")?.dataset.ev;if(!id)return;hover=null;
  if(touch&&peek!==id){peek=id;if(A.at.sel)A.go({sel:null});else paint()}else open(id);touch=false});
 rail.addEventListener("wheel",e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();rail.scrollLeft+=e.deltaY}},{passive:false});
 rail.addEventListener("scroll",follow,{passive:true});
 // one stop for the Tab key, then the arrow keys walk through time
 rail.addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key],b=d&&e.target.closest("[data-ev]");if(!b)return;e.preventDefault();const all=[...rail.querySelectorAll("[data-ev]")],n=all[all.indexOf(b)+d];if(n){b.tabIndex=-1;n.tabIndex=0;n.focus()}});
 strip.addEventListener("click",e=>{const d=e.target.closest("[data-by]")?.dataset.by;if(d)rail.scrollBy({left:d*rail.clientWidth*.8,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})});
 document.addEventListener("click",e=>{const o=e.target.closest("[data-event]");if(o)return open(o.dataset.event);if(peek&&!e.target.closest("#hist,#hist-tip")&&!A.moved()){peek=null;paint()}});
 addEventListener("keydown",e=>{if(e.key==="Escape"&&peek){peek=null;paint()}});
 // the other way round: an invention under the pointer marks its events
 const over=e=>{if(!on()||e.pointerType!=="mouse")return;const w=e.target.closest?.("#fan [data-id]");flag(w?.dataset.id||A.at.sel)};
 document.getElementById("view").addEventListener("pointerover",over);
};
const open=id=>{peek=null;hover=null;A.go({view:"tree",root:"all",sel:id})};
const set=id=>{if(id===hover)return;hover=id;paint()};
const flag=id=>{const list=of[id]||[],key=list.map(e=>e.id).join();if(key===marks)return;marks=key;rail.querySelectorAll("[data-ev]").forEach(b=>b.classList.toggle("hit",list.includes(by[b.dataset.ev])))};

// after every render
const sync=()=>{const s=on();strip.hidden=!s;document.body.classList.toggle("has-hist",s);if(!s){hover=peek=lit=null;paint();return}
 const ids=new Set(A.fan().list.map(k=>k.id));rail.querySelectorAll("[data-ev]").forEach(b=>{b.classList.toggle("none",!by[b.dataset.ev].links.some(l=>ids.has(l.inv)))});
 lit=null;flag(A.at.sel);
 const first=by[A.at.sel]||of[A.at.sel]?.[0];if(first){const b=button(first.id).getBoundingClientRect(),r=rail.getBoundingClientRect();if(b.left<r.left+20||b.right>r.right-20){still=true;center(first.id)}}
 paint()};
const button=id=>rail.querySelector(`[data-ev="${id}"]`);
const center=id=>{const b=button(id).getBoundingClientRect(),r=rail.getBoundingClientRect();rail.scrollLeft+=b.left+b.width/2-r.left-r.width/2};

// which event is showing: its bubble, and the tree dimmed round its inventions
const paint=()=>{const id=on()?now():null,e=by[id],{esc}=A,fan=document.getElementById("fan");
 rail.querySelectorAll("[aria-current]").forEach(b=>b.removeAttribute("aria-current"));
 if(e)button(id).setAttribute("aria-current","true");
 const carded=id&&A.at.sel===id;document.body.classList.toggle("peeking",!!(peek&&id===peek&&!carded));
 tip.hidden=!e||carded;
 if(e&&!carded){const n=e.links.length;tip.innerHTML=`<b>${esc(e.name)}</b><span>${esc(e.date)}</span><p>${esc(e.line)}</p>${id===peek&&!hover?`<button class="dark" data-event="${id}">Read more</button>`:`<small>${n} invention${n===1?"":"s"}. Click for the story</small>`}`}
 if(fan&&on()&&lit!==id){const was=lit;lit=id;
  if(e){const want=new Set(e.links.map(l=>l.inv));shade(fan,k=>want.has(k.id))}
  else if(was)A.remark()}
 follow()};
const shade=(fan,test)=>{fan.classList.add("picked","by-event");const ps=A.parts(fan);A.fan().list.forEach((k,i)=>{const off=!test(k),p=ps[i];p.w.classList.toggle("off",off);p.t?.classList.toggle("off",off);p.s?.classList.toggle("off",true)})};

// lines, redrawn at most once a frame while the tree or the strip moves
const follow=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;draw()})};
// the ring of the event's own century stands out
const ring=e=>{const want=e&&eraOf(e);document.querySelectorAll("#years g").forEach((g,i)=>{const hit=g.textContent===want;g.classList.toggle("now",hit);document.querySelectorAll("#fan .band")[i]?.classList.toggle("now",hit)})};
let drawn=null;
const draw=()=>{const id=on()?now():null,e=by[id],fan=A.fan(),cam=A.cam();
 ring(e);
 if(!e||!fan?.all||!cam){if(svg.firstChild)svg.textContent="";drawn=null;return}
 const carded=A.at.sel===id,small=A.narrow(),bar=!tip.hidden&&innerWidth<1100,W=innerWidth-(carded&&!small?414:0),box=strip.getBoundingClientRect(),b=button(id).getBoundingClientRect();
 const rl=box.left+20,rr=Math.min(box.right,W)-20;let x=Math.max(rl,Math.min(rr,b.left+b.width/2)),y=bar?tip.getBoundingClientRect().top:box.top;
 if(carded&&small){x=W/2;y=document.getElementById("card").getBoundingClientRect().top}
 const nook=tip.hidden||bar?0:300; // the bubble sits in this corner
 const top=small?64:72,low=y-20,spots=[];
 for(const l of e.links){const k=fan.list.find(k=>k.id===l.inv);if(!k)continue;const a=(k.a+k.b)/2,r=k.r0+fan.ring/2,px=cam.x+r*Math.cos(a)*cam.k,py=cam.y+r*Math.sin(a)*cam.k;
  const cx=Math.max(14,Math.min(W-14,px)),cy=Math.max(top,Math.min(cx<nook?box.top-tip.offsetHeight-36:low,py)),out=Math.hypot(cx-px,cy-py)>2;spots.push({k,kind:l.kind,px:cx,py:cy,out,far:Math.atan2(py-cy,px-cx)*180/Math.PI,ink:A.ink(k.id),name:A.by[k.id].name+(l.kind==="after"?", came after":l.kind==="myth"?", not proven":"")})}
 // names sit beside their spot and make room for each other
 const f=small?12:13,done=[];
 spots.sort((p,q)=>p.py-q.py).forEach(s=>{const w=s.name.length*f*.56+16,h=f+10;let lx=s.px+w+18>W?s.px-w-10:s.px+10,ly=Math.max(top,s.py-h/2);lx=Math.max(8,lx);
  // nearest free place, above or below, and never on top of another spot
  const free=(x,y)=>x>=8&&x+w<=W-8&&y>=top&&y+h<=low+h/2&&!done.some(d=>x<d.x+d.w+4&&x+w+4>d.x&&y<d.y+d.h+3&&y+h+3>d.y)&&!spots.some(q=>q!==s&&q.px>x-6&&q.px<x+w+6&&q.py>y-6&&q.py<y+h+6);
  const sides=lx<s.px?[lx,s.px+10]:[lx,s.px-w-10];
  seek:for(let i=0;i<14;i++)for(const d of i?[i,-i]:[0])for(const x of sides)if(free(x,ly+d*(h+4)/2)){lx=x;ly+=d*(h+4)/2;break seek}
  Object.assign(s,{x:lx,y:ly,w,h});done.push(s)});
 const n=v=>v.toFixed(1);
 const fresh=drawn!==id;if(fresh)drawn=id;svg.classList.toggle("fresh",fresh);
 svg.innerHTML=spots.map(s=>{const m=(y+s.py)/2;return`<path class="${s.kind}" ${s.kind==="part"?'pathLength="1"':""} style="--c:${s.ink[2]}" d="M${n(x)} ${n(y)}C${n(x)} ${n(m)} ${n(s.px)} ${n(m+(y-s.py)*.12)} ${n(s.px)} ${n(s.py)}"/>`}).join("")
  +spots.map(s=>`<g style="--c:${s.ink[2]}">`+(Math.abs(s.y+s.h/2-s.py)>s.h?`<path class="tie" d="M${n(s.px)} ${n(s.py)}L${n(Math.max(s.x+4,Math.min(s.x+s.w-4,s.px)))} ${n(s.y+s.h/2)}"/>`:"")+(s.out?`<path class="arrow" transform="translate(${n(s.px)} ${n(s.py)}) rotate(${n(s.far)})" d="M-5 -6L6 0L-5 6Z"/>`:`<circle cx="${n(s.px)}" cy="${n(s.py)}" r="5"/>`)+`<rect x="${n(s.x)}" y="${n(s.y)}" width="${n(s.w)}" height="${s.h}" rx="5" fill="${s.ink[0]}"/><text x="${n(s.x+s.w/2)}" y="${n(s.y+s.h/2+f*.35)}" font-size="${f}">${A.esc(s.name)}</text></g>`).join("");
};

// the event's own card: when, who, what happened, then each invention with its people and date
const card=id=>{const e=by[id],{esc}=A,i=EVENTS.indexOf(e);
 const row=l=>{const n=A.by[l.inv],w=window.WHEN?.[n.id],told=w?.date&&w.event;return`<div class="lk${l.kind==="myth"?" un":""}"><button data-sel="${n.id}" aria-hidden="true" tabindex="-1">${A.thumb(n)}</button><button class="nm" data-sel="${n.id}">${esc(n.name)}<small>${esc(n.who)}, ${esc(told?n.date:when(n))}</small></button><p class="tx">${esc(l.text)}${told?`<span class="on">${esc(when(n))}: ${esc(w.event)}</span>`:""}</p></div>`};
 const pages=[...new Set([e.page,...e.links.map(l=>l.page)])];
 const side=(d,t)=>EVENTS[i+d]?`<button data-event="${EVENTS[i+d].id}"><small>${t}</small>${esc(EVENTS[i+d].name)}</button>`:"<span></span>";
 return`<div class="bar"><button class="x" id="shut" aria-label="Close">${A.X}</button></div><div class="ev-top"><h2>${esc(e.name)}</h2><p>${esc(e.date)}</p></div><p class="tale">${esc(e.line)}</p>${e.people?`<dl class="facts"><dt>People</dt><dd>${esc(e.people)}</dd></dl>`:""}
 ${["part","myth","after"].map(k=>{const ls=e.links.filter(l=>l.kind===k);return ls.length?`<h3>${k==="part"&&ls.length===1?"An invention that played a part":HEAD[k][0]}</h3>${ls.map(row).join("")}`:""}).join("")}
 <h3>Where this comes from</h3>${pages.map(p=>`<a class="src" href="https://en.wikipedia.org/wiki/${encodeURIComponent(p).replace(/%2F/g,"/")}" target="_blank" rel="noopener"><span>${esc(p.replace(/_/g," "))}</span><span>Wikipedia</span></a>`).join("")}
 <nav class="ev-nav" aria-label="Other events">${side(-1,"Earlier")}${side(1,"Later")}</nav>`};
// on an invention's card: the events it had a hand in
const part=id=>of[id]?`<h3>In history</h3>${of[id].map(e=>{const l=e.links.find(l=>l.inv===id);return`<div class="ev-row"><button data-event="${e.id}">${A.esc(e.name)}<small>${A.esc(e.date)}</small></button><p>${l.kind==="part"?"":`<b>${HEAD[l.kind][1]}.</b> `}${A.esc(l.text)}</p></div>`}).join("")}`:"";
return{by,ready,sync,follow,card,part,on:()=>A&&on(),showing:()=>!!by[A?.at.sel],lit:()=>!!(A&&on()&&now())};
})();
