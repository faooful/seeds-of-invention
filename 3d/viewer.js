// One 3D drawing surface for the whole page. It is loaded the first time a model is asked for and only draws while one is on show.
import * as T from "three";
import {GLTFLoader} from "./vendor/GLTFLoader.js";
import {RoomEnvironment} from "./vendor/RoomEnvironment.js";
import {built} from "./built.js";
import {make} from "./kit.js";
// made/index.js says which file each hand-built model is in; only that file is fetched
let where=null;const made=async id=>{const file=(where??=(await import("./made/index.js")).default)[id];return file&&make((await import(`./made/${file}.js`)).default[id][1])};
const gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.05;
const canvas=gl.domElement,scene=new T.Scene(),eye=new T.PerspectiveCamera(26,1,.1,50),stand=new T.Group(),lean=new T.Group();
const room=new T.PMREMGenerator(gl);scene.environment=room.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.75;room.dispose();
const sun=new T.DirectionalLight("#fff6e6",1.8);sun.position.set(-3,5,4);scene.add(sun,lean);lean.add(stand);
const loader=new GLTFLoader(),kept=new Map(),KEEP=5,calm=matchMedia("(prefers-reduced-motion: reduce)");
const free=o=>o.traverse(m=>{m.geometry?.dispose();for(const x of[].concat(m.material||[])){for(const v of Object.values(x))if(v?.isTexture)v.dispose();x.dispose()}});
// every model is centred and scaled to the same size, so a cup and a rocket both fill the frame
const fit=(o,turn)=>{if(turn){const t=new T.Group();t.add(o);t.rotation.set(...turn.map(d=>d*Math.PI/180));o=new T.Group();o.add(t);o.updateMatrixWorld(true)}
 const box=new T.Box3().setFromObject(o,true),mid=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()),wrap=new T.Group();o.position.sub(mid);wrap.add(o);
 // the widest it gets while turning
 wrap.updateMatrixWorld(true);let r=0;const p=new T.Vector3();o.traverse(m=>{const a=m.geometry?.attributes.position;if(a)for(let i=0;i<a.count;i+=3)r=Math.max(r,Math.hypot((p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld)).x,p.z))});
 wrap.userData={half:[r,size.y/2]};return wrap};
const get=id=>{let p=kept.get(id);if(p){kept.delete(id);kept.set(id,p);return p}
 p=(built[id]?Promise.resolve(built[id]()):window.MODELS?.[id]?.kind==="built"?made(id):loader.loadAsync(new URL(`models/${id}.glb`,import.meta.url).href).then(g=>{const s=g.scene;s.traverse(m=>{if(!m.isMesh)return;if(!m.geometry.attributes.normal)m.material.flatShading=true;m.material.side=T.DoubleSide;const k=window.MODELS?.[id]?.shade;if(k&&!m.material.userData.k){m.material.userData.k=k;m.material.color.multiplyScalar(k)}});return s})).then(o=>fit(o,window.MODELS?.[id]?.turn));
 kept.set(id,p);p.catch(()=>kept.delete(id));
 while(kept.size>KEEP){const[old,q]=kept.entries().next().value;kept.delete(old);q.then(free,()=>{})}
 return p};
let busy=false;// the tree is being dragged: leave the phone's effort for that
addEventListener("pointerdown",e=>busy=e.target!==canvas,true);for(const t of["pointerup","pointercancel"])addEventListener(t,()=>busy=false,true);
let now=null,shown=null,yaw=0,pitch=.25,spin=true,run=0,last=0,drag=null,W=0,H=0;
const frame=()=>{const[a,b]=stand.children[0].userData.half,v=Math.tan(eye.fov*Math.PI/360),up=b*Math.cos(pitch)+a*Math.abs(Math.sin(pitch));eye.aspect=W/H;const d=Math.max(up/v+a,a/Math.sin(Math.atan(v*eye.aspect)))*1.04; // as close as it can be without touching the edge while it turns
 eye.position.set(0,0,d);eye.near=d/50;eye.far=d*6;eye.updateProjectionMatrix()};
const draw=()=>{stand.rotation.y=yaw;lean.rotation.x=pitch;frame();gl.render(scene,eye)};
const loop=t=>{run=0;if(!now||!canvas.isConnected)return;const small=!!canvas.closest("#peek"),go=spin&&!drag&&(small||!calm.matches);// a peek always turns, even while the finger that opened it is still down
 if(go&&(small||!busy))yaw+=Math.min(50,t-last||16)*(small?.0011:.00055);last=t;if(small||!busy)draw();if(go||drag)run=requestAnimationFrame(loop)};
const wake=()=>{if(!run){last=performance.now();run=requestAnimationFrame(loop)}};
const size=el=>{const w=el.clientWidth,h=el.clientHeight;if(w&&h&&(w!==W||h!==H)){W=w;H=h;gl.setSize(w,h,false)}};
export const show=async(id,el,m={})=>{now=id;const o=await get(id);if(now!==id||!el.isConnected)return false;
 stand.clear();stand.add(o);if(shown!==id){[yaw,pitch]=(m.tilt||[-35,14]).map(d=>d*Math.PI/180);spin=true}shown=id;W=0;size(el);canvas.setAttribute("aria-label",(m.what||"")+", 3D model. Arrow keys turn it.");canvas.parentNode?.classList.remove("live");el.append(canvas);draw();el.classList.add("live");wake();return true};
export const hide=()=>{now=shown=null;cancelAnimationFrame(run);run=0;canvas.parentNode?.classList.remove("live");canvas.remove()};
export const still=(id,m,w,h)=>get(id).then(o=>{cancelAnimationFrame(run);run=0;stand.clear();stand.add(o);[yaw,pitch]=(m.tilt||[-35,14]).map(d=>d*Math.PI/180);W=w;H=h;gl.setPixelRatio(1);gl.setSize(w,h,false);draw();return canvas.toDataURL("image/png")});
export const shoot=(o,w,h,tilt)=>{cancelAnimationFrame(run);run=0;stand.clear();stand.add(fit(o));[yaw,pitch]=(tilt||[-35,14]).map(d=>d*Math.PI/180);W=w;H=h;gl.setPixelRatio(1);gl.setSize(w,h,false);draw();return canvas.toDataURL("image/png")};
export const cost=(n=60)=>{const t=performance.now();for(let i=0;i<n;i++){yaw+=.01;draw()}return(performance.now()-t)/n};
export const info=()=>({yaw,calls:gl.info.render.calls,tris:gl.info.render.triangles,geos:gl.info.memory.geometries,running:!!run});
// turn it by hand
canvas.addEventListener("pointerdown",e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);spin=false;wake()});
canvas.addEventListener("pointermove",e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.01;pitch=Math.max(-1.3,Math.min(1.3,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY]});
for(const t of["pointerup","pointercancel"])canvas.addEventListener(t,()=>drag=null);
canvas.tabIndex=0;canvas.setAttribute("role","img");
canvas.addEventListener("keydown",e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(!k)return;e.preventDefault();e.stopPropagation();spin=false;yaw+=k[0];pitch=Math.max(-1.3,Math.min(1.3,pitch+k[1]));wake()});
