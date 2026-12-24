// Three models made here from the photographs on their cards, for inventions no museum has published a scan of.
import * as T from "three";
const mat=(color,roughness=.6,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
const put=(g,geo,m,x=0,y=0,z=0,r=[0,0,0])=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(...r);g.add(o);return o};
const rod=(g,a,b,r,m,r2=r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=new T.Mesh(new T.CylinderGeometry(r2,r,A.distanceTo(B),10),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());g.add(o);return o};
const tube=(g,pts,r,m,n=48)=>put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,8),m);
const lathe=(g,pts,m,n=56)=>put(g,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),m);
export const built={
 bulb(){const g=new T.Group(),glass=new T.MeshStandardMaterial({color:"#e9e2cf",roughness:.04,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}),wood=mat("#1f1a17",.35),brass=mat("#a9803f",.32,.9),wire=mat("#5a5149",.4,.8),glow=mat("#3a2a1c",.6,0,{emissive:"#ff9a3c",emissiveIntensity:1.6});
  const globe=[[.34,0],[.35,.5],[.4,.78],[.62,1.06]];for(let a=-.62;a<=1.5;a+=.12)globe.push([.98*Math.cos(a),1.72+.98*Math.sin(a)]);globe.push([.07,2.72],[.05,2.84],[.015,2.92]);
  lathe(g,globe,glass).renderOrder=2;
  lathe(g,[[.0,.75],[.1,.72],[.13,.5],[.15,.2],[.24,0]],glass).renderOrder=1;
  for(const s of[-1,1])tube(g,[[s*.05,.05,0],[s*.06,.7,0],[s*.16,1.02,0]],.014,wire);
  tube(g,[[-.16,1.02,0],[-.27,1.5,0],[-.2,2.0,0],[0,2.18,0],[.2,2.0,0],[.27,1.5,0],[.16,1.02,0]],.017,glow,80);
  lathe(g,[[0,.06],[.36,.06],[.42,0],[.6,-.04],[.64,-.12],[.6,-.2],[.46,-.24],[.44,-.32],[.6,-.36],[.63,-.45],[.58,-.53],[.44,-.58],[.4,-.7],[0,-.7]],wood);
  const th=[];for(let i=0;i<=9;i++)th.push([i%2?.36:.31,-.7-i*.055]);lathe(g,[...th,[.2,-1.24],[0,-1.24]],brass);put(g,new T.CylinderGeometry(.13,.1,.08,24),brass,0,-1.27);return g},
 abacus(){const g=new T.Group(),frame=mat("#c08a3e",.55),dark=mat("#17130f",.28),reds=["#7a3516","#8c4319","#a4601f","#b87a2b"].map(c=>mat(c,.3)),steel=mat("#c9c9c6",.25,.9),W=3,H=4.1,D=.5,t=.16;
  for(const s of[-1,1]){put(g,new T.BoxGeometry(t,H,D),frame,s*W/2,0,0);put(g,new T.BoxGeometry(W+t,t,D),frame,0,s*H/2,0)}
  const bead=new T.SphereGeometry(.17,24,16);bead.scale(.62,1,1);const rows=11,first=[0,0,0,0,0,0,0,1,0,0,0];
  for(let r=0;r<rows;r++){const y=H/2-.36-r*(H-.72)/(rows-1),n=r===7?4:10,bow=x=>.1*(1-(x/(W/2))**2);
   tube(g,[-1,-.5,0,.5,1].map(k=>[k*W/2,y,bow(k*W/2)]),.018,steel,24);
   for(let i=0;i<n;i++){const x=W/2-t/2-.12-i*.212,black=n===4?i===1||i===2:i===4||i===5;put(g,bead,black?dark:reds[(r*7+i*3)%4],x,y,bow(x))}}
  return g},
 pennyfarthing(){const g=new T.Group(),iron=mat("#1c1c1e",.38,.7),rubber=mat("#2b2724",.9),spoke=mat("#6d6d70",.35,.85),hide=mat("#5a3420",.65),R=1.5,r=.62,back=[2.12,r,0],hub=[0,R,0];
  const wheel=(c,q,n)=>{put(g,new T.TorusGeometry(q,.045,10,72),rubber,...c);put(g,new T.TorusGeometry(q-.05,.025,8,72),iron,...c);put(g,new T.CylinderGeometry(.09,.09,.26,20),iron,...c,[Math.PI/2,0,0]);
   for(let i=0;i<n;i++){const a=i/n*2*Math.PI;rod(g,[c[0]+.07*Math.cos(a),c[1]+.07*Math.sin(a),(i%2?1:-1)*.11],[c[0]+(q-.05)*Math.cos(a),c[1]+(q-.05)*Math.sin(a),0],.009,spoke)}};
  wheel(hub,R,28);wheel(back,r,16);
  const top=[.1,2*R+.28,0];for(const s of[-1,1]){rod(g,[0,R,s*.17],[.08,2*R+.12,s*.09],.032,iron);rod(g,[2.12,r,s*.13],[1.78,1.32,s*.03],.026,iron)}
  put(g,new T.BoxGeometry(.13,.1,.26),iron,.08,2*R+.12);rod(g,[.08,2*R+.1,0],[.1,2*R+.48,0],.045,iron);
  tube(g,[[.1,2*R+.24,0],[.6,2*R+.2,0],[1.15,2*R-.18,0],[1.52,2.2,0],[1.78,1.32,0]],.045,iron);
  tube(g,[[.0,2*R+.46,-.62],[.1,2*R+.48,-.3],[.1,2*R+.48,.3],[.0,2*R+.46,.62]],.026,iron);for(const s of[-1,1])rod(g,[.0,2*R+.46,s*.6],[-.03,2*R+.45,s*.84],.045,hide);
  tube(g,[[.2,2*R+.27,0],[.6,2*R+.36,0],[1.02,2*R+.16,0]],.02,iron);
  const seat=put(g,new T.SphereGeometry(.24,28,16),hide,.62,2*R+.44);seat.scale.set(1.35,.26,.8);seat.rotation.z=-.08;put(g,new T.SphereGeometry(.1,20,12),hide,.3,2*R+.48).scale.set(1.5,.5,.8);
  for(const s of[-1,1]){rod(g,[0,R,s*.2],[s*.1,R-s*.36,s*.2],.026,iron);rod(g,[s*.1,R-s*.36,s*.2],[s*.1,R-s*.36,s*.42],.045,rubber)}
  g.children.forEach(o=>o.castShadow=false);return g}
};
