(()=>{
'use strict';

/* ================= utilidades ================= */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Math.round(Number(n)||0).toLocaleString('es-CO');
const num=v=>{const n=parseInt(String(v==null?'':v).replace(/[^\d]/g,''),10);return isNaN(n)?0:n};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clone=o=>JSON.parse(JSON.stringify(o));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const safeId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{16,80}$/.test(v);
const imgSrc=v=>typeof v!=='string'||!v?'':(v.startsWith('data:image/')?v:(/^img\/[\w\/.-]+\.(jpe?g|png|webp)$/i.test(v)?v:(safeId(v)?'/_blob/'+v:'')));
const bigSrc=v=>String(v||'').replace(/\.jpg$/,'-g.jpg');
const httpsUrl=u=>typeof u==='string'&&/^https:\/\/[^\s"'<>]+$/i.test(u.trim())?u.trim():'';
const hash=s=>{let h=0;for(const c of String(s)){h=(h*31+c.charCodeAt(0))>>>0}return h};
const byNew=(a,b)=>(b.createdAt||0)-(a.createdAt||0);

const IC={
  pin:'<path d="M12 21s7-6.2 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
  cam:'<path d="M4 8h3l1.500-2h7L17 8h3v11H4V8Z"/><circle cx="12" cy="13.500" r="3.500"/>',
  play:'<path d="M8 5v14l11-7L8 5Z"/>',
  eye:'<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  glasses:'<circle cx="6.500" cy="14" r="3.800"/><circle cx="17.500" cy="14" r="3.800"/><path d="M10.300 13.500c1-.8 2.400-.8 3.400 0M2.700 13 4 7M21.300 13 20 7"/>',
  layers:'<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  screen:'<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M8 20h8M12 16v4"/>',
  contact:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.200"/>',
  split:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M7 16h10"/>'
};
const svgI=(n,sw=1.6)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;

/* ================= datos por defecto ================= */
const DAYS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const INFO={
  mono:{ic:'eye',short:'Una sola graduación en todo el lente.',use:'Corrige una distancia: lejos o cerca. Es la opción para miopía, hipermetropía y astigmatismo, y para gafas de lectura.',ideal:'Quienes necesitan corregir una sola distancia.'},
  bifocal:{ic:'split',short:'Dos zonas: lejos arriba, cerca abajo.',use:'Un segmento inferior para leer y el resto para ver de lejos. La adaptación suele ser rápida, aunque se nota la línea de transición.',ideal:'Presbicia, cuando necesitas ver de lejos y de cerca.'},
  prog:{ic:'layers',short:'Lejos, intermedio y cerca sin líneas.',use:'La graduación cambia de forma gradual, sin línea visible. Da visión natural a todas las distancias y requiere unos días de adaptación.',ideal:'Presbicia con vida activa y quienes quieren una sola gafa para todo.'},
  ocup:{ic:'screen',short:'Pensado para oficina y pantallas.',use:'Amplía la zona de distancia intermedia y cerca para trabajar cómodo frente al computador, con menos esfuerzo de ojos y cuello.',ideal:'Personas con presbicia que pasan horas frente a pantallas o en un escritorio.'},
  contacto:{ic:'contact',short:'Corrección sin montura.',use:'Lentes blandos desechables, tóricos para astigmatismo o multifocales. La optómetra define el tipo, el tiempo de uso y los controles.',ideal:'Quienes buscan libertad para el deporte, la estética o actividades sin gafas.'}
};
const LI=l=>INFO[l.id]||{ic:'eye',short:l.desc||'',use:l.desc||'',ideal:l.ideal||'Según la recomendación de la optómetra.'};
const DEF_S=()=>({
  demo:true,whatsapp:'',phone:'',email:'',address:'',city:'Palmira',mapsUrl:'',
  hours:DAYS.map(d=>({d,o:'',c:'',x:false})),
  social:{instagram:'',facebook:'',tiktok:''},
  story:'Empezamos llevando la salud visual hasta donde estaban las personas. Durante más de una década organizamos brigadas de salud visual en empresas y trabajamos de forma extramural, acompañando a equipos completos en sus propios lugares de trabajo.\n\nEl 15 de agosto de 2026 abrimos nuestro punto físico en Palmira. Es el siguiente paso natural: un espacio propio, elegante y cercano, donde cada persona recibe examen, asesoría y lentes pensados para su vida diaria.',
  video:{asset:'',url:'',local:''},
  pricesNote:'Valores aproximados en pesos colombianos (COP). El precio final depende de la montura, tu fórmula y los tratamientos, y lo confirma la optómetra después de tu examen.',
  lenses:[
    {id:'mono',name:'Monofocal',min:90000,max:260000},
    {id:'bifocal',name:'Bifocal',min:140000,max:340000},
    {id:'prog',name:'Progresivo',min:380000,max:1100000},
    {id:'ocup',name:'Ocupacional',min:240000,max:560000},
    {id:'contacto',name:'Lentes de contacto',min:60000,max:190000}
  ],
  extras:[
    {id:'ar',name:'Antirreflejo',min:40000,max:90000},
    {id:'azul',name:'Filtro de luz azul',min:50000,max:120000},
    {id:'foto',name:'Fotocromático',min:110000,max:260000},
    {id:'poli',name:'Policarbonato (más resistente)',min:40000,max:100000},
    {id:'hi',name:'Alto índice (más delgado)',min:90000,max:260000}
  ],
  team:[]
});
function mergeS(d){
  const b=DEF_S(); if(!d||typeof d!=='object')return b;
  const o=Object.assign(b,d);
  o.social=Object.assign({instagram:'',facebook:'',tiktok:''},d.social||{});
  o.video=Object.assign({asset:'',url:'',local:''},d.video||{});
  const D=DEF_S();
  ['hours','lenses','extras','team'].forEach(k=>{if(!Array.isArray(o[k]))o[k]=D[k]});
  if(o.hours.length!==7)o.hours=D.hours;
  D.lenses.forEach(l=>{if(!o.lenses.some(x=>x.id===l.id))o.lenses.push(l)});
  o.lenses=[...D.lenses.map(l=>o.lenses.find(x=>x.id===l.id)||l),...o.lenses.filter(x=>x&&x.id&&!D.lenses.some(l=>l.id===x.id))];
  return o;
}
const SAMPLE=[
  {id:'s1',name:'Aurelia',supplier:'Proveedor ejemplo',material:'Acetato',category:'Mujer',color:'Carey',price:380000,desc:'Montura de acetato con frente redondeado y acabado brillante.',featured:true,sample:true},
  {id:'s2',name:'Magnus',supplier:'Proveedor ejemplo',material:'Titanio',category:'Hombre',color:'Negro mate',price:620000,desc:'Titanio ultraligero con plaquetas ajustables.',featured:true,sample:true},
  {id:'s3',name:'Selene',supplier:'Proveedor ejemplo',material:'Metal',category:'Mujer',color:'Dorado',price:310000,desc:'Metal fino con aire clásico y varillas delicadas.',sample:true},
  {id:'s4',name:'Orión',supplier:'Proveedor ejemplo',material:'TR-90',category:'Unisex',color:'Gris humo',price:260000,desc:'TR-90 flexible y resistente, ideal para el día a día.',sample:true},
  {id:'s5',name:'Delfina',supplier:'Proveedor ejemplo',material:'Acetato',category:'Mujer',color:'Vino',price:340000,desc:'Forma de ojo de gato con color profundo.',sample:true},
  {id:'s6',name:'Ícaro',supplier:'Proveedor ejemplo',material:'Metal',category:'Hombre',color:'Plata',price:290000,desc:'Estilo aviador en metal, ligero y atemporal.',sample:true},
  {id:'s7',name:'Lumi',supplier:'Proveedor ejemplo',material:'TR-90',category:'Niños',color:'Azul',price:190000,desc:'Flexible e irrompible para los más activos.',sample:true}
];
const CATS=['Todas','Mujer','Hombre','Unisex','Niños'];
const GCATS=['La óptica','Nuestros pacientes','Brigadas'];
const GPH={
  'La óptica':['Fachada y entrada','Sala de exámenes','Vitrina de monturas','Zona de asesoría','Taller de ajuste','Recepción'],
  'Nuestros pacientes':['Entrega de gafas','Pacientes felices','Niños y familias','Asesoría personalizada','Primer par de gafas','Ajuste de montura'],
  'Brigadas':['Brigada en empresa','Jornada de salud visual','Equipo en terreno','Tamizaje visual','Trabajo extramural','Atención a colaboradores']
};

/* ================= estado ================= */
const LSK='hr-optica-v1';
let S=DEF_S(),FR=[],GA=[];
const P={mode:'local',db:null,assets:null,admin:false};
const F={q:'',cat:'Todas',mat:'',col:'',pr:'',sort:'rec'};
const CSEL={};let LASTG={};
const Q={frame:'',lens:'',extras:new Set(),name:'',phone:'',rx:false,notes:''};
let gCat=GCATS[0];

function lsLoad(){try{return JSON.parse(localStorage.getItem(LSK)||'null')}catch(e){return null}}
function lsSave(){
  try{const s=clone(S);s.video.local='';localStorage.setItem(LSK,JSON.stringify({S:s,FR,GA}));return true}
  catch(e){toast('No hay espacio en este navegador. Prueba con fotos más pequeñas.','err');return false}
}
let CAT=[];
const frames=()=>CAT.length?CAT:(FR.length?FR:SAMPLE);
const GEN_ORDER=['Mujer','Hombre','Unisex','Niña','Niño'];
const FAM_C={'Negro':'#1b1a18','Dorado':'#c9a54a','Gris y plateado':'#a3a8ad','Rosado':'#e6a2b4','Café y carey':'#7a4a2a','Azul':'#2f5aa8','Rojo y vino':'#9e2632','Morado':'#7d5aa6','Blanco y crema':'#f3ecdc','Transparente':'#eef3f5','Multicolor':'#c9a54a'};
const PRICES=[['','Todos los precios'],['0-90000','Hasta $90.000'],['90001-130000','$90.000 a $130.000'],['130001-200000','$130.000 a $200.000'],['200001-999999999','Más de $200.000']];
function toFrame(m){
  const name=[m.marca,m.ref].filter(Boolean).join(' ');
  return {id:m.id,name,qname:name+(m.color?' · '+m.color:''),color:m.color||'',fams:Array.isArray(m.familias)?m.familias:[],category:m.genero||'',material:m.material||'',price:Number(m.precio)||0,img:m.foto||'',side:m.lado||'',group:m.grupo||m.id,brand:m.marca||'',ref:m.ref||'',cat:true};
}
function swatch(f){
  const c=f.fams.map(x=>FAM_C[x]).filter(Boolean);
  if(f.fams.includes('Multicolor'))return 'conic-gradient(#9e2632,#c9a54a,#2f5aa8,#1b1a18,#9e2632)';
  if(f.fams.includes('Transparente')&&c.length===1)return 'linear-gradient(135deg,#ffffff 45%,#dfe7ea 45% 55%,#ffffff 55%)';
  return c.length>1?`linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)`:(c[0]||'#ddd');
}
let SITE=false;
async function loadSite(){
  try{
    const r=await fetch('sitio.json',{cache:'no-cache'});if(!r.ok)return;
    const d=await r.json();if(!d||typeof d!=='object')return;
    SITE=true;S=mergeS(d);S.demo=false;renderData();
  }catch(e){}
}
async function loadCatalog(){
  try{
    const r=await fetch('monturas.json',{cache:'no-cache'});if(!r.ok)return;
    const a=(await r.json()).filter(m=>m&&!m.vendida);if(!a.length)return;
    CAT=a.map(toFrame);$('#demoBar').hidden=true;renderFramesAll();
  }catch(e){}
}

/* ================= avisos ================= */
let toastT;
function toast(msg,kind){
  const t=$('#toast');t.textContent=msg;t.className='toast'+(kind==='err'?' err':'');t.hidden=false;
  clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},kind==='err'?6000:2800);
}
function errMsg(e){
  const c=e&&e.code;
  const m={unsupported_type:'Formato no admitido. Usa JPG, PNG o WebP (o MP4/WebM en video).',too_large:'El archivo pesa demasiado (máximo 20 MB).',quota_or_state:'Se agotó el espacio de archivos de la página.',quota_exceeded:'Se alcanzó el límite de datos de la página.',rate_limited:'Demasiadas acciones seguidas. Espera un momento.',invalid_argument:'No se pudo guardar: revisa los datos o tus permisos.',revoked:'Tu sesión perdió acceso. Vuelve a abrir la página.',not_granted:'Tu sesión no tiene permiso para guardar.'};
  return m[c]||(e&&e.message)||'No se pudo completar la acción.';
}

/* ================= persistencia ================= */
async function saveSettings(){
  if(P.mode==='cloud'){const s=clone(S);s.video.local='';await P.db.doc('site/settings').set(s)}
  else lsSave();
  renderData();
}
async function saveFrame(f){
  if(P.mode==='cloud'){await P.db.collection('frames').doc(f.id).set(clone(f))}
  else{const i=FR.findIndex(x=>x.id===f.id);if(i>=0)FR[i]=f;else FR.unshift(f);if(!lsSave())return;renderFramesAll()}
}
async function delFrame(id){
  const f=FR.find(x=>x.id===id);
  if(P.mode==='cloud'){await P.db.collection('frames').doc(id).delete()}
  else{FR=FR.filter(x=>x.id!==id);lsSave();renderFramesAll()}
  dropAsset(f&&f.img);
}
async function saveGal(g){
  if(P.mode==='cloud'){await P.db.collection('gallery').doc(g.id).set(clone(g))}
  else{const i=GA.findIndex(x=>x.id===g.id);if(i>=0)GA[i]=g;else GA.unshift(g);if(!lsSave())return;renderGallery()}
}
async function delGal(id){
  const g=GA.find(x=>x.id===id);
  if(P.mode==='cloud'){await P.db.collection('gallery').doc(id).delete()}
  else{GA=GA.filter(x=>x.id!==id);lsSave();renderGallery()}
  dropAsset(g&&g.img);
}
function dropAsset(id){if(P.mode==='cloud'&&P.assets&&safeId(id)){P.assets.delete(id).catch(()=>{})}}

async function toBlob(file,max,q){
  try{
    const bmp=await createImageBitmap(file);
    const sc=Math.min(1,max/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.width*sc));c.height=Math.max(1,Math.round(bmp.height*sc));
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));
    return b||file;
  }catch(e){return file}
}
async function storeImage(file,max){
  if(!file||!/^image\//.test(file.type))throw new Error('Elige un archivo de imagen (JPG, PNG o WebP).');
  if(P.mode==='cloud'){
    if(!P.assets)throw new Error('Tu sesión no puede subir archivos.');
    const b=await toBlob(file,max||1400,.86);
    const r=await P.assets.upload(b);return r.id;
  }
  const b=await toBlob(file,Math.min(max||1400,900),.78);
  return await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>rej(new Error('No se pudo leer la imagen.'));fr.readAsDataURL(b)});
}

/* ================= dibujo de monturas (cuando no hay foto) ================= */
function glassesSVG(f){
  const h=hash(f.id||f.name);
  const tones=['#b8903a','#1a1814','#6b4a2b','#8f979e','#8a2f3a','#2f4a63'];
  const tone=tones[h%tones.length];
  const kind=h%4;
  let L;
  if(kind===0)L='<circle cx="96" cy="76" r="40"/>';
  else if(kind===1)L='<rect x="54" y="46" width="84" height="60" rx="16"/>';
  else if(kind===2)L='<path d="M52 62Q56 42 100 46Q140 50 138 80Q134 108 96 106Q56 102 52 62Z"/>';
  else L='<path d="M54 54Q96 38 138 54Q142 100 98 108Q56 102 54 54Z"/>';
  const g=`fill="rgba(198,160,74,.12)" stroke="${tone}" stroke-width="5" stroke-linejoin="round"`;
  return `<svg viewBox="0 0 300 150" role="img" aria-label="Ilustración de montura ${esc(f.name)}"><g ${g}>${L}</g><g ${g} transform="translate(300 0) scale(-1 1)">${L}</g><path d="M138 70Q150 58 162 70" fill="none" stroke="${tone}" stroke-width="5" stroke-linecap="round"/><path d="M52 62L20 56Q12 55 12 62L14 92M248 62L280 56Q288 55 288 62L286 92" fill="none" stroke="${tone}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/* ================= monturas ================= */
function initFrames(){
  renderChips(CATS);
  $('#fcats').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;F.cat=b.dataset.cat;$$('#fcats .chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cat===F.cat));renderFrames()});
  let tm;$('#fq').addEventListener('input',e=>{clearTimeout(tm);tm=setTimeout(()=>{F.q=e.target.value;renderFrames()},120)});
  $('#fmat').addEventListener('change',e=>{F.mat=e.target.value;renderFrames()});
  $('#fsort').addEventListener('change',e=>{F.sort=e.target.value;renderFrames()});
  $('#fcol').addEventListener('change',e=>{F.col=e.target.value;renderFrames()});
  $('#fprice').innerHTML=PRICES.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join('');
  $('#fprice').addEventListener('change',e=>{F.pr=e.target.value;renderFrames()});
  $('#fgrid').addEventListener('click',e=>{
    const b=e.target.closest('[data-act]');if(!b)return;
    const cd=b.closest('.card'),id=cd.dataset.id;
    if(b.dataset.act==='sw'){const g=cd.dataset.g;CSEL[g]=b.dataset.v;if(LASTG[g])cd.outerHTML=catCard(LASTG[g]);return}
    if(b.dataset.act==='view')openFrame(id);else pickFrame(id);
  });
}
function renderChips(list){
  const sig=list.join('|');const el=$('#fcats');if(el.dataset.sig===sig)return;el.dataset.sig=sig;
  if(!list.includes(F.cat))F.cat='Todas';
  el.innerHTML=list.map(c=>`<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${c===F.cat}">${esc(c)}</button>`).join('');
}
function fillSelect(el,first,vals,cur){
  const sig=vals.join('|');if(el.dataset.sig===sig)return cur;el.dataset.sig=sig;
  el.innerHTML=`<option value="">${first}</option>`+vals.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
  if(!vals.includes(cur))cur='';el.value=cur;return cur;
}
function renderCatalog(){
  const all=CAT;
  renderChips(['Todas',...GEN_ORDER.filter(g=>all.some(f=>f.category===g))]);
  F.mat=fillSelect($('#fmat'),'Todos los materiales',[...new Set(all.map(f=>f.material).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')),F.mat);
  F.col=fillSelect($('#fcol'),'Todos los colores',Object.keys(FAM_C).filter(c=>all.some(f=>f.fams.includes(c))),F.col);
  $('#fcol').hidden=false;$('#fprice').hidden=false;
  const q=norm(F.q),[pa,pb]=F.pr?F.pr.split('-').map(Number):[0,0];
  let list=all.filter(f=>(F.cat==='Todas'||f.category===F.cat)&&(!F.mat||f.material===F.mat)&&(!F.col||f.fams.includes(F.col))&&(!F.pr||(f.price>=pa&&f.price<=pb))&&(!q||norm([f.name,f.color,f.material,f.category,f.fams.join(' ')].join(' ')).includes(q)));
  if(F.sort==='asc')list.sort((a,b)=>(a.price||1e12)-(b.price||1e12));
  else if(F.sort==='desc')list.sort((a,b)=>(b.price||0)-(a.price||0));
  else if(F.sort==='az')list.sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true}));
  const groups=new Map();list.forEach(f=>{if(!groups.has(f.group))groups.set(f.group,[]);groups.get(f.group).push(f)});
  LASTG=Object.fromEntries(groups);
  const n=groups.size;
  $('#fcount').textContent=n?`${n} ${n===1?'modelo':'modelos'}${list.length>n?` · ${list.length} opciones de color`:''}`:'';
  $('#fgrid').innerHTML=n?[...groups.values()].map(catCard).join(''):'<div class="empty">No encontramos monturas con esos filtros. Prueba con otra búsqueda o escríbenos.</div>';
}
function catCard(vs){
  const v=vs.find(x=>x.id===CSEL[vs[0].group])||vs[0];
  return `<article class="card" data-id="${esc(v.id)}" data-g="${esc(v.group)}">
    <button class="ph ph2" type="button" data-act="view" aria-label="Ver detalle de ${esc(v.qname)}"><img src="${esc(imgSrc(v.img))}" alt="Montura ${esc(v.qname)}, vista de frente" loading="lazy">${v.side?`<img class="side" src="${esc(imgSrc(v.side))}" alt="" aria-hidden="true" loading="lazy">`:''}</button>
    <div class="cb"><h3>${esc(v.name)}</h3><p class="ccol">${esc(v.color||'')}</p>
      ${vs.length>1?`<div class="sws" role="group" aria-label="Colores disponibles">${vs.map(s=>`<button type="button" class="sw" data-act="sw" data-v="${esc(s.id)}" aria-pressed="${s===v}" aria-label="Color ${esc(s.color)}" title="${esc(s.color)}" style="--c:${swatch(s)}"></button>`).join('')}</div>`:''}
      <dl class="meta"><div><dt>Material</dt><dd>${esc(v.material||'—')}</dd></div><div><dt>Para</dt><dd>${esc(v.category||'—')}</dd></div></dl>
      <div class="cfoot"><span class="price">${v.price?money(v.price):'Consultar'}</span><button class="btn btn-ink sm" type="button" data-act="quote">Cotizar</button></div>
    </div></article>`;
}
function renderFrames(){
  if(CAT.length)return renderCatalog();
  $('#fcol').hidden=true;$('#fprice').hidden=true;renderChips(CATS);
  const all=frames();
  const mats=[...new Set(all.map(f=>f.material).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
  const ms=$('#fmat');const sig=mats.join('|');
  if(ms.dataset.sig!==sig){ms.dataset.sig=sig;ms.innerHTML='<option value="">Todos los materiales</option>'+mats.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('');if(!mats.includes(F.mat))F.mat='';ms.value=F.mat}
  const q=norm(F.q);
  let list=all.filter(f=>(F.cat==='Todas'||f.category===F.cat)&&(!F.mat||f.material===F.mat)&&(!q||norm([f.name,f.color,f.supplier,f.material,f.desc].join(' ')).includes(q)));
  if(F.sort==='asc')list.sort((a,b)=>(a.price||1e12)-(b.price||1e12));
  else if(F.sort==='desc')list.sort((a,b)=>(b.price||0)-(a.price||0));
  else if(F.sort==='az')list.sort((a,b)=>String(a.name).localeCompare(String(b.name),'es'));
  else list.sort((a,b)=>(b.featured?1:0)-(a.featured?1:0));
  $('#fcount').textContent=list.length?`${list.length} ${list.length===1?'montura':'monturas'}`:'';
  $('#fgrid').innerHTML=list.length?list.map(card).join(''):'<div class="empty">No encontramos monturas con esos filtros. Prueba con otra búsqueda o escríbenos.</div>';
}
function card(f){
  const src=imgSrc(f.img);
  return `<article class="card${f.soldOut?' sold':''}" data-id="${esc(f.id)}">
    <button class="ph" type="button" data-act="view" aria-label="Ver detalle de ${esc(f.name)}">${src?`<img src="${esc(src)}" alt="Montura ${esc(f.name)}" loading="lazy">`:glassesSVG(f)}${f.sample?'<span class="tag tag-s">Ejemplo</span>':(f.featured?'<span class="tag">Destacada</span>':'')}${f.soldOut?'<span class="tag tag-o">Agotada</span>':''}</button>
    <div class="cb"><h3>${esc(f.name)}</h3>
      <dl class="meta"><div><dt>Material</dt><dd>${esc(f.material||'—')}</dd></div><div><dt>Proveedor</dt><dd>${esc(f.supplier||'—')}</dd></div></dl>
      <div class="cfoot"><span class="price">${f.price?money(f.price):'Consultar'}</span><button class="btn btn-ink sm" type="button" data-act="quote"${f.soldOut?' disabled':''}>Cotizar</button></div>
    </div></article>`;
}
function openCatFrame(f){
  const vs=CAT.filter(x=>x.group===f.group);
  openModal(`<div class="m-img m-cat"><img id="mBig" src="${esc(bigSrc(imgSrc(f.img)))}" alt="Montura ${esc(f.qname)}">
    ${f.side?`<div class="m-th" role="group" aria-label="Vistas"><button type="button" data-src="${esc(bigSrc(imgSrc(f.img)))}" aria-pressed="true" aria-label="Ver de frente"><img src="${esc(imgSrc(f.img))}" alt=""></button><button type="button" data-src="${esc(bigSrc(imgSrc(f.side)))}" aria-pressed="false" aria-label="Ver de lado"><img src="${esc(imgSrc(f.side))}" alt=""></button></div>`:''}</div>
    <div class="m-body"><p class="eyebrow">${esc(f.category?'Montura · '+f.category:'Montura')}</p><h3>${esc(f.name)}</h3>
    <dl class="meta"><div><dt>Marca</dt><dd>${esc(f.brand||'—')}</dd></div><div><dt>Referencia</dt><dd>${esc(f.ref||'—')}</dd></div><div><dt>Color</dt><dd>${esc(f.color||'—')}</dd></div><div><dt>Material</dt><dd>${esc(f.material||'—')}</dd></div><div><dt>Precio</dt><dd>${f.price?money(f.price):'Consultar'}</dd></div></dl>
    ${vs.length>1?`<div><p class="m-lbl">Otros colores de este modelo</p><div class="sws">${vs.map(s=>`<button type="button" class="sw" data-mv="${esc(s.id)}" aria-pressed="${s===f}" aria-label="Color ${esc(s.color)}" title="${esc(s.color)}" style="--c:${swatch(s)}"></button>`).join('')}</div></div>`:''}
    <p>El lente lo define la recomendación de la optómetra. Precio de montura de referencia; confírmalo con nosotros.</p>
    <button class="btn btn-gold" type="button" id="mQuote">Cotizar con esta montura</button></div>`,'');
  $$('.m-th button').forEach(b=>b.addEventListener('click',()=>{$('#mBig').src=b.dataset.src;$$('.m-th button').forEach(x=>x.setAttribute('aria-pressed',x===b))}));
  $$('[data-mv]').forEach(b=>b.addEventListener('click',()=>{const o=CAT.find(x=>x.id===b.dataset.mv);if(o&&o!==f)openCatFrame(o)}));
  $('#mQuote').addEventListener('click',()=>{closeModal();pickFrame(f.id)});
}
function openFrame(id){
  const f=frames().find(x=>x.id===id);if(!f)return;
  if(f.cat)return openCatFrame(f);
  const src=imgSrc(f.img);
  openModal(`<div class="m-img">${src?`<img src="${esc(src)}" alt="Montura ${esc(f.name)}">`:glassesSVG(f)}</div>
    <div class="m-body"><p class="eyebrow">${esc(f.category||'Montura')}</p><h3>${esc(f.name)}</h3>
    <p>${esc(f.desc||'Consulta disponibilidad y colores con nosotros.')}</p>
    <dl class="meta"><div><dt>Material</dt><dd>${esc(f.material||'—')}</dd></div><div><dt>Proveedor</dt><dd>${esc(f.supplier||'—')}</dd></div><div><dt>Color</dt><dd>${esc(f.color||'—')}</dd></div><div><dt>Precio</dt><dd>${f.price?money(f.price):'Consultar'}</dd></div></dl>
    <button class="btn btn-gold" type="button" id="mQuote"${f.soldOut?' disabled':''}>${f.soldOut?'Agotada':'Cotizar con esta montura'}</button></div>`,'');
  const b=$('#mQuote');if(b)b.addEventListener('click',()=>{closeModal();pickFrame(id)});
}
function pickFrame(id){
  Q.frame=id;renderQuoteOptions();renderQuoteSummary();
  $('#cotizar').scrollIntoView({behavior:reduce?'auto':'smooth'});
}

/* ================= modal / lightbox ================= */
let lastFocus=null;
function openModal(html,cls){
  lastFocus=document.activeElement;
  const m=$('#modal'),i=$('#mIn');i.className='m-in'+(cls?' '+cls:'');
  i.innerHTML='<button class="m-x" type="button" aria-label="Cerrar">×</button>'+html;
  m.hidden=false;document.body.style.overflow='hidden';
  $('.m-x',i).focus();
}
function closeModal(){
  $('#modal').hidden=true;$('#mIn').innerHTML='';document.body.style.overflow='';
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
function initModal(){
  $('#modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('.m-x'))closeModal()});
  addEventListener('keydown',e=>{
    if($('#modal').hidden)return;
    if(e.key==='Escape')closeModal();
    if($('#mIn').classList.contains('lb')){if(e.key==='ArrowRight')lbStep(1);if(e.key==='ArrowLeft')lbStep(-1)}
  });
}
let lbList=[],lbI=0;
function lbShow(){
  const g=lbList[lbI];const i=$('#mIn');
  i.innerHTML=`<button class="m-x" type="button" aria-label="Cerrar">×</button><img src="${esc(imgSrc(g.img))}" alt="${esc(g.caption||'Foto de la galería')}"><p class="lb-cap">${esc(g.caption||'')}</p>${lbList.length>1?'<button class="nav-b prev" type="button" aria-label="Anterior">‹</button><button class="nav-b next" type="button" aria-label="Siguiente">›</button>':''}`;
  const p=$('.prev',i),n=$('.next',i);if(p)p.onclick=()=>lbStep(-1);if(n)n.onclick=()=>lbStep(1);
}
function lbStep(d){lbI=(lbI+d+lbList.length)%lbList.length;lbShow()}

/* ================= tipos de lente y precios ================= */
const range=l=>{const a=l.min||0,b=l.max||0;if(!a&&!b)return 'Consultar';if(a&&b&&a!==b)return `${money(a)} – ${money(b)}`;return money(a||b)};
function renderLenses(){
  $('#lensGrid').innerHTML=S.lenses.map(l=>{const i=LI(l);return `<article class="lc"><div class="ic">${svgI(i.ic)}</div><h3>${esc(l.name)}</h3><p>${esc(i.use)}</p><p class="ideal"><b>Ideal para:</b> ${esc(i.ideal)}</p><div class="pr"><small>Rango de precio</small><strong>${range(l)}</strong></div></article>`}).join('')
   +`<article class="ext" style="grid-column:1/-1"><h3>Adicionales para tus lentes</h3><p class="note" style="margin-top:6px">Se suman al precio del lente según lo que recomiende la optómetra.</p><ul>${S.extras.map(x=>`<li><b style="font-weight:400">${esc(x.name)}</b><span>${range(x)}</span></li>`).join('')}</ul></article>`;
  $('#pricesNote').textContent=S.pricesNote||'';
}

/* ================= cotizador ================= */
function renderQuoteOptions(){
  const sel=$('#qFrame');const fr=frames().filter(f=>!f.soldOut);
  if(Q.frame&&Q.frame!=='own'&&!fr.some(f=>f.id===Q.frame))Q.frame='';
  sel.innerHTML=`<option value="">Aún no elijo, quiero asesoría</option><option value="own">Traigo mi propia montura</option>`+fr.map(f=>`<option value="${esc(f.id)}">${esc(f.qname||f.name)} · ${f.price?money(f.price):'consultar precio'}</option>`).join('');
  sel.value=Q.frame;
  $('#qLens').innerHTML=S.lenses.map(l=>`<label class="${Q.lens===l.id?'on':''}"><input type="radio" name="qlens" value="${l.id}"${Q.lens===l.id?' checked':''}><b>${esc(l.name)}</b><small>${esc(LI(l).short)}</small><em>${range(l)}</em></label>`).join('')
   +`<label class="${Q.lens==='asesoria'?'on':''}"><input type="radio" name="qlens" value="asesoria"${Q.lens==='asesoria'?' checked':''}><b>No estoy segura(o)</b><small>Prefiero que me oriente la optómetra.</small><em>Sin costo</em></label>`;
  $('#qExtras').innerHTML=S.extras.map(x=>`<label class="${Q.extras.has(x.id)?'on':''}"><span>${esc(x.name)}</span><em>${range(x)}</em><input type="checkbox" value="${esc(x.id)}"${Q.extras.has(x.id)?' checked':''}></label>`).join('');
}
function calc(){
  const lines=[];let mn=0,mx=0,pending=false;
  const f=Q.frame&&Q.frame!=='own'?frames().find(x=>x.id===Q.frame):null;
  if(f){if(f.price){lines.push([`Montura ${f.qname||f.name}`,f.price,f.price]);mn+=f.price;mx+=f.price}else pending=true}
  const l=S.lenses.find(x=>x.id===Q.lens);
  if(l){if(l.min||l.max){const a=l.min||l.max,b=l.max||l.min;lines.push([l.name,a,b]);mn+=a;mx+=b}else pending=true}
  if(l&&l.id!=='contacto'){S.extras.forEach(x=>{if(Q.extras.has(x.id)){if(x.min||x.max){const a=x.min||x.max,b=x.max||x.min;lines.push([x.name,a,b]);mn+=a;mx+=b}else pending=true}})}
  return {lines,mn,mx,pending,f,l};
}
const totalText=c=>c.mn===c.mx?money(c.mn):`Entre ${money(c.mn)} y ${money(c.mx)}`;
const waNumber=()=>{let d=String(S.whatsapp||'').replace(/\D/g,'');if(d.length===10&&d[0]==='3')d='57'+d;return d.length>=11?d:''};
function quoteMsg(c){
  const L=[`Hola, soy ${Q.name.trim()||'(mi nombre)'} y quiero una cotización en HR Visión Empresarial Óptica.`];
  if(Q.frame==='own')L.push('Montura: traigo la mía.');else if(c.f)L.push(`Montura: ${c.f.qname||c.f.name}${c.f.price?' ('+money(c.f.price)+')':''}.`);else L.push('Montura: aún no la elijo.');
  if(Q.lens==='asesoria')L.push('Lente: necesito asesoría de la optómetra.');else if(c.l)L.push(`Lente: ${c.l.name}.`);
  const ex=c.l&&c.l.id!=='contacto'?S.extras.filter(x=>Q.extras.has(x.id)).map(x=>x.name):[];
  if(ex.length)L.push('Adicionales: '+ex.join(', ')+'.');
  if(c.lines.length)L.push('Estimado orientativo: '+totalText(c)+'.');
  L.push(Q.rx?'Tengo fórmula vigente.':'Aún no tengo fórmula vigente.');
  if(Q.notes.trim())L.push('Notas: '+Q.notes.trim());
  if(Q.phone.trim())L.push('Mi número: '+Q.phone.trim());
  return L.join('\n');
}
function renderQuoteSummary(){
  const c=calc();
  $('#qExtrasBox').hidden=!Q.lens||Q.lens==='contacto'||Q.lens==='asesoria';
  $$('#qLens label').forEach(l=>l.classList.toggle('on',$('input',l).value===Q.lens));
  $$('#qExtras label').forEach(l=>l.classList.toggle('on',Q.extras.has($('input',l).value)));
  $('#qHint').textContent=Q.frame==='own'?'Revisaremos tu montura para confirmar que se pueda usar con el lente elegido.':(c.f&&!c.f.price?'Esta montura no tiene precio publicado: te lo confirmamos al cotizar.':'');
  $('#qSum').innerHTML=c.lines.length
    ?`<ul class="sum-l">${c.lines.map(l=>`<li><span>${esc(l[0])}</span><span>${l[1]===l[2]?money(l[1]):money(l[1])+' – '+money(l[2])}</span></li>`).join('')}</ul><div class="sum-t"><small>Total estimado</small><strong>${totalText(c)}</strong></div>${c.pending?'<p class="sum-e">Algún valor se confirma al cotizar.</p>':''}`
    :'<p class="sum-e">Elige una montura y un tipo de lente para ver tu rango de precio.</p>';
  const m=quoteMsg(c);$('#qMsg').textContent=m;
  const n=waNumber(),wa=$('#qWa');
  if(n){wa.href=`https://wa.me/${n}?text=${encodeURIComponent(m)}`;wa.removeAttribute('aria-disabled');$('#qWaHint').textContent=''}
  else{wa.href='#cotizar';wa.setAttribute('aria-disabled','true');$('#qWaHint').textContent='Pronto podrás enviarla por WhatsApp. Mientras tanto, copia tu solicitud y envíanosla.'}
  const pill=$('#qPill');
  if(c.lines.length){pill.hidden=false;$('#qPillTxt').textContent=totalText(c)}else pill.hidden=true;
}
function initQuote(){
  $('#qFrame').addEventListener('change',e=>{Q.frame=e.target.value;renderQuoteSummary()});
  $('#qLens').addEventListener('change',e=>{if(e.target.name==='qlens'){Q.lens=e.target.value;renderQuoteSummary()}});
  $('#qExtras').addEventListener('change',e=>{const v=e.target.value;if(e.target.checked)Q.extras.add(v);else Q.extras.delete(v);renderQuoteSummary()});
  $('#qName').addEventListener('input',e=>{Q.name=e.target.value;renderQuoteSummary()});
  $('#qPhone').addEventListener('input',e=>{Q.phone=e.target.value;renderQuoteSummary()});
  $('#qRx').addEventListener('change',e=>{Q.rx=e.target.checked;renderQuoteSummary()});
  $('#qNotes').addEventListener('input',e=>{Q.notes=e.target.value;renderQuoteSummary()});
  $('#qForm').addEventListener('submit',e=>e.preventDefault());
  $('#qWa').addEventListener('click',e=>{if(!waNumber())e.preventDefault()});
  $('#qCopy').addEventListener('click',async()=>{
    const t=$('#qMsg').textContent;
    try{await navigator.clipboard.writeText(t);toast('Solicitud copiada. Pégala en WhatsApp o donde prefieras.')}
    catch(e){$('.q-prev').open=true;toast('Selecciona y copia el mensaje que aparece abajo.')}
  });
  $('#qPill').addEventListener('click',()=>$('#cotizar').scrollIntoView({behavior:reduce?'auto':'smooth'}));
}

/* ================= esquema del ojo ================= */
function eyeSVG(o){
  const C=o.light?{ray:'#a67f26',ray2:'#1b1812',out:'rgba(27,24,18,.5)',fill:'rgba(27,24,18,.03)',ret:'#8d6c24',lf:'rgba(166,127,38,.2)',ls:'rgba(27,24,18,.65)',glow:'rgba(166,127,38,.3)'}:{ray:'#ecd18a',ray2:'#ffffff',out:'rgba(255,255,255,.4)',fill:'rgba(255,255,255,.03)',ret:'#c6a04a',lf:'rgba(198,160,74,.2)',ls:'rgba(255,255,255,.6)',glow:'rgba(236,209,138,.28)'};
  const R=o.retina||498, fx=o.fx, fx2=o.fx2, lens=o.lens||null, near=!!o.near, cor=!!o.cor;
  const cx=(160+R)/2, rx=(R-160)/2, cy=130, LX=195, SX=110;
  const offs=[-56,-28,0,28,56];
  const line=(pts,col,w,dash)=>`<polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}"${dash?' stroke-dasharray="4 4"':''} stroke-linecap="round" stroke-linejoin="round"/>`;
  const yAt=(d,f,x)=>cy+d*(1-(x-LX)/(f-LX));
  let rays='',marks='';
  const set=(f,col,dl)=>{
    let s='';
    (dl||offs).forEach(d=>{
      const p0=near?[40,cy]:[30,cy+d];
      if(!cor){
        const pts=[p0,[LX,cy+d],[R,yAt(d,f,R)]];
        s+=line(pts,col,1.6);
        if(f>R)s+=line([[R,yAt(d,f,R)],[f,cy]],col,1,true);
      }else{
        const k=lens==='concave'?1.22:(lens==='convex'?(near?.62:.8):1);
        const y1=near?cy+d*(SX-40)/(LX-40):cy+d;
        const p=[p0,[SX,y1],[LX,cy+(near?d*k:d*k)],[R,cy]];
        s+=line(p,col,1.6);
      }
    });
    return s;
  };
  if(fx2){rays+=set(fx,C.ray,[-56,-28,0,28,56]);rays+=set(fx2,C.ray2,[-42,-14,14,42]);}
  else rays+=set(cor?R:fx,C.ray);
  const f1=cor?R:fx;
  if(cor){marks+=`<circle cx="${R}" cy="${cy}" r="12" fill="${C.glow}"/><circle cx="${R}" cy="${cy}" r="5" fill="${C.ray}"/>`}
  else if(f1<=R)marks+=`<circle cx="${f1}" cy="${cy}" r="5" fill="${C.ray}"/><text x="${f1}" y="${cy-12}" text-anchor="middle" font-size="12" fill="${C.ray}">foco</text>`;
  else marks+=`<circle cx="${f1}" cy="${cy}" r="5" fill="none" stroke="${C.ray}" stroke-dasharray="3 3"/><text x="${Math.min(f1,540)}" y="${cy-12}" text-anchor="middle" font-size="12" fill="${C.ray}">foco</text>`;
  if(fx2&&!cor)marks+=`<circle cx="${fx2}" cy="${cy}" r="5" fill="none" stroke="${C.ray2}" stroke-dasharray="3 3"/>`;
  let sp='';
  if(cor&&lens){
    if(lens==='concave')sp=`<path d="M98 82L122 82Q110 130 122 178L98 178Q110 130 98 82Z" fill="rgba(236,209,138,.18)" stroke="${C.ray}" stroke-width="2"/>`;
    else sp=`<path d="M110 82Q134 130 110 178Q86 130 110 82Z" fill="rgba(236,209,138,.18)" stroke="${C.ray}" stroke-width="2"/>${lens==='cyl'?'<path d="M96 110H124M94 130H126M96 150H124" stroke="${C.ray}" stroke-width="1" opacity=".7"/>':''}`;
  }
  const a=34,ang=Math.PI*.2;
  const rx1=cx+rx*Math.cos(ang),ry1=cy-100*Math.sin(ang),ry2=cy+100*Math.sin(ang);
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="100" fill="${C.fill}" stroke="${C.out}" stroke-width="1.5"/>
  <path d="M${rx1.toFixed(1)} ${ry1.toFixed(1)}A${rx} 100 0 0 1 ${rx1.toFixed(1)} ${ry2.toFixed(1)}" fill="none" stroke="${C.ret}" stroke-width="6" stroke-linecap="round"/>
  <path d="M${LX} 94Q${LX+11} 130 ${LX} ${166}Q${LX-11} 130 ${LX} 94Z" fill="${C.lf}" stroke="${C.ls}" stroke-width="1.5"/>
  ${rays}${sp}${marks}
  <text x="${rx1.toFixed(0)}" y="${(ry1-10).toFixed(0)}" text-anchor="end" font-size="12" fill="${C.ret}">retina</text>`;
}

/* ================= defectos ================= */
const DEF=[
  {id:'miopia',name:'Miopía',tag:'Lo cercano se ve bien; lo lejano, borroso.',
   what:'El ojo es algo más largo de lo normal o la córnea está muy curva, y la luz se enfoca antes de llegar a la retina. Se corrige con un lente negativo (cóncavo) que retrasa el foco hasta el lugar correcto.',
   feel:['Cuesta ver el tablero, letreros o la televisión','Entrecierras los ojos para enfocar','Dolor de cabeza o cansancio al ver de lejos','Más dificultad para conducir de noche'],
   rec:[['mono','Visión nítida de lejos en una sola graduación.'],['prog','Si además aparece presbicia después de los 40.'],['contacto','Libertad para deporte y actividades sin gafas.']],
   sim:{far:6,near:0},eye:{fx:408,lens:'concave'},cap:'El foco cae antes de la retina; el lente cóncavo lo lleva hasta ella.'},
  {id:'hipermetropia',name:'Hipermetropía',tag:'Cuesta enfocar de cerca y el esfuerzo cansa.',
   what:'El ojo es algo más corto de lo normal y el foco cae detrás de la retina. Los jóvenes lo compensan enfocando con esfuerzo, por eso aparece la fatiga. Se corrige con un lente positivo (convexo).',
   feel:['Visión borrosa al leer o usar el celular','Dolor de cabeza y ojos cansados al final del día','Tensión al hacer tareas de cerca','En niños, dificultad para leer o concentrarse'],
   rec:[['mono','Alivia el esfuerzo de enfoque, de cerca o permanente.'],['ocup','Cómoda para quienes trabajan en pantalla muchas horas.'],['contacto','Una opción sin montura si la optómetra lo aprueba.']],
   sim:{far:1.4,near:5},eye:{fx:548,lens:'convex'},cap:'El foco cae detrás de la retina; el lente convexo lo adelanta hasta ella.'},
  {id:'astigmatismo',name:'Astigmatismo',tag:'La imagen se ve deformada o con sombra a toda distancia.',
   what:'La córnea o el cristalino tienen una curvatura irregular, más parecida a un balón de rugby que a una pelota. La luz se enfoca en dos puntos distintos. Se corrige con un lente cilíndrico, que se incorpora a la graduación.',
   feel:['Visión borrosa o con “sombra” de lejos y de cerca','Letras que parecen alargadas o dobles','Fatiga y dolor de cabeza','Dificultad con luces de noche'],
   rec:[['mono','Con componente cilíndrico en la fórmula.'],['prog','Si el astigmatismo se acompaña de presbicia.'],['contacto','Existen lentes de contacto tóricos para astigmatismo.']],
   sim:{astig:4.5},eye:{fx:420,fx2:532,lens:'cyl'},cap:'La luz se enfoca en dos puntos; el lente cilíndrico los junta sobre la retina.'},
  {id:'presbicia',name:'Presbicia',tag:'“Vista cansada”: lo cercano se aleja con la edad.',
   what:'Con los años, el cristalino pierde flexibilidad y ya no enfoca bien de cerca. Empieza hacia los 40 y le pasa a todo el mundo. Se corrige con lentes para cerca o con lentes que combinan varias distancias.',
   feel:['Alejas el celular o el menú para leer','Necesitas más luz para ver de cerca','Cansancio al usar el computador','Dificultad al cambiar de lejos a cerca'],
   rec:[['mono','Gafas de lectura, solo para ver de cerca.'],['bifocal','Lejos arriba y cerca abajo en un mismo lente.'],['prog','Todas las distancias sin líneas visibles.'],['ocup','La mejor aliada si trabajas frente a pantallas.']],
   sim:{far:0,near:6},eye:{fx:548,lens:'convex',near:true},cap:'De cerca, el foco cae detrás de la retina; el lente de lectura lo corrige.'}
];
let dCur=0,dCor=false,dK=.6;
function initDefects(){
  $('#dTabs').innerHTML=DEF.map((d,i)=>`<button type="button" role="tab" aria-selected="${i===0}" data-i="${i}"><b>${d.name}</b><small>${esc(d.tag)}</small></button>`).join('');
  $('#dTabs').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;dCur=+b.dataset.i;$$('#dTabs button').forEach(x=>x.setAttribute('aria-selected',x===b));renderDefect()});
  $('#dToggle').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;dCor=b.dataset.c==='1';$$('#dToggle button').forEach(x=>x.setAttribute('aria-pressed',x===b));applySim();drawDefEye()});
  $('#dSlider').addEventListener('input',e=>{dK=e.target.value/100;applySim()});
  renderDefect();
}
function renderDefect(){
  const d=DEF[dCur];
  $('#dName').textContent=d.name;$('#dTag').textContent=d.tag;$('#dWhat').textContent=d.what;
  $('#dFeel').innerHTML=d.feel.map(x=>`<li>${esc(x)}</li>`).join('');
  renderDefPrices();applySim();drawDefEye();
}
function renderDefPrices(){
  const d=DEF[dCur];
  $('#dLens').innerHTML=d.rec.map(([id,why])=>{const l=S.lenses.find(x=>x.id===id);return l?`<li><b>${esc(l.name)} <span>${range(l)}</span></b><small>${esc(why)}</small></li>`:''}).join('');
}
function applySim(){
  const d=DEF[dCur],far=$('#scFar'),near=$('#scNear');
  $('#dSliderLbl').textContent=dK<.4?'Leve':(dK<.75?'Moderada':'Alta');
  if(dCor){far.style.filter=near.style.filter='none';return}
  if(d.sim.astig){$('#astigB').setAttribute('stdDeviation',(d.sim.astig*dK).toFixed(2)+' 0');far.style.filter=near.style.filter='url(#astigF)'}
  else{far.style.filter=`blur(${(d.sim.far*dK).toFixed(1)}px)`;near.style.filter=`blur(${(d.sim.near*dK).toFixed(1)}px)`}
}
function drawDefEye(){
  const d=DEF[dCur];
  $('#dEye').innerHTML=eyeSVG({fx:d.eye.fx,fx2:d.eye.fx2,lens:d.eye.lens,near:d.eye.near,cor:dCor});
  $('#eyeCap').textContent=dCor?'Con el lente, la luz se enfoca justo sobre la retina.':d.cap;
  $('#dEye').setAttribute('aria-label','Esquema del ojo con '+d.name.toLowerCase()+(dCor?', corregida':', sin corregir'));
}

/* ================= examen ================= */
const STEPS=[
  {t:'Conversación inicial',p:'La optómetra te pregunta por tus síntomas, tus antecedentes de salud, tu trabajo y cuántas horas pasas frente a pantallas. Esa información orienta todo el examen.',f:'Tú solo cuentas cómo ves y cómo vives.',
   svg:'<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M18 26h56a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H44l-14 12V64h-12a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6Z"/><path d="M50 78h34a6 6 0 0 0 6-6V50" opacity=".5"/><path d="M30 40h40M30 50h26" stroke-linecap="round"/></g>'},
  {t:'Medición computarizada',p:'Apoyas el rostro en el equipo y miras una imagen al fondo. El autorrefractómetro mide en segundos cómo enfoca cada ojo y calcula una graduación aproximada, junto con la curvatura de la córnea.',f:'Es indoloro y no toca tus ojos.',pulse:true,
   svg:'<circle class="r" cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="2"/><circle class="r" cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="2"/><circle class="r" cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="60" cy="60" r="24" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="60" cy="60" r="9" fill="currentColor"/>'},
  {t:'Agudeza visual',p:'Lees letras o símbolos a una distancia fija, con cada ojo por separado y con los dos juntos. Así se registra qué tan nítido ves, con y sin tu corrección actual.',f:'No hay respuestas incorrectas: se mide hasta dónde alcanzas a ver.',
   svg:'<g fill="currentColor" font-family="Jost,sans-serif" font-weight="500" text-anchor="middle"><text x="60" y="44" font-size="34">E</text><text x="60" y="68" font-size="20">F P</text><text x="60" y="86" font-size="13">T O Z</text><text x="60" y="100" font-size="9">L P E D</text></g>'},
  {t:'Refracción afinada',p:'Con el foróptero o con lentes de prueba, la optómetra compara opciones y te pregunta cuál ves mejor. Así afina lo que midió la máquina a lo que realmente ves más cómodo.',f:'Te preguntan: «¿se ve mejor con el uno o con el dos?».',
   svg:'<g fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="38" cy="60" r="22"/><circle cx="82" cy="60" r="22"/><path d="M60 60h0M10 60h6M104 60h6"/></g><g fill="currentColor" font-family="Jost,sans-serif" font-size="18" text-anchor="middle"><text x="38" y="67">1</text><text x="82" y="67">2</text></g>'},
  {t:'Visión binocular y salud visual',p:'Según cada caso se evalúa cómo trabajan los dos ojos juntos y se revisan señales de salud visual. Si algo necesita la mirada de un especialista, te lo indicamos con claridad.',f:'Las pruebas dependen de tu edad, tus síntomas y tu historia.',
   svg:'<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M10 60s16-26 50-26 50 26 50 26-16 26-50 26S10 60 10 60Z"/><circle cx="60" cy="60" r="12"/><path d="M60 14v8M26 26l5 6M94 26l-5 6" opacity=".6"/></g>'},
  {t:'Recomendación y fórmula',p:'Te explicamos tus resultados con palabras claras, recomendamos el tipo de lente según lo que haces a diario y te entregamos tu fórmula. Con ella puedes cotizar aquí mismo.',f:'Sales con una recomendación hecha para ti.',
   svg:'<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="34" cy="68" r="19"/><circle cx="86" cy="68" r="19"/><path d="M53 66c4-4 10-4 14 0M15 64 20 38M105 64l-5-26"/><path d="M52 28l8 8 14-16" stroke-width="3"/></g>'}
];
let exCur=0;
function initExam(){
  $('#exSteps').innerHTML=STEPS.map((s,i)=>`<li><button type="button" data-i="${i}"><i>${i+1}</i><span>${esc(s.t)}</span></button></li>`).join('');
  $('#exSteps').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;exCur=+b.dataset.i;renderStep()});
  renderStep();
}
function renderStep(){
  const s=STEPS[exCur];
  $$('#exSteps button').forEach((b,i)=>{if(i===exCur)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  $('#exPanel').innerHTML=`<svg viewBox="0 0 120 120" class="${s.pulse?'pulse':''}" aria-hidden="true">${s.svg}</svg><div><p class="eyebrow">Paso ${exCur+1} de ${STEPS.length}</p><h3>${esc(s.t)}</h3><p>${esc(s.p)}</p><p class="feel">${esc(s.f)}</p></div>`;
}

/* ================= aprende ================= */
const ATABS=[['pOrigin','¿Por qué se dan?'],['pFreq','Frecuencia del examen'],['pGlasses','Cuidado de gafas'],['pContacts','Lentes de contacto'],['pScreens','Pantallas']];
const CARE_G=['Las limpio con agua tibia, una gota de jabón suave y un paño de microfibra.','No las limpio en seco ni con la camisa, servilletas o papel: rayan el lente.','Me las quito y me las pongo con las dos manos.','Las guardo en su estuche cuando no las uso.','No las dejo dentro del carro al sol ni cerca del calor: dañan los tratamientos.','Evito el alcohol, el limpiavidrios y los productos con amoníaco en los lentes.','No las uso como diadema: abren las varillas.','Las llevo a ajuste cuando se sienten flojas o torcidas.'];
const CARE_C=['Me lavo y seco las manos antes de tocarlos.','Nunca los enjuago con agua de la llave ni con saliva: solo con la solución que me recomendó mi optómetra.','Cambio la solución del estuche cada vez; no la «relleno».','Respeto el tiempo de reemplazo de mis lentes y cambio el estuche cada tres meses.','No duermo, me baño ni nado con ellos, salvo indicación expresa de mi optómetra.','Si hay enrojecimiento, dolor, visión borrosa o sensibilidad a la luz, me los quito y consulto de inmediato.','Tengo siempre unas gafas de respaldo con mi fórmula vigente.','Asisto a mis controles aunque vea bien.'];
function initLearn(){
  $('#aTabs').innerHTML=ATABS.map(([id,t],i)=>`<button type="button" role="tab" aria-selected="${i===0}" data-p="${id}">${t}</button>`).join('');
  $('#aTabs').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;$$('#aTabs button').forEach(x=>x.setAttribute('aria-selected',x===b));ATABS.forEach(([id])=>{$('#'+id).hidden=id!==b.dataset.p})});
  // largo del ojo
  const draw=()=>{
    const v=+$('#oRange').value,R=440+v*1.16;
    $('#oEye').innerHTML=eyeSVG({retina:R,fx:498,light:true});
    const lab=v<42?'Corto: la luz enfoca detrás de la retina (hipermetropía)':(v>58?'Largo: la luz enfoca antes de la retina (miopía)':'Normal: la luz enfoca sobre la retina');
    $('#oLabel').textContent=lab;
  };
  $('#oRange').addEventListener('input',draw);draw();
  // frecuencia
  const fr=()=>{
    const age=($('input[name=fAge]:checked')||{}).value||'a1';
    const lens=$('#fLens').checked,risk=$('#fRisk').checked,scr=$('#fScr').checked,sym=$('#fSym').checked;
    let t,p=[];
    if(age==='nino'){t='Una vez al año';p.push('En la infancia y la adolescencia la visión cambia rápido. Conviene un examen antes de iniciar el año escolar y cada año, o antes si notas que entrecierra los ojos, se acerca mucho a la pantalla o se queja de dolor de cabeza.')}
    else if(age==='a3'){t='Una vez al año';p.push('Después de los 65 aumenta la probabilidad de cambios en la salud visual, por eso se recomienda un control anual.')}
    else if(risk||lens){t='Una vez al año';p.push(age==='a2'?'A partir de los 40 la graduación suele cambiar por la presbicia, y el control anual ayuda a seguirla.':'Si ya usas lentes o tienes factores de riesgo, el control anual mantiene tu fórmula al día.')}
    else{t='Cada 1 o 2 años';p.push(age==='a2'?'A partir de los 40 puede aparecer la presbicia, así que no conviene espaciar mucho los controles.':'Si ves bien y no tienes factores de riesgo, un examen cada uno o dos años es una pauta razonable.')}
    if(scr)p.push('Con muchas horas de pantalla, pregunta por la regla 20-20-20 y por lentes ocupacionales.');
    let h=`<small>Orientación general</small><strong>${t}</strong>${p.map(x=>`<p>${esc(x)}</p>`).join('')}`;
    if(sym)h+='<p class="urgent">Si tienes dolor de cabeza frecuente, visión borrosa o molestias en los ojos, no esperes al próximo control: agenda un examen pronto. Si hay dolor intenso, pérdida repentina de visión o enrojecimiento con dolor, busca atención médica de inmediato.</p>';
    h+='<p style="font-size:.84rem;color:#9d957f">Es una guía general. Tu optómetra define la frecuencia ideal para ti.</p>';
    $('#fRes').innerHTML=h;
  };
  $$('#pFreq input').forEach(i=>i.addEventListener('change',fr));fr();
  // listas de cuidado
  const care=(ul,items,lbl,bar)=>{
    $(ul).innerHTML=items.map((t,i)=>`<li><label><input type="checkbox" data-i="${i}"><span>${esc(t)}</span></label></li>`).join('');
    const upd=()=>{const n=$$(ul+' input:checked').length;$(bar).style.width=(n/items.length*100)+'%';$(lbl).textContent=`Ya cumples ${n} de ${items.length}`;$$(ul+' label').forEach(l=>l.classList.toggle('on',$('input',l).checked))};
    $(ul).addEventListener('change',upd);upd();
  };
  care('#careG',CARE_G,'#careGLbl','#careGBar');care('#careC',CARE_C,'#careCLbl','#careCBar');
  // 20-20-20
  let tid=null,left=20;
  const C=326.7;
  const paint=()=>{$('#tNum').textContent=left;$('#tRing').style.strokeDashoffset=String(C*(1-left/20))};
  $('#tBtn').addEventListener('click',()=>{
    if(tid){clearInterval(tid);tid=null;left=20;paint();$('#tMsg').textContent='Listo para empezar';$('#tBtn').textContent='Empezar descanso de 20 s';return}
    left=20;paint();$('#tMsg').textContent='Mira algo lejano y parpadea con calma';$('#tBtn').textContent='Reiniciar';
    tid=setInterval(()=>{left--;paint();if(left<=0){clearInterval(tid);tid=null;$('#tMsg').textContent='¡Listo! Tus ojos descansaron.';$('#tBtn').textContent='Repetir';left=20;}},1000);
  });
  paint();
}

/* ================= nosotros ================= */
function renderAbout(){
  const paras=String(S.story||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  $('#storyBox').innerHTML=paras.map(p=>`<p>${esc(p)}</p>`).join('');
  const t=S.team.filter(m=>m&&m.name);
  $('#teamBox').hidden=!t.length;
  $('#teamGrid').innerHTML=t.map(m=>{const s=imgSrc(m.img);return `<div class="tm"><div class="pic">${s?`<img src="${esc(s)}" alt="${esc(m.name)}" loading="lazy">`:svgI('eye',1.2)}</div><b>${esc(m.name)}</b><span>${esc(m.role||'')}</span></div>`}).join('');
}

/* ================= galería ================= */
function initGallery(){
  $('#gTabs').innerHTML=GCATS.map((c,i)=>`<button type="button" role="tab" aria-selected="${i===0}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  $('#gTabs').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;gCat=b.dataset.c;$$('#gTabs button').forEach(x=>x.setAttribute('aria-selected',x===b));renderGallery()});
  $('#gGrid').addEventListener('click',e=>{
    const b=e.target.closest('[data-g]');if(!b)return;
    lbList=GA.filter(g=>g.cat===gCat&&imgSrc(g.img));lbI=Math.max(0,lbList.findIndex(g=>g.id===b.dataset.g));
    openModal('','lb');lbShow();
  });
}
function renderGallery(){
  const items=GA.filter(g=>g.cat===gCat&&imgSrc(g.img)).sort(byNew);
  const ars=['4/3','3/4','1/1','4/5','3/2','4/3'];
  $('#gGrid').className=items.length?'gal':'gal gal-ph';
  if(items.length){
    $('#gGrid').innerHTML=items.map(g=>`<button class="gi" type="button" data-g="${esc(g.id)}" aria-label="Ampliar foto: ${esc(g.caption||gCat)}"><img src="${esc(imgSrc(g.img))}" alt="${esc(g.caption||gCat)}" loading="lazy">${g.caption?`<span class="c">${esc(g.caption)}</span>`:''}</button>`).join('');
  }else{
    $('#gGrid').innerHTML=(GPH[gCat]||[]).map((t,i)=>`<div class="gph" style="--ar:${ars[i%ars.length]}"><div>${svgI('cam',1.4)}<b>${esc(t)}</b>Aquí irá una foto${P.admin?': súbela desde Administrar':' muy pronto'}.</div></div>`).join('');
  }
}

/* ================= ubicación ================= */
const todayIdx=()=>{const d=new Date(Date.now()-5*3600*1000);return (d.getUTCDay()+6)%7};
const toMin=t=>{const m=/^(\d{1,2}):(\d{2})$/.exec(t||'');return m?(+m[1])*60+(+m[2]):null};
const fmt12=t=>{const m=toMin(t);if(m==null)return '';let h=Math.floor(m/60),mm=m%60;const ap=h>=12?'p. m.':'a. m.';h=h%12||12;return `${h}:${String(mm).padStart(2,'0')} ${ap}`};
function renderLocation(){
  const full=[S.address,S.city].filter(Boolean).join(', ');
  $('#locAddr').textContent=S.address?full:`${S.city||'Palmira'}. Escríbenos y te enviamos la ubicación exacta.`;
  const maps=httpsUrl(S.mapsUrl)||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('HR Visión Empresarial Óptica '+full)}`;
  $('#locMaps').href=maps;
  const n=waNumber(),wa=$('#locWa');
  wa.hidden=!n;if(n)wa.href=`https://wa.me/${n}?text=${encodeURIComponent('Hola, quiero más información sobre HR Visión Empresarial Óptica.')}`;
  const wf=$('#waFab');wf.hidden=!n;if(n)wf.href=`https://wa.me/${n}`;
  // horario
  const t=todayIdx(),hasAny=S.hours.some(h=>h.x||(h.o&&h.c));
  $('#locHours').innerHTML=hasAny?S.hours.map((h,i)=>`<tr class="${i===t?'today':''}"><td>${DAYS[i]}</td><td>${h.x||!(h.o&&h.c)?'Cerrado':`${fmt12(h.o)} – ${fmt12(h.c)}${h.o2&&h.c2?` y ${fmt12(h.o2)} – ${fmt12(h.c2)}`:''}`}</td></tr>`).join(''):'<tr><td colspan="2" style="text-align:left">Escríbenos para confirmar el horario de atención.</td></tr>';
  const st=$('#locStatus');
  if(hasAny){
    const h=S.hours[t],d=new Date(Date.now()-5*3600*1000),now=d.getUTCHours()*60+d.getUTCMinutes();
    const o=toMin(h.o),c=toMin(h.c),o2=toMin(h.o2),c2=toMin(h.c2),open=!h.x&&((o!=null&&c!=null&&now>=o&&now<c)||(o2!=null&&c2!=null&&now>=o2&&now<c2));
    st.hidden=false;st.textContent=open?'Abierto ahora':'Cerrado ahora';st.className='status'+(open?' open':'');
  }else st.hidden=true;
  // contacto
  const ct=[];
  if(S.phone)ct.push(`<span>Teléfono: <b>${esc(S.phone)}</b></span>`);
  if(S.email)ct.push(`<span>Correo: <b>${esc(S.email)}</b></span>`);
  $('#locContact').innerHTML=ct.join('');
  // video
  const v=S.video||{},vs=v.local||(safeId(v.asset)?'/_blob/'+v.asset:''),vu=httpsUrl(v.url);
  if(vs)$('#vidBox').innerHTML=`<video controls playsinline preload="metadata" src="${esc(vs)}"></video>`;
  else if(vu)$('#vidBox').innerHTML=`<div class="ph-v"><span class="pl">${svgI('play',1.6)}</span><p>Mira el video del recorrido para llegar a la óptica.</p><a class="btn btn-gold sm" href="${esc(vu)}" target="_blank" rel="noopener">Ver video</a></div>`;
  else $('#vidBox').innerHTML=`<div class="ph-v"><span class="pl">${svgI('play',1.6)}</span><p>El video con el recorrido para llegar a la óptica estará disponible muy pronto.</p></div>`;
  // redes
  const soc=[['instagram','Instagram'],['facebook','Facebook'],['tiktok','TikTok']].map(([k,l])=>{const u=httpsUrl(S.social[k]);return u?`<a href="${esc(u)}" target="_blank" rel="noopener">${l}</a>`:''}).join('');
  $('#ftSocial').innerHTML=soc;$('#ftSocial').hidden=!soc;
}

/* ================= render general ================= */
function renderFramesAll(){renderFrames();renderQuoteOptions();renderQuoteSummary();if(P.admin)adminLists()}
function renderData(){
  $('#demoBar').hidden=!S.demo;
  renderLenses();renderDefPrices();renderQuoteOptions();renderQuoteSummary();renderAbout();renderLocation();renderGallery();renderFrames();
}

/* ================= navegación y hero ================= */
function initNav(){
  const b=$('#burger'),m=$('#mmenu');
  const set=o=>{b.setAttribute('aria-expanded',o);m.hidden=!o;document.body.style.overflow=o?'hidden':''};
  b.addEventListener('click',()=>set(m.hidden));
  m.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden)set(false)});
  addEventListener('resize',()=>{if(innerWidth>1180&&!m.hidden)set(false)});
  const links=$$('#menu a'),map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
  if('IntersectionObserver'in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.remove('on'));const a=map.get(e.target.id);if(a)a.classList.add('on')}}),{rootMargin:'-45% 0px -50% 0px'});
    map.forEach((a,id)=>{const s=document.getElementById(id);if(s)io.observe(s)});
  }
}
function initLens(){
  const chart=$('#chart');$('.sharp',chart).innerHTML=$('.blur',chart).innerHTML;
  let w=0,h=0,x=0,y=0,tx=0,ty=0,last=0,raf=0;
  const measure=()=>{const r=chart.getBoundingClientRect();w=r.width;h=r.height};
  const set=(a,b)=>{x=a;y=b;chart.style.setProperty('--lx',a.toFixed(1)+'px');chart.style.setProperty('--ly',b.toFixed(1)+'px')};
  measure();tx=w*.5;ty=h*.36;set(tx,ty);
  if(reduce)return;
  $('#inicio').addEventListener('pointermove',e=>{const r=chart.getBoundingClientRect();tx=Math.min(Math.max(e.clientX-r.left,0),r.width);ty=Math.min(Math.max(e.clientY-r.top,0),r.height);last=performance.now()},{passive:true});
  const tick=t=>{
    if(t-last>2200){const k=t/1000;tx=w*(.5+.32*Math.sin(k*.55));ty=h*(.5+.36*Math.sin(k*.37+1.2))}
    set(x+(tx-x)*.08,y+(ty-y)*.08);raf=requestAnimationFrame(tick);
  };
  new IntersectionObserver(es=>{if(es[0].isIntersecting){if(!raf)raf=requestAnimationFrame(tick)}else{cancelAnimationFrame(raf);raf=0}}).observe(chart);
  addEventListener('resize',measure);
}

/* ================= administración ================= */
let admBuilt=false,admTab='mont';
function fld(id,label,val,attr){return `<label>${label}<input class="field" id="${id}" value="${esc(val||'')}" ${attr||''}></label>`}
function adminShell(){
  $('#adminRoot').innerHTML=`<aside class="adm" id="adm" aria-label="Administración" aria-hidden="true">
    <div class="adm-h"><h2>Administrar la página</h2><button type="button" id="admX" aria-label="Cerrar">×</button></div>
    <div class="adm-mode" id="admMode"></div>
    <div class="adm-tabs" role="tablist" id="admTabs">
      <button type="button" role="tab" data-t="mont" aria-selected="true">Monturas</button>
      <button type="button" role="tab" data-t="prec" aria-selected="false">Precios</button>
      <button type="button" role="tab" data-t="gal" aria-selected="false">Galería</button>
      <button type="button" role="tab" data-t="neg" aria-selected="false">Negocio</button>
      <button type="button" role="tab" data-t="cop" aria-selected="false">Copia</button>
    </div>
    <div class="adm-b" id="admB"></div></aside>`;
  $('#admMode').textContent=P.mode==='cloud'?'Los cambios se guardan en la página y los ven todas las personas que la abran.':'Modo local: los cambios solo se guardan en este navegador.';
  $('#admX').addEventListener('click',closeAdmin);
  $('#admTabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;admTab=b.dataset.t;$$('#admTabs button').forEach(x=>x.setAttribute('aria-selected',x===b));admRender()});
  $('#admB').addEventListener('click',admClick);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#adm').classList.contains('open')&&$('#modal').hidden)closeAdmin()});
  admBuilt=true;
}
function openAdmin(){if(!admBuilt)adminShell();const a=$('#adm');a.classList.add('open');a.setAttribute('aria-hidden','false');admRender()}
function closeAdmin(){const a=$('#adm');a.classList.remove('open');a.setAttribute('aria-hidden','true')}
function admRender(){
  const B=$('#admB');
  if(admTab==='mont')B.innerHTML=admMont();
  else if(admTab==='prec')B.innerHTML=admPrec();
  else if(admTab==='gal')B.innerHTML=admGal();
  else if(admTab==='neg')B.innerHTML=admNeg();
  else B.innerHTML=admCopia();
  if(admTab==='mont'||admTab==='gal')adminLists();
  B.scrollTop=0;
}
function adminLists(){
  if(!admBuilt)return;
  if(admTab==='mont'&&$('#afList')){
    $('#afList').innerHTML=FR.length?FR.map(f=>`<div class="it"><div class="th">${imgSrc(f.img)?`<img src="${esc(imgSrc(f.img))}" alt="">`:glassesSVG(f)}</div><div><b>${esc(f.name)}</b><small>${f.price?money(f.price):'Sin precio'} · ${esc(f.material||'—')} · ${esc(f.supplier||'—')}${f.soldOut?' · Agotada':''}</small></div><div class="ac"><button class="mini" type="button" data-a="fedit" data-id="${esc(f.id)}">Editar</button><button class="mini del" type="button" data-a="fdel" data-id="${esc(f.id)}">Eliminar</button></div></div>`).join(''):'<p class="s">Aún no hay monturas reales. Mientras tanto, la página muestra monturas de ejemplo; desaparecen apenas guardes la primera.</p>';
  }
  if(admTab==='gal'&&$('#agList')){
    $('#agList').innerHTML=GA.length?GA.slice().sort(byNew).map(g=>`<div class="it"><div class="th">${imgSrc(g.img)?`<img src="${esc(imgSrc(g.img))}" alt="">`:''}</div><div><b>${esc(g.caption||'Sin descripción')}</b><small>${esc(g.cat)}</small></div><div class="ac"><button class="mini del" type="button" data-a="gdel" data-id="${esc(g.id)}">Eliminar</button></div></div>`).join(''):'<p class="s">Todavía no hay fotos subidas.</p>';
  }
}
function admMont(){
  const mats=['Acetato','Metal','TR-90','Titanio','Aluminio','Acetato y metal','Madera'];
  return `<h3>Agregar o editar una montura</h3><p class="s">La foto se ajusta sola para que la página cargue rápido.</p>
  <form id="afForm" novalidate>
    <input type="hidden" id="afId"><input type="hidden" id="afImg">
    <div class="prev-img" id="afPrev"><span style="font-size:.74rem;color:#9d957f">Sin foto</span></div>
    <label>Foto de la montura<input class="field" id="afFile" type="file" accept="image/*"></label>
    <div class="row2">${fld('afName','Nombre o referencia *','', 'required placeholder="Ej: Aurelia"')}${fld('afPrice','Precio (COP) *','','inputmode="numeric" placeholder="380000"')}</div>
    <div class="row2">${fld('afSup','Proveedor','','placeholder="Ej: nombre del proveedor"')}<label>Material<input class="field" id="afMat" list="matList" placeholder="Ej: Acetato"><datalist id="matList">${mats.map(m=>`<option value="${m}">`).join('')}</datalist></label></div>
    <div class="row2"><label>Categoría<select class="field" id="afCat">${CATS.slice(1).map(c=>`<option>${c}</option>`).join('')}</select></label>${fld('afColor','Color','','placeholder="Ej: Carey"')}</div>
    <label>Descripción corta<textarea class="field" id="afDesc" rows="2" placeholder="Forma, comodidad, para quién es ideal"></textarea></label>
    <label class="chk"><input type="checkbox" id="afFeat"> Destacada (aparece primero)</label>
    <label class="chk"><input type="checkbox" id="afSold"> Agotada</label>
    <div class="btns"><button class="btn btn-gold" type="submit" id="afSave">Guardar montura</button><button class="btn btn-line" type="button" data-a="fnew">Limpiar</button></div>
  </form><hr><h3>Mis monturas</h3><div class="al" id="afList"></div>`;
}
function admPrec(){
  return `<h3>Precios de lentes</h3><p class="s">Escribe el rango aproximado en pesos. Aparece en «Lentes», en cada defecto visual y en el cotizador. Deja en blanco para mostrar «Consultar».</p>
  <form id="apForm" novalidate>
    ${S.lenses.map(l=>`<div class="row3" data-l="${l.id}"><label>${esc(l.name)}<span style="display:none"></span><input class="field" disabled value="${esc(INFO[l.id].short)}"></label><label>Desde<input class="field" data-k="min" inputmode="numeric" value="${l.min||''}"></label><label>Hasta<input class="field" data-k="max" inputmode="numeric" value="${l.max||''}"></label><span></span></div>`).join('')}
    <hr><h3>Adicionales</h3><p class="s">Tratamientos o materiales que se suman al lente.</p>
    <div id="apExtras">${S.extras.map(extraRow).join('')}</div>
    <div class="btns"><button class="mini" type="button" data-a="xadd">+ Agregar adicional</button></div>
    <label>Nota debajo de los precios<textarea class="field" id="apNote" rows="3">${esc(S.pricesNote)}</textarea></label>
    <div class="btns"><button class="btn btn-gold" type="submit">Guardar precios</button></div>
  </form>`;
}
const extraRow=x=>`<div class="row3" data-x="${esc(x.id)}"><label>Nombre<input class="field" data-k="name" value="${esc(x.name)}"></label><label>Desde<input class="field" data-k="min" inputmode="numeric" value="${x.min||''}"></label><label>Hasta<input class="field" data-k="max" inputmode="numeric" value="${x.max||''}"></label><button class="mini del" type="button" data-a="xdel" aria-label="Quitar">×</button></div>`;
function admGal(){
  return `<h3>Subir fotos</h3><p class="s">Fotos de la óptica, de pacientes y de brigadas. Publica fotos de pacientes solo con su autorización.</p>
  <form id="agForm" novalidate>
    <label>Categoría<select class="field" id="agCat">${GCATS.map(c=>`<option>${c}</option>`).join('')}</select></label>
    <label>Descripción (opcional)<input class="field" id="agCap" placeholder="Ej: Entrega de gafas a una paciente"></label>
    <label>Fotos<input class="field" id="agFile" type="file" accept="image/*" multiple></label>
    <div class="btns"><button class="btn btn-gold" type="submit" id="agSave">Subir fotos</button></div>
  </form><hr><h3>Fotos publicadas</h3><div class="al" id="agList"></div>`;
}
function admNeg(){
  const hv=S.video||{};
  return `<h3>Datos del negocio</h3><p class="s">Lo que escribas aquí aparece en Ubicación, el pie de página y el botón de WhatsApp.</p>
  <form id="anForm" novalidate>
    <div class="row2">${fld('anWa','WhatsApp (con indicativo)',S.whatsapp,'inputmode="tel" placeholder="573001234567"')}${fld('anPhone','Teléfono fijo (opcional)',S.phone)}</div>
    ${fld('anEmail','Correo (opcional)',S.email)}
    <div class="row2">${fld('anAddr','Dirección',S.address,'placeholder="Calle, número y barrio"')}${fld('anCity','Ciudad',S.city)}</div>
    ${fld('anMaps','Enlace de Google Maps (opcional)',S.mapsUrl,'placeholder="https://maps.app.goo.gl/..."')}
    <h3 style="margin-top:20px">Horario</h3>
    ${S.hours.map((h,i)=>`<div class="hrow" data-h="${i}"><span>${DAYS[i]}</span><input class="field" type="time" data-k="o" value="${esc(h.o)}" aria-label="Apertura ${DAYS[i]}"><input class="field" type="time" data-k="c" value="${esc(h.c)}" aria-label="Cierre ${DAYS[i]}"><label class="chk" style="margin:0"><input type="checkbox" data-k="x"${h.x?' checked':''}> Cerrado</label></div>`).join('')}
    <h3 style="margin-top:20px">Redes sociales</h3>
    ${fld('anIg','Instagram (enlace)',S.social.instagram,'placeholder="https://instagram.com/..."')}${fld('anFb','Facebook (enlace)',S.social.facebook)}${fld('anTt','TikTok (enlace)',S.social.tiktok)}
    <h3 style="margin-top:20px">Nuestra historia</h3>
    <label>Texto (separa los párrafos con una línea en blanco)<textarea class="field" id="anStory" rows="9">${esc(S.story)}</textarea></label>
    <div class="btns"><button class="btn btn-gold" type="submit">Guardar datos</button></div>
  </form>
  <hr><h3>Video «Cómo llegar»</h3>
  <p class="s">Sube un video corto (MP4 o WebM, hasta 20 MB) o pega un enlace de YouTube u otra plataforma.</p>
  ${P.mode==='cloud'?'':'<div class="warn">En modo local el video subido solo dura mientras esta pestaña esté abierta. Para que se quede, usa la página publicada.</div>'}
  <label>Subir video<input class="field" id="anVid" type="file" accept="video/mp4,video/webm"></label>
  <label>O enlace al video<input class="field" id="anVidUrl" value="${esc(hv.url||'')}" placeholder="https://youtu.be/..."></label>
  <div class="btns"><button class="btn btn-line" type="button" data-a="vsave">Guardar enlace</button><button class="mini del" type="button" data-a="vdel">Quitar video</button></div>
  <hr><h3>Equipo</h3><p class="s">Agrega a la optómetra y al equipo con su foto. Aparecen en «Nosotros».</p>
  <div class="row2">${fld('atName','Nombre','')}${fld('atRole','Cargo','','placeholder="Optómetra"')}</div>
  <label>Foto<input class="field" id="atFile" type="file" accept="image/*"></label>
  <div class="btns"><button class="btn btn-gold" type="button" data-a="tadd">Agregar integrante</button></div>
  <div class="al" id="atList">${S.team.map((m,i)=>`<div class="it"><div class="th">${imgSrc(m.img)?`<img src="${esc(imgSrc(m.img))}" alt="">`:''}</div><div><b>${esc(m.name)}</b><small>${esc(m.role||'')}</small></div><div class="ac"><button class="mini del" type="button" data-a="tdel" data-i="${i}">Quitar</button></div></div>`).join('')}</div>`;
}
function admCopia(){
  return `<h3>Estado de la página</h3>
  <p class="s">${P.mode==='cloud'?'Guardando en la nube de la página. Las personas con sesión de Claude ven los cambios al instante.':'Guardando solo en este navegador.'}</p>
  <div class="btns">${S.demo?'<button class="btn btn-gold" type="button" data-a="demooff">Quitar el aviso de vista previa</button>':'<button class="btn btn-line" type="button" data-a="demoon">Mostrar de nuevo el aviso de vista previa</button>'}</div>
  <hr><h3>Copia de seguridad</h3>
  <p class="s">Copia todo el contenido (textos, precios, monturas y galería) para guardarlo o moverlo a otro sitio.</p>
  <div class="btns"><button class="btn btn-line" type="button" data-a="export">Copiar copia de seguridad</button></div>
  <label>Pegar una copia para restaurarla<textarea class="field json" id="acJson" placeholder="Pega aquí el contenido copiado"></textarea></label>
  <div class="btns"><button class="btn btn-line" type="button" data-a="import">Restaurar copia</button></div>
  ${P.mode==='local'?'<hr><h3>Datos locales</h3><div class="btns"><button class="mini del" type="button" data-a="reset">Borrar todo lo guardado en este navegador</button></div>':''}`;
}
async function admClick(e){
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a;
  try{
    if(a==='fnew'){$('#afForm').reset();$('#afId').value='';$('#afImg').value='';setPrev('')}
    else if(a==='fedit'){const f=FR.find(x=>x.id===b.dataset.id);if(!f)return;
      $('#afId').value=f.id;$('#afImg').value=f.img||'';$('#afName').value=f.name||'';$('#afPrice').value=f.price||'';$('#afSup').value=f.supplier||'';$('#afMat').value=f.material||'';$('#afCat').value=f.category||'Unisex';$('#afColor').value=f.color||'';$('#afDesc').value=f.desc||'';$('#afFeat').checked=!!f.featured;$('#afSold').checked=!!f.soldOut;setPrev(f.img);$('#afForm').scrollIntoView({behavior:'smooth',block:'start'})}
    else if(a==='fdel'||a==='gdel'||a==='tdel'||a==='vdel'||a==='reset'){
      if(!b.classList.contains('arm')){b.classList.add('arm');b.dataset.old=b.textContent;b.textContent='¿Seguro? Toca otra vez';setTimeout(()=>{b.classList.remove('arm');if(b.dataset.old)b.textContent=b.dataset.old},3500);return}
      if(a==='fdel'){await delFrame(b.dataset.id);toast('Montura eliminada')}
      else if(a==='gdel'){await delGal(b.dataset.id);toast('Foto eliminada')}
      else if(a==='tdel'){const m=S.team[+b.dataset.i];S.team.splice(+b.dataset.i,1);await saveSettings();dropAsset(m&&m.img);admRender();toast('Integrante quitado')}
      else if(a==='vdel'){const old=S.video.asset;S.video={asset:'',url:'',local:''};await saveSettings();dropAsset(old);admRender();toast('Video quitado')}
      else if(a==='reset'){try{localStorage.removeItem(LSK)}catch(_){}S=DEF_S();FR=[];GA=[];renderData();admRender();toast('Datos locales borrados')}
    }
    else if(a==='xadd'){$('#apExtras').insertAdjacentHTML('beforeend',extraRow({id:'x'+uid(),name:'',min:'',max:''}))}
    else if(a==='xdel'){b.closest('[data-x]').remove()}
    else if(a==='vsave'){S.video.url=httpsUrl($('#anVidUrl').value)||'';if($('#anVidUrl').value.trim()&&!S.video.url){toast('El enlace debe empezar por https://','err');return}await saveSettings();toast('Enlace guardado')}
    else if(a==='tadd'){
      const name=$('#atName').value.trim();if(!name){toast('Escribe el nombre del integrante','err');return}
      b.disabled=true;let img='';const f=$('#atFile').files[0];
      try{if(f)img=await storeImage(f,800);S.team.push({name,role:$('#atRole').value.trim(),img});await saveSettings();admRender();toast('Integrante agregado')}finally{b.disabled=false}
    }
    else if(a==='demooff'||a==='demoon'){S.demo=a==='demoon';await saveSettings();admRender();toast(S.demo?'Aviso activado':'Aviso quitado')}
    else if(a==='export'){const t=JSON.stringify({v:1,settings:(()=>{const s=clone(S);s.video.local='';return s})(),frames:FR,gallery:GA});try{await navigator.clipboard.writeText(t);toast('Copia lista para pegar donde la guardes')}catch(_){$('#acJson').value=t;$('#acJson').select();toast('Selecciona y copia el texto del recuadro')}}
    else if(a==='import'){
      let d;try{d=JSON.parse($('#acJson').value)}catch(_){toast('El texto pegado no es una copia válida','err');return}
      if(!d||!d.settings){toast('La copia no tiene el formato esperado','err');return}
      S=mergeS(d.settings);await saveSettings();
      for(const f of (d.frames||[]))if(f&&f.id&&f.name)await saveFrame(f);
      for(const g of (d.gallery||[]))if(g&&g.id&&g.cat)await saveGal(g);
      toast('Copia restaurada');admRender();
    }
  }catch(err){toast(errMsg(err),'err')}
}
function setPrev(v){const s=imgSrc(v);$('#afPrev').innerHTML=s?`<img src="${esc(s)}" alt="">`:'<span style="font-size:.74rem;color:#9d957f">Sin foto</span>'}
document.addEventListener('change',async e=>{
  if(e.target.id==='afFile'&&e.target.files[0]){
    const btn=$('#afSave');btn.disabled=true;toast('Preparando la foto…');
    try{const id=await storeImage(e.target.files[0],1200);$('#afImg').value=id;setPrev(id);toast('Foto lista. Guarda la montura para publicarla.')}
    catch(err){toast(errMsg(err),'err')}finally{btn.disabled=false}
  }
  if(e.target.id==='anVid'&&e.target.files[0]){
    const f=e.target.files[0];
    if(!/^video\/(mp4|webm)$/.test(f.type)){toast('Usa un video MP4 o WebM.','err');return}
    if(f.size>20*1024*1024){toast('El video pesa más de 20 MB. Recórtalo o comprímelo.','err');return}
    try{
      toast('Subiendo video…');
      if(P.mode==='cloud'){if(!P.assets)throw new Error('Tu sesión no puede subir archivos.');const old=S.video.asset;const r=await P.assets.upload(f);S.video.asset=r.id;S.video.url='';await saveSettings();dropAsset(old)}
      else{S.video.local=URL.createObjectURL(f);renderLocation()}
      toast('Video listo');
    }catch(err){toast(errMsg(err),'err')}
  }
});
document.addEventListener('submit',async e=>{
  const id=e.target.id;
  if(!['afForm','apForm','agForm','anForm'].includes(id))return;
  e.preventDefault();
  const btn=$('button[type=submit]',e.target);if(btn)btn.disabled=true;
  try{
    if(id==='afForm'){
      const name=$('#afName').value.trim(),price=num($('#afPrice').value);
      if(!name){toast('Escribe el nombre de la montura','err');return}
      if(!price){toast('Escribe el precio de la montura','err');return}
      const old=FR.find(x=>x.id===$('#afId').value);
      const f={id:$('#afId').value||uid(),name,price,supplier:$('#afSup').value.trim(),material:$('#afMat').value.trim(),category:$('#afCat').value,color:$('#afColor').value.trim(),desc:$('#afDesc').value.trim(),featured:$('#afFeat').checked,soldOut:$('#afSold').checked,img:$('#afImg').value||'',createdAt:old?old.createdAt:Date.now()};
      await saveFrame(f);
      if(old&&old.img&&old.img!==f.img)dropAsset(old.img);
      $('#afForm').reset();$('#afId').value='';$('#afImg').value='';setPrev('');toast('Montura guardada');
    }
    else if(id==='apForm'){
      $$('[data-l]').forEach(r=>{const l=S.lenses.find(x=>x.id===r.dataset.l);let a=num($('[data-k=min]',r).value),b=num($('[data-k=max]',r).value);if(a&&b&&a>b)[a,b]=[b,a];l.min=a;l.max=b});
      S.extras=$$('#apExtras [data-x]').map(r=>{let a=num($('[data-k=min]',r).value),b=num($('[data-k=max]',r).value);if(a&&b&&a>b)[a,b]=[b,a];return {id:r.dataset.x,name:$('[data-k=name]',r).value.trim(),min:a,max:b}}).filter(x=>x.name);
      S.pricesNote=$('#apNote').value.trim();
      await saveSettings();toast('Precios guardados');
    }
    else if(id==='agForm'){
      const files=[...$('#agFile').files];if(!files.length){toast('Elige al menos una foto','err');return}
      let n=0;
      for(const f of files){
        toast(`Subiendo ${++n} de ${files.length}…`);
        const img=await storeImage(f,1600);
        await saveGal({id:uid(),cat:$('#agCat').value,caption:$('#agCap').value.trim(),img,createdAt:Date.now()+n});
      }
      $('#agFile').value='';$('#agCap').value='';toast('Fotos publicadas');
      gCat=$('#agCat').value;$$('#gTabs button').forEach(x=>x.setAttribute('aria-selected',x.dataset.c===gCat));renderGallery();
    }
    else if(id==='anForm'){
      S.whatsapp=$('#anWa').value.replace(/\D/g,'');
      S.phone=$('#anPhone').value.trim();S.email=$('#anEmail').value.trim();S.address=$('#anAddr').value.trim();S.city=$('#anCity').value.trim()||'Palmira';
      const mu=$('#anMaps').value.trim();if(mu&&!httpsUrl(mu)){toast('El enlace de Maps debe empezar por https://','err');return}S.mapsUrl=mu;
      $$('[data-h]').forEach(r=>{const h=S.hours[+r.dataset.h];h.o=$('[data-k=o]',r).value;h.c=$('[data-k=c]',r).value;h.x=$('[data-k=x]',r).checked});
      const soc=[['instagram','#anIg'],['facebook','#anFb'],['tiktok','#anTt']];
      for(const [k,sel] of soc){const v=$(sel).value.trim();if(v&&!httpsUrl(v)){toast('Los enlaces de redes deben empezar por https://','err');return}S.social[k]=v}
      S.story=$('#anStory').value.trim();
      await saveSettings();toast('Datos guardados');
    }
  }catch(err){toast(errMsg(err),'err')}
  finally{if(btn)btn.disabled=false}
});

/* ================= arranque ================= */
function setAdmin(on){P.admin=on;const f=$('#adminFab');f.hidden=!on;renderGallery()}
async function initCloud(){
  const cl=window.claude;
  const local=()=>{
    P.mode='local';const d=lsLoad();
    if(d&&!SITE){S=mergeS(d.S);FR=(d.FR||[]).slice().sort(byNew);GA=(d.GA||[]).slice().sort(byNew)}
    setAdmin(false);renderData();
  };
  if(!cl||!cl.use){local();return}
  let db=null,user=null,assets=null;
  try{[db,user,assets]=await Promise.all([cl.use('db'),cl.use('user'),cl.use('assets')])}catch(e){}
  if(!db){local();return}
  P.mode='cloud';P.db=db;P.assets=assets;
  let can=false;try{can=user?await user.canEdit():false}catch(e){}
  setAdmin(!!can);
  const bad=e=>{toast('No se pudo leer la información guardada.','err')};
  db.doc('site/settings').onSnapshot(s=>{S=s.exists?mergeS(clone(s.data())):DEF_S();renderData()},bad);
  db.collection('frames').onSnapshot(q=>{FR=q.docs.map(d=>Object.assign({},clone(d.data()),{id:d.id})).sort(byNew);renderFramesAll()},bad);
  db.collection('gallery').onSnapshot(q=>{GA=q.docs.map(d=>Object.assign({},clone(d.data()),{id:d.id})).sort(byNew);renderGallery();if(P.admin)adminLists()},bad);
}
function boot(){
  initNav();initLens();initFrames();initModal();initQuote();initDefects();initExam();initLearn();initGallery();
  $('#adminFab').addEventListener('click',openAdmin);
  const gh=()=>{if(location.hash==='#admin'&&P.mode==='local'&&window.HRAdmin)window.HRAdmin.open()};
  addEventListener('hashchange',gh);setTimeout(gh,0);
  renderData();
  initCloud();
  loadSite();
  loadCatalog();
}
window.HRBase={DEF_S,DAYS,INFO};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
