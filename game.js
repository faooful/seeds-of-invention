// Missing Links, the daily game, as one of the explorer's views. Game.html is the empty page, Game.show(view) fills it.
// puzzles.js holds the puzzles and never changes a day that is already there. Each has one picture sheet in sheets/.
window.Game=(()=>{
let view=null,root=null;
const $=s=>root?.querySelector(s),how=document.getElementById("how"),FIRST=Date.UTC(2026,11,24),TRIES=5;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const VERB={grew:"grew into",part:"became part of",made:"made possible",idea:"gave the idea for",need:"created the need for"};
const NUM=["","one","two","three","four","five"];
const store={get(k){try{return JSON.parse(localStorage.getItem("links:"+k))}catch{return null}},set(k,v){try{localStorage.setItem("links:"+k,JSON.stringify(v))}catch{}}};
const today=()=>{const d=new Date();return Math.max(0,Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-FIRST)/864e5))};

let day=today(),extra=-1,P,T,S,key,busy=false,sel=-1,at=0;
// S: fill = the four gaps now, log = every checked try, years = the hint was used
function load(){
 const practice=extra>=0;
 P=practice?PUZZLES.practice[extra]:PUZZLES.days[day%PUZZLES.days.length];
 key=practice?"p"+extra:"d"+day;
 T=Object.fromEntries([...P.path,...P.decoys].map(t=>[t.id,t]));
 S=(!practice&&store.get(key))||{fill:[null,null,null,null],log:[],years:false};
 sel=-1;busy=false;at=practice?PUZZLES.days.length+extra:day%PUZZLES.days.length;
}
// after the game each invention opens its own card
const named=t=>Tree.by[t.id]?`<button class="open" data-sel="${t.id}">${esc(t.name)}</button>`:esc(t.name);
const save=()=>{if(extra<0)store.set(key,S)};
const answer=()=>P.path.slice(1,-1).map(t=>t.id);
const mark=t=>t.map((id,i)=>answer()[i]===id?"yes":answer().includes(id)?"near":"no");
const won=()=>S.log.length>0&&mark(S.log.at(-1)).every(m=>m==="yes"),over=()=>won()||S.log.length>=TRIES;
const locked=i=>S.log.some(t=>t[i]===answer()[i]);
// each puzzle has one picture sheet, 4 across and 3 down, in the order path then decoys
// the private page has room for few files, so there window.GAME_PACK joins many sheets into one: {per, across, down}
const pack=window.GAME_PACK;
const spot=i=>{let x=i%4,y=Math.floor(i/4);if(!pack)return`${x*100/3}% ${y*50}%`;const k=at%pack.per;x+=k%pack.across*4;y+=Math.floor(k/pack.across)*3;return`${x*100/(pack.across*4-1)}% ${y*100/(pack.down*3-1)}%`};
const paper=()=>{const n=PUZZLES.days.length,file=pack?"pack"+(Math.floor(at/pack.per)+1):at<n?"d"+(at+1):"p"+(at-n+1);for(const e of[root,how]){e.style.setProperty("--sheet",`url(sheets/${file}.webp)`);if(pack)e.style.setProperty("--cells",`${pack.across*400}% ${pack.down*300}%`)}
 how.querySelectorAll(".demo .pic").forEach((e,i)=>e.style.backgroundPosition=spot(i*5))};
const img=t=>`<u class="pic" style="background-position:${spot([...P.path,...P.decoys].indexOf(t))}"></u>`;
// what the tries so far say about a tile
const known=id=>{const at=[];let m="";S.log.forEach(t=>{const i=t.indexOf(id);if(i<0)return;m=mark(t)[i];if(m==="near"&&!at.includes(i+1))at.push(i+1)});return m==="no"?["no","Not on the path",1]:at.length?["near","Not gap "+at.sort().join(" or ")]:["",""]};

function draw(show){
 if(!root)return;paper();
 const end=over()&&!show,a=P.path[0],b=P.path.at(-1),d=new Date(FIRST+day*864e5);
 $(".ml-when").textContent=extra<0?`No. ${day+1}, ${d.toLocaleDateString("en",{day:"numeric",month:"short",timeZone:"UTC"})}`:"Practice";
 $(".ml-ask").textContent=`${a.name} to ${b.name}`;
 root.className="ml"+(end?won()?" over won":" over":"");$(".ml-chain").className="ml-chain";$(".ml-more").innerHTML="";
 const stop=(t,i)=>{
  const hint=i?VERB[P.steps[i-1].kind]:"Start here",yr=t&&(S.years||end||!i||i===5)?`<em>${esc(t.date)}</em>`:"";
  const why=end&&i?`<p class="why">${esc(P.steps[i-1].text)} <a href="${esc(P.steps[i-1].src)}" target="_blank" rel="noopener">Source</a></p>`:"";
  if(end)return`<li style="--i:${i}"><div class="stop ${!i||i===5?"end":locked(i-1)?"yes":""}">${img(t)}<span>${i?"which "+hint:hint}<b>${named(t)}</b><small>${esc(t.date)}${t.who?" · "+esc(t.who):""}</small></span></div>${why}</li>`;
  if(!i||i===5)return`<li><div class="stop end">${img(t)}<span>${i?"which "+hint:hint}<b>${esc(t.name)}</b></span>${yr}</div>${why}</li>`;
  const g=i-1;
  const first=i===1?"It ":"which ";
  if(!t)return`<li><button class="stop gap ${g===target()?"on":""}" data-gap="${g}" aria-label="Gap ${i}, empty: ${first}${hint}"><i>${i}</i><span>${first}${hint} …</span></button></li>`;
  const m=show?mark(S.log.at(-1))[g]:locked(g)?"yes":"";
  return`<li><button class="stop ${m} ${show&&!show[g]?"flip":""}" style="--i:${g}" data-gap="${g}" ${m?"disabled":""} aria-label="Gap ${i}: ${esc(t.name)}${m==="yes"?", correct":". Tap to take it out"}">${img(t)}<span>${first}${hint}<b>${esc(t.name)}</b></span>${yr}</button></li>`;
 };
 const row=end?P.path:[a,...S.fill.map(id=>id&&T[id]),b];
 $(".ml-chain").innerHTML=row.map(stop).join("").replace("which "+VERB[P.steps[0].kind],"It "+VERB[P.steps[0].kind]);
 if(end)return finish();
 const left=TRIES-S.log.length;
 $(".ml-side").innerHTML=`<div class="tools"><div class="tries" role="img" aria-label="${left} of ${TRIES} tries left">${Array.from({length:TRIES},(_,i)=>`<i class="${i<left?"":"used"}"></i>`).join("")}<span>${left===1?"Last try":left+" tries left"}</span></div>${S.years?"<span>Years shown</span>":`<button data-years>Show years</button>`}</div>
<div class="ml-pool">${P.pool.filter(id=>!S.fill.some((f,i)=>f===id&&locked(i))).map(id=>{const t=T[id],[c,n,out]=show?["",""]:known(id),used=S.fill.includes(id),sub=[S.years&&!out?esc(t.date):"",n].filter(Boolean).join(" · ");return`<button class="tile ${used?"used":c}" data-tile="${id}" ${used||c==="no"||show?"disabled":""}>${img(t)}<span>${esc(t.name)}${sub?`<small>${sub}</small>`:""}</span></button>`}).join("")}</div>
<div class="go"><button class="dark" data-check ${S.fill.every(Boolean)&&!show?"":"disabled"}>${S.fill.every(Boolean)?"Check the path":`Fill ${NUM[S.fill.filter(x=>!x).length]} more`}</button></div>`;
}
const target=()=>sel>=0&&!S.fill[sel]?sel:S.fill.indexOf(null);

function check(){
 const kept=S.fill.map((_,i)=>locked(i)),t=[...S.fill],same=S.log.some(l=>l.join()===t.join());
 if(same){$(".ml-say").textContent="You have tried that order already.";const b=$("[data-check]");b.textContent="You tried that already";b.disabled=true;return}
 S.log.push(t);const m=mark(t);
 // gaps that were wrong are emptied for the next try, and saved that way
 const next=over()?t:t.map((id,i)=>m[i]==="yes"?id:null);
 busy=true;const was=key;draw(kept);if(won())$(".ml-chain").className="ml-chain win";
 if($(".ml-chain").getBoundingClientRect().top<view.getBoundingClientRect().top)$(".ml-path").scrollIntoView({block:"start"});
 S.fill=next;save();
 $(".ml-say").textContent=t.map((id,i)=>`${T[id].name}: ${{yes:"correct",near:"on the path, another step",no:"not on the path"}[m[i]]}`).join(". ");
 if(over()&&extra<0)record();
 setTimeout(()=>{if(key!==was)return;busy=false;sel=-1;draw();if(over())view.scrollTo({top:0,behavior:"smooth"})},still()?1500:2100);
}
// a picture travels between the tiles and the chain
const still=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
function fly(from,el){
 if(!from||!el||!el.animate||still())return;const to=el.getBoundingClientRect(),sec=el.closest("section");
 sec.style.zIndex=3;
 el.animate([{transformOrigin:"0 0",transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width})`},{transformOrigin:"0 0",transform:"none"}],{duration:260,easing:"cubic-bezier(.2,.8,.2,1)"}).onfinish=()=>{sec.style.zIndex=""};
}
function record(){
 const s=store.get("stats")||{played:0,solved:0,run:0,last:-9};if(s.last===day)return;
 s.run=won()?(s.last===day-1?s.run+1:1):0;s.played++;if(won())s.solved++;s.last=day;store.set("stats",s);
}
const text=()=>`Missing Links ${extra<0?"No. "+(day+1):"practice"}, ${won()?S.log.length:"X"}/${TRIES}${S.years?" with years":""}\n${P.path[0].name} to ${P.path.at(-1).name}\n${S.log.map(t=>mark(t).map(m=>({yes:"🟩",near:"🟨",no:"⬜"}[m])).join("")).join("\n")}`;
function finish(){
 const s=store.get("stats"),n=S.log.length,all=[...P.path,...P.decoys];
 const now=new Date(),mins=Math.ceil((new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now)/6e4),h=Math.floor(mins/60);
 $(".ml-side").innerHTML=`<div class="done"><div class="box"><div class="top"><div><h2>${won()?["","First try!","Solved in two","Solved in three","Solved in four","Solved on the last try"][n]:"Not this time"}</h2>
<p>${won()?"Here is how each step really happened.":"This was the path, and how each step happened."}</p></div>
<div class="sq" role="img" aria-label="Your tries">${S.log.map((t,i)=>`<div style="--i:${i}">${mark(t).map(m=>`<i class="${m}"></i>`).join("")}</div>`).join("")}</div></div>
<div class="acts"><button class="dark" data-share>Copy result</button><button class="light" data-extra>${extra<0?"Play a practice path":"Another practice path"}</button>${extra<0?"":`<button class="light" data-today>Back to today</button>`}</div>
${extra<0&&s?`<div class="nums"><div><b>${s.run}</b><span>Day streak</span></div><div><b>${s.solved} of ${s.played}</b><span>Solved</span></div><div><b>${h?h+" h ":""}${mins%60} min</b><span>Next path</span></div></div>`:""}</div></div>`;
 $(".ml-more").innerHTML=`${Tree.by[P.path[0].id]?`<button class="more" data-root="${P.path[0].id}">${esc(P.path[0].name)}: everything it led to</button>`:""}
<details><summary>Picture credits</summary><ul>${all.map(t=>`<li>${esc(t.name)}: ${esc(t.by)}, <a href="${esc(t.page)}" target="_blank" rel="noopener">${esc(t.lic)}</a></li>`).join("")}</ul></details>`;
}
const click=async e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if("help" in d)return how.showModal();
 if("extra" in d){extra=(extra+1)%PUZZLES.practice.length;load();draw();return view.scrollTo(0,0)}
 if("today" in d){extra=-1;load();draw();return view.scrollTo(0,0)}
 if("share" in d){try{await navigator.clipboard.writeText(text());b.textContent="Copied"}catch{if(!$("textarea")){b.closest(".acts").insertAdjacentHTML("afterend",`<textarea rows="8" readonly aria-label="Your result"></textarea>`);$("textarea").value=text()}$("textarea").select()}return}
 if(busy)return;
 if("years" in d){S.years=true;save();return draw()}
 if("check" in d)return check();
 if(d.tile){const g=target();if(g<0)return;const from=b.querySelector(".pic").getBoundingClientRect();S.fill[g]=d.tile;sel=-1;save();draw();fly(from,$(`[data-gap="${g}"] .pic`));return $(`[data-tile="${d.tile}"]`)&&($("[data-check]:not(:disabled)")||$("[data-tile]:not(:disabled)"))?.focus({preventScroll:true})}
 if(d.gap){const g=+d.gap,id=S.fill[g],from=b.querySelector(".pic")?.getBoundingClientRect();S.fill[g]=null;sel=g;save();draw();fly(from,id&&$(`[data-tile="${id}"] .pic`));$(`[data-gap="${g}"]`)?.focus({preventScroll:true})}
};
how.addEventListener("close",()=>store.set("seen",1));
// a page left open overnight moves on to the new day
const turn=()=>{if(today()===day||busy)return;day=today();if(extra<0){load();draw()}};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)turn()});
load();
const html=`<div class="ml"><div class="ml-head"><h1>Missing Links</h1><span class="ml-when"></span><button class="ml-help" data-help aria-label="How to play"><i>?</i></button></div>
<section class="ml-path"><h2 class="ml-ask"></h2><ol class="ml-chain"></ol><div class="ml-more"></div></section><section class="ml-side"></section><p class="ml-say sr" aria-live="polite"></p></div>`;
const show=el=>{view=el;root=el.querySelector(".ml");root.addEventListener("click",click);turn();draw();if(!store.get("seen")&&!how.open)how.showModal()};
return{html,show,hide:()=>{root=null}};
})();
