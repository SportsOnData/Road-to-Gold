/* C2.1.56 · Cola conjunta de medallas, oros y platas. Convolución de tres
 * distribuciones empíricas (no sortea ni altera el motor). La nota se registra
 * ANTES de la forma aleatoria de competición, incluso si se omite el país. */
const RTGExtremosEntrenamiento=(()=>{
  const P=52/55; // 10 en plantilla, 8 plazas, prioridad ×2: 94,54545 %.
  const cache=new Map();
  const acumulada=a=>{let s=0;return a.map(v=>s+=v);};
  const cdf=(a,i)=>i<0?0:(a[Math.min(i,a.length-1)]??0);
  function distribucion(d,i,presencia){
    const n=d.tamanoSimulacion,v=i.variabilidad??d.variabilidad,modo=i.modoHistorico?':'+i.modoHistorico:'',key=`${n}:${v}${modo}`,r=i.nota;
    if(!Number.isInteger(r)||r<0||r>10)return null;
    const id=`${key}:${r}:${presencia}`;if(cache.has(id))return cache.get(id);
    const datos=RTGDistribucionesEntrenamiento[key]?.[r];if(!datos)return null;
    const W=n+1,total=datos.reduce((a,x)=>a+x[1],0),m=Array.from({length:W},()=>({w:0,g:Array(W).fill(null)}));
    function agregar(M,G,S,w){const a=m[M],b=a.g[G]??={w:0,s:Array(W).fill(0)};b.s[S]+=w;b.w+=w;a.w+=w;}
    for(const [code,count] of datos)agregar(Math.floor(code/(W*W)),Math.floor(code/W)%W,code%W,count/total*presencia);
    if(presencia<1)agregar(0,0,0,1-presencia);
    for(const a of m){a.gc=acumulada(a.g.map(x=>x?.w??0));a.gs=a.g.flatMap((x,g)=>x?[{...x,g,sc:acumulada(x.s),ss:x.s.flatMap((w,s)=>w?[{s,w}]:[])}]:[]);for(const b of a.gs)a.g[b.g]=b;}
    const out={m,ms:m.flatMap((x,j)=>x.w?[{...x,j}]:[]),mc:acumulada(m.map(x=>x.w))};if(cache.size>=12)cache.delete(cache.keys().next().value);cache.set(id,out);return out;
  }
  // P(resultado lexicográfico < marca), o <= cuando inclusivo. Separamos
  // medallas, oros y platas para no crear una matriz cúbica gigante.
  function inferior(A,B,C,M,G,S,inclusivo){
    let prob=0;
    for(const a of A.ms)for(const b of B.ms){
      const m=M-a.j-b.j;prob+=a.w*b.w*cdf(C.mc,m-1);
      const c=C.m[m];if(!c?.w)continue;
      for(const x of a.gs)for(const y of b.gs){
        const g=G-x.g-y.g;prob+=x.w*y.w*cdf(c.gc,g-1);
        const z=c.g[g];if(!z?.w)continue;
        // Suma de platas de las tres actuaciones con medallas y oros fijados.
        for(const u of x.ss)for(const v of y.ss)prob+=u.w*v.w*cdf(z.sc,S-u.s-v.s-(inclusivo?0:1));
      }
    }
    return Math.max(0,Math.min(1,prob));
  }
  function cola(d,intentos,desastre=false){
    if(intentos.length!==3)return null;
    const ds=intentos.map(i=>distribucion(d,i,desastre?1:P));if(ds.some(x=>!x))return null;
    const M=intentos.reduce((a,i)=>a+i.oros+i.platas+i.bronces,0),G=intentos.reduce((a,i)=>a+i.oros,0),S=intentos.reduce((a,i)=>a+i.platas,0);
    // La cola negativa se mide por programa iniciado, con aparición en los
    // tres drafts; las omisiones voluntarias se comparan con competir de verdad.
    return desastre?inferior(...ds,M,G,S,true)*P**3:Math.max(0,1-inferior(...ds,M,G,S,false));
  }
  return {P,cola};
})();
