// Exploring logic, shared by every look. No drawing in here.
window.Tree=(()=>{
 const by=Object.fromEntries(NODES.map(n=>[n.id,n]));
 const real=e=>e.kind!=="myth";
 // links by the invention they start or end at, so nothing has to search the whole list
 const outOf={},into={};for(const e of EDGES){(outOf[e.from]??=[]).push(e);(into[e.to]??=[]).push(e)}
 const before=id=>[...into[id]||[]].sort((a,b)=>by[a.from].year-by[b.from].year);
 const after=id=>[...outOf[id]||[]].sort((a,b)=>by[a.to].year-by[b.to].year);
 // every invention downstream (or upstream) of this one; unproven links never count
 const reach=(id,dir="after")=>{const seen=new Set(),go=i=>((dir==="after"?outOf:into)[i]||[]).forEach(e=>{if(!real(e))return;const j=dir==="after"?e.to:e.from;if(!seen.has(j)){seen.add(j);go(j)}});go(id);return [...seen]};
 // shortest chain of links forward in time from a to b, or null
 const path=(a,b)=>{const q=[[a,[]]],seen=new Set([a]);while(q.length){const[i,p]=q.shift();if(i===b)return p;for(const e of outOf[i]||[])if(real(e)&&!seen.has(e.to)){seen.add(e.to);q.push([e.to,[...p,e]])}}return null};
 const search=t=>{t=t.trim().toLowerCase();return NODES.filter(n=>(n.name+" "+n.who).toLowerCase().includes(t))};
 return{by,before,after,reach,path,search};
})();
