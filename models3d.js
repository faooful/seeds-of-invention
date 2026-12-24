// Shows the models: a small one beside the pointer, and one in the card that can be turned by hand.
// The 3D code (the 3d folder) is only fetched the first time a model is wanted. Until it is ready a still picture stands in.
{
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const SHORT={scan:"3D scan of the object",nasa:"3D model by NASA",built:"Simplified model, not a scan"};
const KIND={scan:"3D scan of the real object",nasa:"3D model by NASA",built:"Simplified model made for this site, not a scan"};
let viewer=null;const load=()=>viewer??=import("./3d/viewer.js").catch(()=>{viewer=null;return null});
const still=id=>MODELS[id].kind==="built"?"":`<img src="3d/stills/${id}.webp" alt="" draggable="false">`;
// once the page has settled, fetch the 3D code without running it, so the first model comes quickly
addEventListener("load",()=>setTimeout(()=>{for(const f of["vendor/three.module.min.js","viewer.js","kit.js"]){const l=document.createElement("link");l.rel="modulepreload";l.href="3d/"+f;document.head.append(l)}},2500));
const peek=document.createElement("div");peek.id="peek";peek.hidden=true;peek.setAttribute("aria-hidden","true");
document.body.append(peek);
const card=document.getElementById("card"),byId=Object.fromEntries(NODES.map(n=>[n.id,n]));
const credit=id=>{const m=MODELS[id];return`${esc(m.what)}. ${m.kind==="nasa"?"3D model by":KIND[m.kind]+(m.page?",":"")}${m.page?` <a href="${esc(m.page)}" target="_blank" rel="noopener">${esc(m.by)}</a>`:""}.`};
let look="3d"; // stays as last chosen while the page is open
const stage=document.createElement("dialog");stage.id="stage";stage.setAttribute("aria-label","3D model");document.body.append(stage);
window.Models3D={
 // in the card: model and photo share one frame, and the switch picks which is seen
 look:(id,h,pic)=>{if(!pic)card.dataset.look="3d";else card.dataset.look=look;
  return`<div class="look"><div class="m3 in3" data-m3="${id}" style="--h:${h}">${still(id)}</div>${pic?`<button class="in2 flat" data-box="${id}" aria-label="See the picture larger"><img src="images/${esc(pic.file)}" alt="${esc(pic.caption)}" draggable="false"></button><div class="dim" role="group" aria-label="Show as">${["3d","2d"].map(k=>`<button data-dim="${k}" aria-pressed="${k===look}">${k.toUpperCase()}</button>`).join("")}</div>`:""}</div>`},
 about:(id,pic)=>`<p class="m3-by"><span class="in3">${credit(id)}</span>${pic?`<span class="in2">${esc(pic.caption)}</span>`:""}</p>`
};
// which place gets the one live model: the peek first, then the card
let peeking=null;
const settle=async()=>{const host=stage.open?stage.querySelector(".m3"):peeking?peek.querySelector(".m3"):!card.hidden&&card.dataset.look!=="2d"&&card.querySelector("[data-m3]");
 if(!host){if(viewer)(await viewer)?.hide();return}
 const v=await load();if(!v)return;const want=host.dataset.m3;try{await v.show(want,host,MODELS[want])}catch{/* the still stays */}};
new MutationObserver(settle).observe(card,{childList:true,attributes:true,attributeFilter:["hidden"]});
// full screen, from the button or by tapping the model in the card
const enlarge=id=>{shut();const n=byId[id];stage.style.setProperty("--h",hueFor(id));stage.innerHTML=`<button class="x" data-close aria-label="Close"><svg class="i" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg></button><div class="m3" data-m3="${id}" style="--h:${hueFor(id)}">${still(id)}</div><div class="cap"><b>${esc(n.name)}</b><p>${credit(id)}</p><p>Drag to turn it.</p></div>`;stage.showModal();settle()};
stage.addEventListener("close",()=>{stage.replaceChildren();settle()});
let tap=null;
card.addEventListener("pointerdown",e=>{tap=e.target.closest(".m3")?[e.clientX,e.clientY]:null});
card.addEventListener("pointerup",e=>{if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<6)enlarge(card.dataset.id);tap=null});
card.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.stage)enlarge(b.dataset.stage);
 else if(b.dataset.dim){look=card.dataset.look=b.dataset.dim;card.querySelectorAll("[data-dim]").forEach(q=>q.setAttribute("aria-pressed",q===b));settle()}});
const open=(id,x,y,touch)=>{if(peeking===id)return;peeking=id;const n=byId[id];
 peek.innerHTML=`<div class="m3" data-m3="${id}" style="--h:${hueFor(id)}">${still(id)}</div><b>${esc(n.name)}</b><span>${esc(MODELS[id].what)}. ${SHORT[MODELS[id].kind]}.</span>`;
 peek.hidden=false;const w=peek.offsetWidth,h=peek.offsetHeight,gap=touch?46:22;
 let left=touch?x-w/2:x+gap,top=touch?y-h-gap:y-h/2;if(!touch&&left+w>innerWidth-10)left=x-w-gap;if(touch&&top<10)top=y+gap;
 peek.style.left=Math.max(10,Math.min(innerWidth-w-10,left))+"px";peek.style.top=Math.max(10,Math.min(innerHeight-h-10,top))+"px";settle()};
const shut=()=>{clearTimeout(wait);if(!peeking)return;peeking=null;peek.hidden=true;peek.replaceChildren();settle()};
const idAt=e=>{const t=e.target.closest?.("[data-id],[data-sel],[data-root]"),id=t&&(t.dataset.id||t.dataset.sel||t.dataset.root);return id&&MODELS[id]&&!(t.closest("#card")&&card.dataset.id===id)?id:null};
let wait=0,over=null,held=false,from=null;
// mouse: rest on an invention for a moment
const hover=e=>{if(e.pointerType==="touch"||e.buttons||parked)return;const id=idAt(e);if(id===over)return;over=id;clearTimeout(wait);
 if(!id){shut();return}const{clientX:x,clientY:y}=e;wait=setTimeout(()=>open(id,x,y),peeking?40:110)};
document.addEventListener("pointerover",hover);
// after a click or a zoom the tree moves under a still mouse, so wait until the mouse itself has moved
let parked=null;const park=e=>{parked=[e.clientX,e.clientY];over=null;shut()};
document.addEventListener("pointermove",e=>{if(parked&&e.pointerType!=="touch"&&Math.hypot(e.clientX-parked[0],e.clientY-parked[1])>5){parked=null;hover(e)}});
document.addEventListener("pointerleave",()=>{over=null;shut()});
document.addEventListener("wheel",park,{passive:true,capture:true});
// touch: press and hold. A tap still opens the card, which has the larger model
document.addEventListener("pointerdown",e=>{held=false;if(e.pointerType!=="touch"){park(e);return}
 if(!e.isPrimary){shut();return}const id=idAt(e);if(!id)return;const{clientX:x,clientY:y}=e;from=[x,y];wait=setTimeout(()=>{held=true;open(id,x,y,true)},340)},true);
document.addEventListener("pointermove",e=>{if(e.pointerType==="touch"&&from&&!held&&Math.hypot(e.clientX-from[0],e.clientY-from[1])>8)clearTimeout(wait)},true);
for(const t of["pointerup","pointercancel"])document.addEventListener(t,e=>{if(e.pointerType==="touch"){from=null;shut()}},true);
document.addEventListener("click",e=>{if(held){held=false;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener("contextmenu",e=>{if((held||from)&&idAt(e))e.preventDefault()});
// keyboard: the invention that has focus
document.addEventListener("focusin",e=>{if(!e.target.matches(":focus-visible"))return;const id=idAt(e);if(!id){shut();return}const r=e.target.getBoundingClientRect();open(id,r.right,r.top+r.height/2)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"||e.key==="Enter")shut()},true);
addEventListener("hashchange",()=>{over=null;shut()});
}
