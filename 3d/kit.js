// A small kit for building objects out of simple solids. Each file in made/ exports {id:[caption, k=>{...}]}.
// Units are free (every model is scaled to fit), y is up and the front faces +z. Angles are in degrees.
import * as T from "three";
import {RoundedBoxGeometry} from "./vendor/RoundedBoxGeometry.js";
import {mergeGeometries} from "./vendor/BufferGeometryUtils.js";
const NAMED={wood:["#8a5a33",.6],oak:["#bd8f58",.6],dark:["#4e301f",.5],pine:["#d9b47c",.7],iron:["#44474c",.45,.7],steel:["#c3c7cb",.28,.9],brass:["#c99c46",.3,.9],copper:["#bd6d40",.32,.9],gold:["#e0b04a",.25,1],lead:["#787c82",.6,.6],
 black:["#1d1d1f",.35],white:["#f3f1ea",.45],cream:["#e8dfc8",.55],grey:["#9a9c9e",.5],paper:["#efe6cf",.9],leather:["#6b3f26",.7],stone:["#a8a195",.95],clay:["#b8653f",.85],brick:["#a8503a",.95],rope:["#c9ad7b",.95],cloth:["#e6dcc6",.95],rubber:["#26252a",.9],
 red:["#b8382c",.45],green:["#3f7a4d",.5],blue:["#2f62a3",.45],yellow:["#e6b93a",.5],orange:["#dd7a2c",.5],pink:["#d98a94",.6],skin:["#d6a585",.8],leaf:["#5f8f3e",.85],beige:["#d5cbb2",.55],navy:["#22324f",.5],teal:["#2c8a86",.5],purple:["#7d5ba6",.5]};
// "#rrggbb" can carry a finish: :m metal, :g gloss, :e glowing, :t see-through
const mats=()=>{const c={};return s=>{if(c[s])return c[s];const o={side:T.DoubleSide};
 if(s==="glass")Object.assign(o,{color:"#dfeef0",roughness:.05,transparent:true,opacity:.28,depthWrite:false});
 else if(NAMED[s])[o.color,o.roughness,o.metalness=0]=NAMED[s];
 else{const[col,f]=s.split(":"),base=NAMED[col]?.[0]||col;o.color=base;o.roughness={m:.3,g:.12}[f]??.6;if(f==="m")o.metalness=.9;if(f==="e"){o.emissive=base;o.emissiveIntensity=.5}if(f==="t")Object.assign(o,{transparent:true,opacity:.42,roughness:.08,depthWrite:false})}
 return c[s]=new T.MeshStandardMaterial(o)}};
export const make=fn=>{
 const R=Math.PI/180,root=new T.Group(),mat=mats();let at=root;
 const add=(m,geo,x=0,y=0,z=0,a=0,b=0,c=0)=>{const o=new T.Mesh(geo,typeof m==="string"?mat(m):m);o.position.set(x,y,z);o.rotation.set(a*R,b*R,c*R);at.add(o);return o};
 const k={
  B:(m,w,h,d,...p)=>add(m,new T.BoxGeometry(w,h,d),...p),                         // box
  R:(m,r,w,h,d,...p)=>add(m,new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),...p), // rounded box
  C:(m,r1,r2,h,...p)=>add(m,new T.CylinderGeometry(r1,r2,h,Math.max(r1,r2)>.12?40:14),...p),     // cylinder or cone, top radius first
  P:(m,n,r1,r2,h,...p)=>add(m,new T.CylinderGeometry(r1,r2,h,n).toNonIndexed(),...p),             // prism with n sides
  S:(m,r,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=add(m,r<.13?new T.SphereGeometry(r,r<.05?8:16,r<.05?6:10):new T.SphereGeometry(r,32,20),x,y,z);o.scale.set(sx,sy,sz);return o},
  H:(m,r,x=0,y=0,z=0,a=0,b=0,c=0,part=.5)=>{const g=new T.SphereGeometry(r,36,18,0,2*Math.PI,0,Math.PI*part);g.translate(0,-r*Math.cos(Math.PI*part),0);return add(m,g,x,y,z,a,b,c)}, // dome: rim at y, part .5 is half a ball
  T:(m,r,t,x,y,z,a,b,c,arc=360)=>add(m,new T.TorusGeometry(r,t,10,Math.max(12,Math.round(56*arc/360)),arc*R),x,y,z,a,b,c), // ring, faces z
  L:(m,pts,...p)=>add(m,new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),48),...p),            // turned shape, [radius,height]
  O:(m,pts,...p)=>add(m,new T.LatheGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(q[0],q[1],0)),false,'centripetal').getPoints(pts.length*6).map(v=>new T.Vector2(Math.max(0,v.x),v.y)),48),...p), // turned shape with soft curves
  D:(m,a,b,r=.03,r2=r)=>{const A=new T.Vector3(...a),V=new T.Vector3(...b).sub(A),o=add(m,new T.CylinderGeometry(r2,r,V.length(),r>.1?24:10));o.position.copy(A).addScaledVector(V,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),V.normalize());return o}, // rod from a to b
  W:(m,pts,r=.03,shut=false)=>add(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)),shut),Math.min(400,pts.length*8),r,8,shut)), // bent wire
  E:(m,pts,d,x=0,y=0,z=0,a=0,b=0,c=0)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(q=>new T.Vector2(...q))),{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return add(m,g,x,y,z,a,b,c)}, // flat outline given thickness
  V:(m,secs,e=2,x=0,y=0,z=0,a=0,b=0,c=0,top=9)=>{ // a skin over cross-sections along x: [x, half height, half width, centre y]; e 2 = oval, 4 = boxy; top cuts it open above that share of its height
   const n=28,v=[],f=[],p=(u,w)=>Math.sign(u)*Math.abs(u)**(2/w);secs.forEach(([X,h,w,Y=0])=>{for(let j=0;j<=n;j++){const q=j/n*2*Math.PI;v.push(X,Y+h*Math.min(top,p(Math.sin(q),e)),w*p(Math.cos(q),e))}});
   const cap=i=>{const[X,h,,Y=0]=secs[i];v.push(X,Y+(top<1?h*(top-1)/2:0),0);return v.length/3-1};
   for(let i=0;i<secs.length-1;i++)for(let j=0;j<n;j++){const q=i*(n+1)+j,r=q+n+1;f.push(q,q+1,r,r,q+1,r+1)}
   const g=new T.BufferGeometry(),A=cap(0),Z=cap(secs.length-1),l=(secs.length-1)*(n+1);for(let j=0;j<n;j++)f.push(A,j+1,j,Z,l+j,l+j+1);
   g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("uv",new T.Float32BufferAttribute(new Array(v.length/3*2).fill(0),2));g.setIndex(f);g.computeVertexNormals();return add(m,g,x,y,z,a,b,c)},
  F:(m,pts)=>{const g=new T.BufferGeometry().setFromPoints(pts.map(q=>new T.Vector3(...q)));g.computeVertexNormals();g.setAttribute("uv",new T.Float32BufferAttribute(new Array(pts.length*2).fill(0),2));return add(m,g)}, // loose triangles
  Y:(t,r,h,x,y,z,arc=120,o={})=>{const m=k.X(t,r*arc*R,h,0,0,0,0,0,0,o);at.remove(m);return add(m.material,new T.CylinderGeometry(r,o.r2??r,h,32,1,true,-arc*R/2,arc*R),x,y,z,o.a||0,o.b??34,o.c||0)}, // a label wrapped round a cylinder
  X:(t,w,h,x,y,z,a,b,c,o={})=>{const q=Math.min(256/Math.min(w,h),768/Math.max(w,h)),cv=document.createElement("canvas");cv.width=Math.round(w*q);cv.height=Math.round(h*q);const g=cv.getContext("2d"),W=cv.width,H=cv.height;
   g.fillStyle=o.bg||"#f3f1ea";g.fillRect(0,0,W,H);g.fillStyle=g.strokeStyle=o.fg||"#1d1d1f";g.textAlign="center";g.textBaseline="middle";
   if(typeof t==="function")t(g,W,H);else{const L=t.split("\n");let s=H/L.length*.8;g.font=`${o.w||600} 100px ${o.f||"Inter,Arial,sans-serif"}`;s=Math.min(s,W*.9/Math.max(...L.map(l=>g.measureText(l).width))*100);g.font=`${o.w||600} ${s}px ${o.f||"Inter,Arial,sans-serif"}`;L.forEach((l,i)=>g.fillText(l,W/2,H/2+(i-(L.length-1)/2)*Math.min(H/L.length,s*1.25)))}
   const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return add(new T.MeshStandardMaterial({map:tx,roughness:.55,side:T.FrontSide,...(o.e?{emissive:"#fff",emissiveMap:tx,emissiveIntensity:.6}:{})}),o.round?new T.CircleGeometry(w/2,56):new T.PlaneGeometry(w,h),x,y,z,a,b,c)}, // a printed or lit surface: words, or a drawing function
  G:(f,x=0,y=0,z=0,a=0,b=0,c=0,s=1)=>{const g=new T.Group(),up=at;g.position.set(x,y,z);g.rotation.set(a*R,b*R,c*R);Array.isArray(s)?g.scale.set(...s):g.scale.setScalar(s);at.add(g);at=g;f();at=up;return g}, // a group moved as one
  N:(n,f)=>{for(let i=0;i<n;i++)f(i,i/n*2*Math.PI,i/n*360)},                          // repeat: index, angle in radians, in degrees
  cos:Math.cos,sin:Math.sin
 };
 // parts that many inventions share
 Object.assign(k,{
  wheel:(r,n,rim,spoke,x=0,y=0,z=0,ry=0,t=.06)=>k.G(()=>{k.T(rim,r-t,t);k.N(n,(i,a)=>k.D(spoke,[0,0,0],[(r-t)*Math.cos(a),(r-t)*Math.sin(a),0],t*.45));k.C(rim,t*2.2,t*2.2,t*3.4,0,0,0,90)},x,y,z,0,ry),
  gear:(m,r,n,d,x=0,y=0,z=0,a=0,b=0,c=0)=>{const p=[];for(let i=0;i<n;i++)for(const[f,q]of[[0,.88],[.25,1],[.5,1],[.75,.88]]){const g=(i+f)/n*2*Math.PI;p.push([r*q*Math.cos(g),r*q*Math.sin(g)])}return k.E(m,p,d,x,y,z,a,b,c)},
  coil:(m,r,h,n,t,x=0,y=0,z=0,a=0,b=0,c=0)=>k.G(()=>{const p=[];for(let i=0;i<=n*10;i++)p.push(new T.Vector3(r*Math.cos(i/10*2*Math.PI),-h/2+h*i/(n*10),r*Math.sin(i/10*2*Math.PI)));add(m,new T.TubeGeometry(new T.CatmullRomCurve3(p),n*14,t,6))},x,y,z,a,b,c),
  screen:(w,h,x,y,z,draw,o={})=>k.X(draw,w,h,x,y,z,o.a||0,o.b||0,o.c||0,{bg:"#101820",fg:"#7dff9a",e:1,...o}),
  chip:(w,d,n,label,o={})=>{k.R(o.m||"black",.03,w,.16,d,0,0,0);for(const s of[-1,1])k.N(n,i=>k.W("steel",[[(i-(n-1)/2)*w/n,0,s*d/2],[(i-(n-1)/2)*w/n,-.02,s*(d/2+.09)],[(i-(n-1)/2)*w/n,-.2,s*(d/2+.11)]],.02));k.X(label,w*.8,d*.5,0,.085,0,-90,0,0,{bg:"#1d1d1f",fg:"#cfd2d4"})},
  disc:(r,draw,m="steel")=>{k.C(m,r,r,.04,0,0,0,90);k.X(draw,2*r*.98,2*r*.98,0,0,.022,0,0,0,{round:1})},
  bottle:(m,r,h,x=0,y=0,z=0)=>k.L(m,[[0,0],[r,0],[r,h*.6],[r*.9,h*.68],[r*.38,h*.8],[r*.36,h*.95],[r*.44,h*.96],[r*.44,h]],x,y,z),
  dish:(m,r,deep,...p)=>k.L(m,Array.from({length:9},(_,i)=>[r*i/8,deep*(i/8)**2]),...p),
  panel:(w,h,x,y,z,a=0,b=0,c=0)=>k.G(()=>{k.B("steel",w,h,.04);k.X((g,W,H)=>{g.fillStyle="#16305e";g.fillRect(0,0,W,H);g.strokeStyle="#8fb0dc";g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(W*i/8,0);g.lineTo(W*i/8,H);g.stroke()}for(let i=0;i<=3;i++){g.beginPath();g.moveTo(0,H*i/3);g.lineTo(W,H*i/3);g.stroke()}},w*.97,h*.95,0,0,.022)},x,y,z,a,b,c),
  crt:(w,h,d,m,draw,o={})=>k.G(()=>{k.R(m,.12,w,h,d);k.R("black",.1,w*.8,h*.76,.08,0,h*.04,d/2);k.screen(w*.72,h*.66,0,h*.04,d/2+.045,draw,o);},o.x||0,o.y||0,o.z||0,o.a||0),
  keys:(rows,cols,w,d,x,y,z,m="cream",a=0)=>k.G(()=>{for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)k.R(m,.02,w/cols*.82,.08,d/rows*.8,(c-(cols-1)/2)*w/cols,0,(r-(rows-1)/2)*d/rows)},x,y,z,a),
  dna:(n=22,h=4)=>{const col=["red","blue","yellow","green"],a=[],b=[];for(let i=0;i<=n;i++){const t=i*.6,y=-h/2+h*i/n;a.push([.8*Math.cos(t),y,.8*Math.sin(t)]);b.push([-.8*Math.cos(t),y,-.8*Math.sin(t)])}k.W("#dfe3e8:g",a,.09);k.W("#8a93a3:g",b,.09);for(let i=0;i<=n;i++){const m=a[i].map((v,j)=>(v+b[i][j])/2);k.D(col[i%4],a[i],m,.05);k.D(col[(i+1)%4],m,b[i],.05)}},
  atom:(m,r,x,y,z)=>k.S(m+":g",r,x,y,z),
  lines:(rows,color="#7dff9a")=>(g,W,H)=>{g.fillStyle=color;g.textAlign="left";const s=Math.min(H/(rows.length+1),W/(Math.max(...rows.map(r=>r.length))*.62+1));g.font=`600 ${s*.86}px ui-monospace,Menlo,Consolas,monospace`;rows.forEach((r,i)=>g.fillText(r,s*.6,s*(i+1)))}
 });
 fn(k);
 // join everything that shares a material, so a model of a hundred parts is drawn in a few steps
 root.updateMatrixWorld(true);const by=new Map(),out=new T.Group();
 root.traverse(o=>{if(!o.isMesh)return;let g=o.geometry;if(g.index)g=g.toNonIndexed();g=g.clone();g.applyMatrix4(o.matrixWorld);for(const n of Object.keys(g.attributes))if(!["position","normal","uv"].includes(n))g.deleteAttribute(n);(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(g)});
 for(const[m,g]of by){const o=new T.Mesh(g.length>1?mergeGeometries(g):g[0],m);if(m.transparent)o.renderOrder=2;out.add(o)}
 return out};
