/* Auditoría reproducible: node pruebas/c2116-fuerza.cjs [--csv] */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});
for(const f of ['datos/deportes.js','datos/paises.js','js/fuerza-pais.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const report=run(`(()=>{
 const global=DEPORTES.filter(d=>d.activo===true).map(d=>d.codigo);
 const contextos={A_global:global,B_atletismo_natacion_gimnasia:['atletismo','natacion','gimnasia'],C_colectivos:DEPORTES.filter(d=>d.activo===true&&d.categoria==='equipo').map(d=>d.codigo),D_rugby_y_futbol:['rugby','futbol'],E_rugby:['rugby']};
 return {deportes:DEPORTES,ranking:RTGFuerzaPais.auditar(),contextos:Object.entries(contextos).map(([nombre,codigos])=>({nombre,codigos,ranking:RTGFuerzaPais.auditar(codigos)}))};
})()`);
const close=(a,b)=>assert(Math.abs(a-b)<1e-10,`${a} != ${b}`);
for(const p of report.ranking){assert(p.valido,JSON.stringify(p));for(const k of ['usefulStrength','versatility','specialization','careerStrength'])assert(Number.isFinite(p[k])&&p[k]>=0&&p[k]<=10+1e-10);close(p.specializationGap,p.specialization-p.usefulStrength);close(p.careerStrength,.6*p.usefulStrength+.3*p.versatility+.1*p.specialization);close(p.careerStrength,report.contextos[0].ranking.find(q=>q.codigo===p.codigo).contextStrength);}
// Independently recompute from raw data, including all denominators.
const raw=run('PAISES');
for(const c of report.contextos)for(const p of c.ranking){const ds=report.deportes.filter(d=>c.codigos.includes(d.codigo)&&d.activo);const notas=raw.find(q=>q.codigo===p.codigo).notas;close(p.usefulStrength,ds.reduce((s,d)=>s+notas[d.codigo]*d.tamanoSimulacion,0)/ds.reduce((s,d)=>s+d.tamanoSimulacion,0));const conv=[0,0,2.5,2.5,2.5,6,6,8.5,8.5,10,10];close(p.versatility,ds.reduce((s,d)=>s+conv[notas[d.codigo]],0)/ds.length);const top=ds.map(d=>notas[d.codigo]).sort((a,b)=>b-a).slice(0,3);const w=[60,25,15].slice(0,top.length);close(p.specialization,top.reduce((s,v,i)=>s+v*w[i],0)/w.reduce((a,b)=>a+b,0));}
const edge=run(`(()=>{const p={notas:{atletismo:10,natacion:0,gimnasia:11,remo:null,boxeo:'4'}};const f=c=>RTGFuerzaPais.calcularContextStrength(p,c);const d=DEPORTES.find(d=>d.codigo==='atletismo');const previo=d.activo;d.activo=false;const inactivo=f(['atletismo']);d.activo=previo;return {uno:f(['atletismo']),dos:f(['atletismo','natacion']),vacio:f([]),invalido:f(null),faltas:f(['atletismo','atletismo','noexiste','gimnasia','remo','boxeo','rugby']),inactivo};})()`);
close(edge.uno.contextStrength,10);close(edge.dos.specialization,6/.85);close(edge.dos.usefulStrength,400/70);assert.equal(edge.vacio.contextStrength,0);assert.equal(edge.invalido.valido,false);assert.equal(edge.faltas.contextStrength,10);assert.equal(edge.faltas.incidencias.length,6);assert.equal(edge.inactivo.contextStrength,0);assert.equal(edge.inactivo.incidencias[0].tipo,'deporte_inactivo');
const cols=['codigo','pais','activo','usefulStrength','versatility','specialization','specializationGap','careerStrength'];
const csv=(rows)=>[cols.join(','),...rows.map(r=>cols.map(k=>typeof r[k]==='number'?r[k].toFixed(6):'"'+String(r[k]).replace(/"/g,'""')+'"').join(','))].join('\n');
if(process.argv.includes('--csv'))console.log(csv(report.ranking));else if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));else {console.table(report.ranking.map(r=>Object.fromEntries(cols.map(k=>[k,typeof r[k]==='number'?r[k].toFixed(3):r[k]]))));for(const c of report.contextos){console.log(c.nombre,c.codigos.join(', '));console.table(c.ranking.slice(0,5).concat(c.ranking.filter(r=>r.codigo==='FIJ'&&!c.ranking.slice(0,5).includes(r))).map(r=>({pais:r.pais,contextStrength:r.contextStrength.toFixed(3)})));}console.log('OK: fórmulas independientes, contextos y casos límite.');}
