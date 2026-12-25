// Atlas look: the year ruler under the tree, and the engraving on the map. Works on top of app.js and past.js without changing them.
(()=>{
const WHEN=window.WHEN||{},EVENTS=(window.EVENTS||[]).map(e=>({id:e.id??e[0],name:e.name??e[1],year:e.year??e[2]}));
// time is not even: the last two centuries get most of the ruler, as they hold most of the inventions
const STOPS=[[-10000,0,"10,000 BCE"],[-3000,.06,"3000 BCE"],[1,.13,"1 CE"],[1000,.21,"1000"],[1500,.31,"1500"],[1700,.43,"1700"],[1800,.56,"1800"],[1900,.72,"1900"],[1950,.84,"1950"],[2000,.94,"2000"],[2030,1,""]];
const X=y=>{if(y<=STOPS[0][0])return 0;for(let i=1;i<STOPS.length;i++){const a=STOPS[i-1],b=STOPS[i];if(y<=b[0])return a[1]+(y-a[0])/(b[0]-a[0])*(b[1]-a[1])}return 1};
const Y=x=>{for(let i=1;i<STOPS.length;i++){const a=STOPS[i-1],b=STOPS[i];if(x<=b[1])return Math.round(a[0]+(x-a[1])/(b[1]-a[1])*(b[0]-a[0]))}return 2030};
const xs=Object.values(WHEN).map(w=>X(w.year)).sort((a,b)=>a-b);
let at=1,playing=0,flash=0,track,head,chart,tiles=[],cut=0,svgNow=null;
const say=y=>y<0?`${(-y).toLocaleString("en")}<small>BCE</small>`:String(y);
// the tiles of the tree in year order, so moving the ruler only touches the ones that change
const gather=()=>{const svg=document.getElementById("fan");svgNow=svg;tiles=svg?[...svg.querySelectorAll(".w0[data-id]")].map(w=>({w,t:w.nextElementSibling,x:X((WHEN[w.dataset.id]||{}).year??0)})).sort((a,b)=>a.x-b.x):[];cut=tiles.length;apply()};
const apply=()=>{let n=0;if(at>=1)n=tiles.length;else{let lo=0,hi=tiles.length;while(lo<hi){const m=lo+hi>>1;tiles[m].x<=at?lo=m+1:hi=m}n=lo}
 for(let i=Math.min(n,cut);i<Math.max(n,cut);i++){const off=i>=n;tiles[i].w.classList.toggle("later",off);tiles[i].t?.classList.toggle("later",off)}cut=n};
// the landmark names over the far view follow the ruler too
const yearOf=Object.fromEntries(Object.values(WHEN).map(w=>[w.name,w.year]));let namesSeen=null;
const names=()=>{const g=document.getElementById("names");if(!g)return;if(g!==namesSeen){namesSeen=g;new MutationObserver(names).observe(g,{childList:true})}
 const y=at>=1?Infinity:Y(at);for(const t of g.children){const off=(yearOf[t.textContent]??-Infinity)>y;if(t.classList.contains("later")!==off)t.classList.toggle("later",off)}};
const draw=()=>{if(!track)return;const w=track.clientWidth,dpr=Math.min(2,devicePixelRatio||1),h=44;if(chart.width!==Math.round(w*dpr)){chart.width=Math.round(w*dpr);chart.height=h*dpr}
 const c=chart.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);const n=Math.floor(w/3),bins=new Float32Array(n);xs.forEach(x=>bins[Math.min(n-1,Math.floor(x*n))]++);
 const sm=Array.from(bins,(_,i)=>{let s=0,k=0;for(let j=-5;j<=5;j++){const q=bins[i+j];if(q!==undefined){const g=6-Math.abs(j);s+=q*g;k+=g}}return s/k}),top=Math.max(...sm)||1;
 for(let i=0;i<n;i++){const v=Math.sqrt(sm[i]/top)*(h-2);if(v<.6)continue;c.fillStyle=(i+.5)/n<=at?"#8e2b2bcc":"#8e2b2b45";c.fillRect(i*3+1,h-v,1,v)}};
const show=()=>{if(!head)return;head.style.left=(at*100).toFixed(2)+"%";head.classList.toggle("flip",at*track.clientWidth+(innerWidth<760?215:300)>track.clientWidth);names();const n=at>=1?xs.length:xs.filter(x=>x<=at).length;
 head.firstElementChild.innerHTML=`<b>${at>=1?"Today":say(Y(at))}</b><span${flash?' class="ev"':""}>${flash?flash:`<em>${n.toLocaleString("en")}</em> invention${n===1?"":"s"}${at>=1?"":" so far"}`}</span>`;
 track.setAttribute("aria-valuenow",Y(at));track.setAttribute("aria-valuetext",at>=1?"Today":String(Y(at)));draw();apply()};
const set=x=>{at=Math.max(0,Math.min(1,x));if(at>.995)at=1;show()};
let clear=0;const stop=()=>{cancelAnimationFrame(playing);playing=0;icon()};
const icon=()=>{const b=document.getElementById("r-play");if(b){b.innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M8 4v16M16 4v16"/></svg>':'<svg viewBox="0 0 24 24"><path d="M5 3l15 9-15 9z"/></svg>';b.setAttribute("aria-label",playing?"Pause":"Play through time")}};
const play=()=>{if(playing)return stop();if(at>=1)at=0;let last=performance.now();const step=t=>{const d=Math.min(.1,(t-last)/1000);last=t;const from=at;at=Math.min(1,at+d/18);
  const e=EVENTS.find(e=>{const x=X(e.year);return x>from&&x<=at});if(e){flash=e.name;clearTimeout(clear);clear=setTimeout(()=>{flash=0;show()},1500)}
  show();if(at<1)playing=requestAnimationFrame(step);else stop()};playing=requestAnimationFrame(step);icon()};
const build=hist=>{if(document.getElementById("ruler"))return;
 hist.insertAdjacentHTML("afterbegin",`<div id="ruler"><button id="r-play"></button><div id="r-track" role="slider" tabindex="0" aria-label="Year" aria-valuemin="-10000" aria-valuemax="2030"><canvas id="r-chart"></canvas><div id="r-axis">${STOPS.filter(s=>s[2]).map((s,i)=>`<i style="left:${s[1]*100}%"></i><span${i%2||!i?' class="thin"':""} style="left:${s[1]*100}%">${s[2]}</span>`).join("")}</div><div id="r-head"><div></div></div></div></div>`);
 track=document.getElementById("r-track");head=document.getElementById("r-head");chart=document.getElementById("r-chart");icon();
 EVENTS.forEach(e=>{const b=hist.querySelector(`[data-ev="${e.id}"]`);if(b){b.style.left=(X(e.year)*100).toFixed(2)+"%";b.style.setProperty("--d",X(e.year).toFixed(3))}});
 const to=e=>{const r=track.getBoundingClientRect();stop();set((e.clientX-r.left)/r.width)};
 track.addEventListener("pointerdown",e=>{track.setPointerCapture(e.pointerId);to(e)});track.addEventListener("pointermove",e=>{if(track.hasPointerCapture(e.pointerId))to(e)});
 track.addEventListener("keydown",e=>{const d={ArrowRight:.01,ArrowLeft:-.01,PageUp:.08,PageDown:-.08}[e.key];if(e.key==="Home"){stop();set(0)}else if(e.key==="End"){stop();set(1)}else if(d){e.preventDefault();stop();set(at+d)}});
 document.getElementById("r-play").addEventListener("click",play);
 // event marks crowd each other: a tap picks the mark nearest the finger, and tapping again steps through the ones packed beside it
 let re=0;hist.addEventListener("click",e=>{const hitB=e.target.closest("[data-ev]");if(!hitB||re||!e.detail)return;
  const near=[...hist.querySelectorAll("[data-ev]")].map(q=>{const r=q.getBoundingClientRect();return[q,r.left+r.width/2]}).filter(p=>Math.abs(p[1]-e.clientX)<12).sort((p,q)=>p[1]-q[1]);if(!near.length)return;
  const cur=near.findIndex(p=>p[0].hasAttribute("aria-current")),pick=cur>=0?near[(cur+1)%near.length][0]:near.reduce((m,p)=>Math.abs(p[1]-e.clientX)<Math.abs(m[1]-e.clientX)?p:m)[0];
  if(pick===hitB)return;e.stopPropagation();e.preventDefault();re=1;pick.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY,detail:1}));re=0},true);
 new ResizeObserver(draw).observe(track);show()};
const framed=()=>document.body.classList.toggle("framed",!!document.querySelector("#view.fixed"));
// opening: once per page load, on the whole tree only. The tree stays still under a white cover; a clock hand sweeps once round from twelve,
// gathering speed and settling, and the cover is wiped away behind it with a soft edge. The cover is a small canvas, so the tree itself is
// never redrawn. The year line draws left to right in step, the count ticks up and event marks pop in. Any tap, key or scroll ends it at once.
let intro=0;const SWEEP=1700,OUT=450;
const open=()=>{if(intro)return;const fan=document.getElementById("fan"),cam=fan&&fan.querySelector("#cam");if(!fan||!cam||!document.getElementById("ruler"))return;intro=1;
 if(!/^#?(tree-all)?$/.test(location.hash)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const m=cam.getScreenCTM(),r=fan.getBoundingClientRect(),c=cam.getBoundingClientRect();if(!m||!r.width)return;
 const cx=m.e-r.left,cy=m.f-r.top,R=Math.min(Math.max(m.e-c.left,c.right-m.e,m.f-c.top,c.bottom-m.f)+6,Math.hypot(r.width,r.height));
 const cv=document.createElement("canvas"),g=cv.getContext("2d");if(!g.createConicGradient)return;cv.id="in-cover";const Q=.5;cv.width=Math.ceil(r.width*Q);cv.height=Math.ceil(r.height*Q);cv.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
 const hand=document.createElement("i");hand.id="in-hand";hand.style.cssText=`left:${m.e}px;top:${m.f-R}px;height:${R}px`;
 const count=head&&head.querySelector("em"),total=xs.length,b=document.body;let raf=0,t0=0,done=0,tick=0;
 const cover=a=>{g.clearRect(0,0,cv.width,cv.height);if(a>=1)return;const soft=Math.min(.09,a*.6),gr=g.createConicGradient(-Math.PI/2,cx*Q,cy*Q);
  gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(Math.max(0,a-soft),"rgba(255,255,255,0)");gr.addColorStop(a,"#fff");gr.addColorStop(1,"#fff");g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height)};
 const end=e=>{if(done)return;done=1;if(e&&e.type==="pointerdown"){const eat=c=>{c.stopPropagation();c.preventDefault()};addEventListener("click",eat,{capture:true,once:true});setTimeout(()=>removeEventListener("click",eat,true),700)}cancelAnimationFrame(raf);b.classList.remove("intro","wait");cv.remove();hand.remove();if(count)count.textContent=total.toLocaleString("en");for(const t of["pointerdown","keydown","wheel"])removeEventListener(t,end,true)};
 const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
 const step=t=>{if(done)return;if(!t0)t0=t;const el=t-t0,u=Math.min(1,el/SWEEP),a=ease(u);
  if(u<1){cover(a);hand.style.transform=`rotate(${a*360}deg)`;if(count&&!(tick++%4))count.textContent=Math.round(total*a).toLocaleString("en")}
  else{const v=Math.min(1,(el-SWEEP)/OUT),o=1-v;if(!step.wiped){step.wiped=1;cover(1);if(count)count.textContent=total.toLocaleString("en")}
   hand.style.transform=`rotate(${360+10*Math.sin(v*Math.PI)*o}deg) scaleY(${1-v*v})`;hand.style.opacity=o;if(v>=1)return end()}
  raf=requestAnimationFrame(step)};
 cover(0);document.body.append(cv,hand);b.classList.add("intro","wait");for(const t of["pointerdown","keydown","wheel"])addEventListener(t,end,true);
 // the page is still settling when this starts, so hold under the cover until it is quiet, then sweep
 const start=()=>{if(done)return;b.classList.remove("wait");raf=requestAnimationFrame(step);setTimeout(end,SWEEP+OUT+400)};
 requestAnimationFrame(()=>requestAnimationFrame(()=>window.requestIdleCallback?requestIdleCallback(start,{timeout:700}):setTimeout(start,120)))};
const look=()=>{framed();const hist=document.getElementById("hist");if(hist)build(hist);const fan=document.getElementById("fan");if(fan!==svgNow)gather();open()};
new MutationObserver(look).observe(document.body,{childList:true,subtree:false});
const view=document.getElementById("view");if(view)new MutationObserver(look).observe(view,{childList:true,attributes:true,attributeFilter:["class"]});
addEventListener("DOMContentLoaded",look);look();
})();
