/* Pruebas de redacción: escenarios controlados, no resultados reales. */
const fs=require('fs'),vm=require('vm'),assert=require('assert');
process.chdir(require('path').join(__dirname,'..'));
const ctx=vm.createContext({console,assert,structuredClone});
for(const f of ['datos/paises.js','datos/deportes.js','js/logros.js','js/noticias.js','js/redaccion.js','js/periodico.js']) vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const muestra=vm.runInContext(`
const ejemplos=[];
const ed=(numero=1,anio=1896,ciudad='Atenas',r=[])=>({edicion:numero,anio,ciudad,oros:r.reduce((s,x)=>s+x.oros,0),platas:r.reduce((s,x)=>s+x.platas,0),bronces:r.reduce((s,x)=>s+x.bronces,0),total:r.reduce((s,x)=>s+x.oros+x.platas+x.bronces,0)});
const res=(pais,deporte,color,o,p,b,indice,id=null)=>({pais:PAISES.find(x=>x.codigo===pais),deporte:DEPORTES.find(x=>x.codigo===deporte),color,oros:o,platas:p,bronces:b,fortuna:{indice},...(id?{noticia:{id,titulo:'Previa de prueba',texto:'Contexto de prueba'},historiaFinal:{id,texto:'Desenlace de prueba'}}:{})});
const anteriores=(r,extra={})=>({paises:{[r.pais.codigo]:{oros:5,platas:3,bronces:2,participaciones:8}},deportes:{[r.deporte.codigo]:{oros:6,platas:3,bronces:3}},...extra});
const nuevo=(extra={})=>({paises:{},deportes:{},...extra});
const logro=id=>LOGROS.find(x=>x.id===id);
const validar=p=>{assert(p.noticias.length);assert.equal(p.versionRedaccion,2);for(const n of p.noticias){assert(n.titular.length>4);assert(n.texto.length>15);assert(!/undefined|\\{[a-zA-Z]+\\}|\\bNaN\\b|\\bnull\\b|asignación roja|Logro desbloqueado:|Nuevo logro:/i.test(n.titular+' '+n.texto),n.titular+' '+n.texto);assert.equal(n.fragmentos[0],n.texto);assert(n.plantilla);assert(Number.isInteger(n.resultado.oros));}return p;};
function generar(e,rs,a,rec=[],l=[]){const antes=JSON.stringify([e,rs,a,rec,l]);const p=validar(RTGPeriodico.generar(e,rs,a,rec,l));assert.equal(JSON.stringify([e,rs,a,rec,l]),antes,'La redacción no debe modificar los hechos');return p;}
let r=res('FIJ','atletismo','rojo',1,0,0,4,'amuleto');
let p=generar(ed(1,1896,'Atenas',[r]),[r],nuevo(),[],[logro('medalla_pais_rojo'),logro('oro_pais_rojo')]);
assert.equal(p.noticias.length,1);assert(/amuleto|talismán/i.test(p.noticias[0].titular));assert(/oro/.test(p.noticias[0].texto));assert(p.noticias[0].hechos.primerOro&&p.noticias[0].hechos.primeraMedalla);assert.equal(p.noticias[0].hechos.logros.length,2);ejemplos.push({caso:'Oro rojo, primera medalla y amuleto',...p.noticias[0]});
r=res('SMR','tiro','rojo',0,0,1,3,'prestado');p=generar(ed(2,1900,'París',[r]),[r],nuevo());assert(/prestado|préstamo|rival/i.test(p.noticias[0].texto));assert.equal(p.noticias[0].resultado.bronces,1);ejemplos.push({caso:'Bronce rojo, préstamo de un rival',...p.noticias[0]});
r=res('JPN','judo','azul',2,1,0,2.4,'entrenador');p=generar(ed(18,1972,'Múnich',[r]),[r],anteriores(r));assert.equal(p.noticias[0].enfoque,'narrativa');ejemplos.push({caso:'Entrenador: rendimiento superior',...p.noticias[0]});
r=res('JPN','judo','azul',0,1,0,-2.4,'entrenador');p=generar(ed(19,1976,'Montreal',[r]),[r],anteriores(r));assert.equal(p.noticias[0].enfoque,'narrativa');ejemplos.push({caso:'Entrenador: rendimiento inferior',...p.noticias[0]});
r=res('USA','natacion','azul',8,2,1,3,'promesa');let a=anteriores(r);a.deportes.natacion.recordOros={valor:6};a.deportes.natacion.recordMedallas={valor:10};
p=generar(ed(30,2024,'París',[r]),[r],a,[{tipo:'record_deporte_oros',paisNombre:'Estados Unidos',nombre:'Récord de oros en Natación',valor:8,antiguedadSuperada:12},{tipo:'record_deporte_medallas',paisNombre:'Estados Unidos',nombre:'Récord de medallas en Natación',valor:11,antiguedadSuperada:2}],[logro('superar_record_10'),logro('ocho_oros_natacion')]);
assert.equal(p.noticias.length,1);assert(['recordAntiguo','narrativa'].includes(p.noticias[0].enfoque));assert(/12 apariciones/.test(p.noticias[0].texto));assert(/seis|6/.test(p.noticias[0].texto)&&/8/.test(p.noticias[0].texto)); assert(!/de 10 a 11/.test(p.noticias[0].texto));ejemplos.push({caso:'Doble récord deportivo y logro asociado',...p.noticias[0]});
r=res('ARG','tenis','verde',1,1,0,0.2);a=anteriores(r,{historial:[{anio:1980,edicion:20,resultados:[{paisCodigo:'ARG',deporteCodigo:'tenis',oros:1,platas:0,bronces:0}]},{anio:1984,edicion:21,resultados:[{paisCodigo:'ARG',deporteCodigo:'tenis',oros:0,platas:0,bronces:0}]}]});p=generar(ed(30,2020,'Tokio',[r]),[r],a);assert.equal(p.noticias[0].enfoque,'regresoOro');assert.equal(p.noticias[0].hechos.regreso.anos,40);ejemplos.push({caso:'Oro tras cuarenta años',...p.noticias[0]});
r=res('JPN','judo','azul',1,1,0,0.2);a=anteriores(r,{historial:[{anio:1980,edicion:20,resultados:[{paisCodigo:'JPN',deporteCodigo:'judo',oros:1,platas:0,bronces:0}]},{anio:1984,edicion:21,resultados:[{paisCodigo:'JPN',deporteCodigo:'judo',oros:1,platas:0,bronces:0}]}]});p=generar(ed(22,1988,'Seúl',[r]),[r],a);assert.equal(p.noticias[0].hechos.racha,3);ejemplos.push({caso:'Tercera participación consecutiva con oro',...p.noticias[0]});
r=res('ESP','ciclismo','verde',2,1,0,0.2);p=generar(ed(32,2032,'Brisbane',[r]),[r],anteriores(r),[],[logro('cien_oros')]);assert.equal(p.noticias[0].titular,'Cien veces en lo más alto');ejemplos.push({caso:'Centenario de oros acumulados',...p.noticias[0]});
r=res('FRA','esgrima','azul',3,2,0,0.1,'entrenador');p=generar(ed(5,1912,'Estocolmo',[r]),[r],anteriores(r));assert.equal(p.noticias.length,1);assert.equal(p.noticias[0].enfoque,'narrativa');assert(p.noticias[0].fuentes.includes('narrativa'));
r=res('FRA','esgrima','azul',0,0,0,-3,'maldicion');p=generar(ed(10,1936,'Berlín',[r]),[r],anteriores(r),[],[logro('pais_azul_sin_medalla')]);assert.equal(p.noticias.length,1);assert(/sin (una sola )?medalla|cero|sin metales/.test(p.noticias[0].texto));ejemplos.push({caso:'Favorito sin medalla',...p.noticias[0]});
// Variación persistente: las seis primeras portadas idénticas en hechos no
// comparten titular ni identificador de plantilla, hasta agotar alternativas.
let hist=[], tit=new Set(), ids=new Set();r=res('FIJ','atletismo','rojo',0,0,1,3);for(let i=1;i<=6;i++){let e=ed(i,1896+i*4,'Atenas',[r]);p=generar(e,[r],anteriores(r,{historial:hist}));hist.push({...e,periodico:p});tit.add(p.noticias[0].titular);ids.add(p.noticias[0].plantilla);}assert.equal(tit.size,6);assert.equal(ids.size,6);
// Comprobar todos los ID de tramas disponibles en Carrera y sus direcciones.
let comprobadas=0;const excluidas=new Set(['dron','dopaje','corrupcion','espionaje','clima','jetlag','publico','presion']);
for(const trama of RTGNoticias.catalogo.filter(h=>!excluidas.has(h.id))){assert(RTGRedaccion.recursos.tramas[trama.id],trama.id);for(const i of trama.fase==='previa'?[2.5,-2.5]:[trama.signo*2.5]){const rr=res('FRA','esgrima','verde',i>0?2:0,i>0?1:0,i>0?1:0,i,trama.id);let pp=generar(ed(40,2064,'Sede de prueba',[rr]),[rr],anteriores(rr));assert(pp.noticias[0].fuentes.includes('narrativa'));assert(pp.noticias[0].plantilla.startsWith('trama:'));comprobadas++;}}
// Todos los logros tienen texto propio, y no se pierde el dato aunque un logro
// menor se quede fuera de portada o el logro se combine con otro acontecimiento.
for(const l of LOGROS){assert(RTGRedaccion.recursos.logros[l.id],l.id);const rr=res('FRA','esgrima','verde',1,0,0,0);const pp=generar(ed(40,2064,'Sede de prueba',[rr]),[rr],anteriores(rr),[],[l]);assert(pp.logros.some(x=>x.id===l.id));}
// Regresión solicitada: historia real del catálogo, desenlace neutro y dos marcas jóvenes.
let esp=res('ESP','tenis','verde',2,1,1,0.2,'entrenador');
const contexto={pais:esp.pais,deporte:esp.deporte,nota:9,notaEfectiva:9.5,numeroPruebas:5,resultado:esp};
esp.noticia=RTGNoticias.seleccionarPrevia(contexto,new Set(RTGNoticias.catalogo.filter(h=>h.id!=='entrenador').map(h=>h.id)),()=>0);
assert.equal(esp.noticia.id,'entrenador');esp.historiaFinal=RTGNoticias.seleccionarFinal(contexto,esp.noticia);
const otros=[res('FIJ','atletismo','rojo',0,0,0,0),res('MEX','tiro','amarillo',0,0,0,-1.8),res('AUT','ciclismo','naranja',0,0,1,1.8)];
let rs=[esp,...otros], ee4=ed(3,1904,'San Luis',rs);
let aa4=anteriores(esp,{historial:[{edicion:1,anio:1896,ciudad:'Atenas',total:7,oros:3},{edicion:2,anio:1900,ciudad:'París',total:3,oros:1}]});aa4.deportes.tenis.recordOros={valor:1};aa4.deportes.tenis.recordMedallas={valor:1};
let rec4=[{tipo:'record_deporte_oros',paisNombre:'España',valor:2,antiguedadSuperada:0},{tipo:'record_deporte_medallas',paisNombre:'España',valor:4,antiguedadSuperada:0}];
let pp4=generar(ee4,rs,aa4,rec4);let esp4=pp4.noticias.find(n=>n.paisCodigo==='ESP'), global4=pp4.noticias.find(n=>!n.paisCodigo);
assert(esp4.fuentes.includes('narrativa'));assert(/método|entrenador|preparación/.test(esp4.texto));assert(!/marca|récord/.test(esp4.texto));assert.equal(pp4.records.length,2);assert.equal(pp4.historias[0].previa.id,'entrenador');
assert(/Atenas 1896/.test(global4.texto));assert(/Atletismo y Tiro se quedaron sin medallas/.test(global4.texto));assert(/Austria/.test(global4.texto));assert(!pp4.noticias.some(n=>/No cae una sola referencia/.test(n.texto)));
ejemplos.push({caso:'España: método experimental y dos marcas recientes',...esp4},{caso:'Crónica general con comparación, deportes vacíos y sorpresa',...global4});
// Marcas jóvenes sin otro acontecimiento: no tienen artículo propio.
let solo=res('ESP','tenis','verde',2,1,1,.1);let ppSolo=generar(ee4,[solo,...otros],aa4,rec4);assert(!ppSolo.noticias.some(n=>n.paisCodigo==='ESP'));assert.equal(ppSolo.records.length,2);
// Nada depende de Math.random ni cambia una portada guardada.
Math.random=()=>{throw new Error('El redactor no debe consumir azar del motor');};
let rr=res('JPN','judo','azul',3,1,0,2.4,'generacion');let ee=ed(15,1960,'Roma',[rr]);let aa=anteriores(rr);assert.equal(JSON.stringify(generar(ee,[rr],aa)),JSON.stringify(generar(ee,[rr],aa)));
const recursos=RTGRedaccion.recursos;
const variantes=Object.values(recursos.temas).reduce((s,a)=>s+a.length,0)+Object.values(recursos.tramas).reduce((s,t)=>s+['bien','mal','neutro'].reduce((z,k)=>z+(t[k]?.length||0),0),0)+Object.keys(recursos.logros).length+Object.values(recursos.especiales).reduce((s,a)=>s+a.length,0)+Object.values(recursos.cruces).reduce((s,a)=>s+Object.values(a).reduce((z,t)=>z+t.length,0),0);
console.log('OK: '+comprobadas+' variantes de desenlace probadas, '+LOGROS.length+' logros, '+variantes+' recursos de titular, 6 portadas sin repetir, integración de hechos y selección determinista.');
JSON.stringify({variantes,comprobadas,logros:LOGROS.length,ejemplos});
`,ctx);
const salida=JSON.parse(muestra);
const markdown='# Muestras generadas por C2.0.4\n\nEscenarios controlados de prueba, no resultados de una partida real. Textos producidos por el código, sin reescritura manual.\n\n'+salida.ejemplos.map(n=>`## ${n.caso}\n\n**${n.titular}**\n\n${n.texto}\n\n_${n.pais}${n.deporte?' · '+n.deporte:''} | ${n.resultado.oros} oros, ${n.resultado.platas} platas, ${n.resultado.bronces} bronces_\n`).join('\n');
fs.writeFileSync('MUESTRAS_C2.0.4.md',markdown);
console.log(markdown);
