// The peek: rest on an invention, or press and hold it, to see its picture beside the pointer.
{
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const peek=document.createElement("div");peek.id="peek";peek.hidden=true;peek.setAttribute("aria-hidden","true");
document.body.append(peek);
const card=document.getElementById("card"),byId=Object.fromEntries(NODES.map(n=>[n.id,n]));
let peeking=null;
const open=(id,x,y,touch)=>{if(peeking===id)return;peeking=id;const n=byId[id];
 const p=((window.PHOTOS||{})[id]||[])[0]; // the size is known before the picture arrives, so the box never jumps
 peek.style.setProperty("--h",hueFor(id));
 peek.innerHTML=`${p?`<img src="images/${esc(p.file)}" alt="" style="height:${Math.round(Math.max(130,Math.min(250,236*p.h/p.w)))}px">`:""}<b>${esc(n.name)}</b><span>${esc(p?p.caption:n.line)}</span>`;
 peek.hidden=false;const w=peek.offsetWidth,h=peek.offsetHeight,gap=touch?46:22;
 let left=touch?x-w/2:x+gap,top=touch?y-h-gap:y-h/2;if(!touch&&left+w>innerWidth-10)left=x-w-gap;if(touch&&top<10)top=y+gap;
 peek.style.left=Math.max(10,Math.min(innerWidth-w-10,left))+"px";peek.style.top=Math.max(10,Math.min(innerHeight-h-10,top))+"px"};
const shut=()=>{clearTimeout(wait);if(!peeking)return;peeking=null;peek.hidden=true;peek.replaceChildren()};
const idAt=e=>{const t=e.target.closest?.("[data-id],[data-sel],[data-root]"),id=t&&(t.dataset.id||t.dataset.sel||t.dataset.root);return id&&byId[id]&&!(t.closest("#card")&&card.dataset.id===id)?id:null};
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
// touch: press and hold. A tap still opens the card, which has the story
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
