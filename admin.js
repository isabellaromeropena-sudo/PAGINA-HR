/* Panel de administración de HR Visión Empresarial Óptica.
   Se abre en tudominio.com/#admin. Lee y guarda monturas.json, sitio.json y las fotos
   directamente en el repositorio de GitHub con un token personal (solo quien lo tenga puede publicar). */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n?'$'+Math.round(Number(n)).toLocaleString('es-CO'):'Sin precio';
const num=v=>{const n=parseInt(String(v??'').replace(/[^\d]/g,''),10);return isNaN(n)?0:n};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const clone=o=>JSON.parse(JSON.stringify(o));
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const KEY='hr-admin-gh';
const FAMS=['Negro','Dorado','Gris y plateado','Rosado','Café y carey','Azul','Rojo y vino','Morado','Blanco y crema','Transparente','Multicolor'];
const FAM_RX=[['Negro',/negr/],['Dorado',/dorad/],['Gris y plateado',/gris|platead|plata/],['Rosado',/rosad|rosa|malva/],['Café y carey',/cafe|carey/],['Azul',/azul/],['Rojo y vino',/roj|vino/],['Morado',/morad|lila|purpura/],['Blanco y crema',/blanc|crema/],['Multicolor',/multicolor/],['Transparente',/transparent|traslucid|translucid/]];
const GENS=['Mujer','Hombre','Unisex','Niña','Niño'];
const MATS=['Acetato','Metálica','TR90','Titanio','Silicona','Pasta'];

let last=null, cfg=null, M=[], ST=null, orig='', imgs={}, tab='mont', mView='pub', mQ='', open=false, busy=false;
const loadCfg=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
const saveCfg=c=>{try{c?localStorage.setItem(KEY,JSON.stringify(c)):localStorage.removeItem(KEY)}catch(e){}};
const snapshot=()=>JSON.stringify([M,ST]);
const dirtyCount=()=>{
  if(!orig)return 0;const [m0,s0]=JSON.parse(orig);let n=Object.keys(imgs).length?1:0;
  const a=new Map(m0.map(x=>[x.id,JSON.stringify(x)]));
  M.forEach(x=>{if(a.get(x.id)!==JSON.stringify(x))n++});m0.forEach(x=>{if(!M.some(y=>y.id===x.id))n++});
  if(JSON.stringify(s0)!==JSON.stringify(ST))n++;return n;
};

/* ---------- GitHub ---------- */
async function gh(path,opt={}){
  const r=await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}${path}`,{method:opt.method||'GET',cache:'no-store',
    headers:Object.assign({Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},opt.body?{'Content-Type':'application/json'}:{}),
    body:opt.body?JSON.stringify(opt.body):undefined});
  if(!r.ok){
    let m='';try{m=(await r.json()).message||''}catch(e){}
    const t={401:'La clave (token) no es válida o ya venció.',403:'La clave no tiene permiso para escribir en este repositorio.',404:'No encontré ese repositorio o archivo. Revisa el usuario, el nombre del repositorio y la rama.',409:'El repositorio cambió mientras publicabas. Intenta de nuevo.',422:'GitHub rechazó los datos: '+m}[r.status];
    const e=new Error(t||`GitHub respondió ${r.status}: ${m}`);e.status=r.status;throw e;
  }
  return r.status===204?null:r.json();
}
const b64dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function readJSON(path){
  try{const f=await gh(`/contents/${path}?ref=${encodeURIComponent(cfg.branch)}`);return JSON.parse(b64dec(f.content))}
  catch(e){if(e.status===404)return null;throw e}
}
async function publish(){
  const msg=$('#ghMsg');
  const ref=await gh(`/git/ref/heads/${encodeURIComponent(cfg.branch)}`);
  const base=ref.object.sha,bc=await gh(`/git/commits/${base}`);
  const tree=[];
  const paths=Object.keys(imgs);let i=0;
  for(const p of paths){
    msg.textContent=`Subiendo fotos ${++i} de ${paths.length}…`;
    const b=await gh('/git/blobs',{method:'POST',body:{content:imgs[p],encoding:'base64'}});
    tree.push({path:p,mode:'100644',type:'blob',sha:b.sha});
  }
  msg.textContent='Guardando cambios…';
  tree.push({path:'monturas.json',mode:'100644',type:'blob',content:'[\n'+M.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n'});
  tree.push({path:'sitio.json',mode:'100644',type:'blob',content:JSON.stringify(ST,null,2)+'\n'});
  const t=await gh('/git/trees',{method:'POST',body:{base_tree:bc.tree.sha,tree}});
  const c=await gh('/git/commits',{method:'POST',body:{message:`Actualización desde el panel (${today()})`,tree:t.sha,parents:[base]}});
  await gh(`/git/refs/heads/${encodeURIComponent(cfg.branch)}`,{method:'PATCH',body:{sha:c.sha}});
}

/* ---------- fotos ---------- */
async function photoSet(file,base){
  if(!file)return null;
  let bmp;
  try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}
  catch(e){throw new Error('No pude abrir esa foto. Usa JPG o PNG (en iPhone, compártela como "Más compatible").')}
  const out={};
  for(const [suf,max,q] of [['-g',1600,.86],['',680,.8]]){
    const s=Math.min(1,max/Math.max(bmp.width,bmp.height)),w=Math.round(bmp.width*s),h=Math.round(bmp.height*s);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(bmp,0,0,w,h);
    const url=cv.toDataURL('image/jpeg',q);out[`img/monturas/${base}${suf}.jpg`]=url;
  }
  return out;
}
const preview=p=>{const k=Object.keys(imgs).find(x=>x===p);return k?'data:image/jpeg;base64,'+imgs[k]:p};

/* ---------- estilos y estructura ---------- */
function css(){
  const s=document.createElement('style');s.textContent=`
#ghA{position:fixed;inset:0;z-index:2000;background:#f8f4ea;color:#1b1812;overflow:auto;font:15px/1.5 Inter,system-ui,sans-serif}
#ghA *{box-sizing:border-box;min-width:0}
#ghA button,#ghA input,#ghA select,#ghA textarea{font:inherit;color:inherit}
#ghA .hd{position:sticky;top:0;z-index:3;background:#12100c;color:#f1ead6;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;padding:12px clamp(12px,3vw,28px)}
#ghA .hd h2{margin:0;font:600 18px/1.2 Inter,sans-serif;flex:1 1 200px;color:#e8cf8a}
#ghA .hd h2 small{display:block;font-weight:400;font-size:12px;color:#b8ad92}
#ghA .tb{display:flex;gap:6px;flex-wrap:wrap}
#ghA .tb button{background:transparent;border:1px solid #4a4231;color:#f1ead6;border-radius:999px;padding:8px 14px;cursor:pointer;min-height:40px}
#ghA .tb button[aria-pressed=true]{background:#c6a04a;border-color:#c6a04a;color:#12100c;font-weight:600}
#ghA .pub{background:#c6a04a;border:0;color:#12100c;font-weight:700;border-radius:10px;padding:0 16px;min-height:42px;cursor:pointer}
#ghA .pub:disabled{opacity:.45;cursor:default}
#ghA .lk{background:transparent;border:1px solid #4a4231;color:#d9cfb5;border-radius:10px;padding:0 12px;min-height:40px;cursor:pointer}
#ghA .bd{max-width:1100px;margin:auto;padding:20px clamp(12px,3vw,28px) 80px}
#ghA .msg{min-height:22px;margin:0 0 12px;font-weight:500;color:#7a5a17}
#ghA .msg.err{color:#a3262f}
#ghA .card{background:#fff;border:1px solid #e3d9bf;border-radius:14px;padding:18px;margin-bottom:16px}
#ghA h3{margin:0 0 10px;font:600 17px/1.3 Inter,sans-serif}
#ghA label{display:block;font-size:13px;color:#6b624d;margin-bottom:10px}
#ghA .f{display:block;width:100%;margin-top:4px;min-height:44px;font-size:16px;border:1px solid #d8cdae;border-radius:10px;background:#fff;padding:8px 12px}
#ghA textarea.f{min-height:120px}
#ghA .f:focus{outline:2px solid #c6a04a;outline-offset:1px}
#ghA .g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:0 14px}
#ghA .bt{border:1px solid #d8cdae;background:#fff;border-radius:10px;padding:0 12px;min-height:40px;cursor:pointer}
#ghA .bt.dk{background:#12100c;color:#f1ead6;border-color:#12100c}
#ghA .bt.rd{color:#a3262f;border-color:#e6b9bd}
#ghA .bt.gd{background:#c6a04a;border-color:#c6a04a;font-weight:600}
#ghA .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#ghA .help{color:#6b624d;font-size:14px}
#ghA .help ol{padding-left:20px;margin:6px 0}
#ghA .ml{display:flex;flex-direction:column;gap:8px}
#ghA .mi{display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:12px;align-items:center;background:#fff;border:1px solid #e3d9bf;border-radius:12px;padding:8px 10px}
#ghA .mi img{width:72px;height:54px;object-fit:contain;background:#fff;border-radius:6px}
#ghA .mi b{display:block}
#ghA .mi small{color:#6b624d}
#ghA .mi .pr{width:120px;min-height:40px;font-size:15px;border:1px solid #d8cdae;border-radius:8px;padding:4px 8px}
#ghA .mi .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
#ghA .chg{outline:2px solid #c6a04a}
@media(max-width:640px){#ghA .mi{grid-template-columns:60px minmax(0,1fr)}#ghA .mi img{width:60px;height:45px}#ghA .mi .ac{grid-column:1/-1;justify-content:flex-start}}
#ghA .lt{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto;gap:8px;align-items:end;padding:8px 0;border-bottom:1px solid #eee4cc}
#ghA .lt label{margin:0}
#ghA .lt .full{grid-column:1/-1}
@media(max-width:640px){#ghA .lt{grid-template-columns:1fr 1fr}#ghA .lt .nm{grid-column:1/-1}}
#ghA .hr{display:grid;grid-template-columns:90px repeat(4,minmax(0,1fr)) auto;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid #eee4cc}
#ghA .hr input[type=time]{min-height:40px;border:1px solid #d8cdae;border-radius:8px;padding:2px 4px;width:100%;font-size:15px}
@media(max-width:640px){#ghA .hr{grid-template-columns:1fr 1fr}#ghA .hr span{grid-column:1/-1;font-weight:600}}
#ghA .fams{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
#ghA .fams label{display:flex;gap:6px;align-items:center;border:1px solid #d8cdae;border-radius:999px;padding:6px 10px;margin:0;color:#1b1812;cursor:pointer}
#ghA dialog{border:0;border-radius:14px;padding:0;max-width:min(96vw,720px);width:100%;background:#fbf8f0;color:#1b1812}
#ghA dialog::backdrop{background:#000a}
#ghA .dh{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid #e3d9bf}
#ghA .db{padding:16px 18px;max-height:72vh;overflow:auto}
#ghA .df{padding:12px 18px;border-top:1px solid #e3d9bf;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
#ghA .ph{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#ghA .ph img{width:100%;aspect-ratio:4/3;object-fit:contain;background:#fff;border:1px solid #e3d9bf;border-radius:8px;display:block;margin-top:6px}
#ghA .bx{border:1px dashed #d8cdae;border-radius:8px;aspect-ratio:4/3;display:grid;place-items:center;color:#8b826c;margin-top:6px;font-size:13px;text-align:center;padding:8px}
`;document.head.appendChild(s);
}
function shell(){
  const d=document.createElement('div');d.id='ghA';d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-label','Administrador');
  d.innerHTML=`<div class="hd"><h2>Administrador<small id="ghWho">HR Visión Empresarial Óptica</small></h2>
  <div class="tb" id="ghTabs" hidden><button type="button" data-t="mont" aria-pressed="true">Monturas</button><button type="button" data-t="lent" aria-pressed="false">Lentes y precios</button><button type="button" data-t="dato" aria-pressed="false">Datos de la óptica</button></div>
  <button type="button" class="pub" id="ghPub" hidden disabled>Publicar cambios</button>
  <button type="button" class="lk" id="ghOut" hidden>Salir</button>
  <button type="button" class="lk" id="ghClose">Volver a la página</button></div>
  <div class="bd"><p class="msg" id="ghMsg" role="status"></p><div id="ghBody"></div></div>
  <dialog id="ghDlg"></dialog>`;
  document.body.appendChild(d);
  $('#ghClose').onclick=close;
  $('#ghOut').onclick=()=>{if(dirtyCount()&&!confirm('Tienes cambios sin publicar. ¿Salir de todos modos?'))return;saveCfg(null);cfg=null;M=[];ST=null;orig='';imgs={};render()};
  $('#ghTabs').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tab=b.dataset.t;render()};
  $('#ghPub').onclick=async()=>{
    if(busy)return;busy=true;$('#ghPub').disabled=true;say('Publicando…');
    try{await publish();orig=snapshot();imgs={};say('¡Publicado! La página se actualiza para todos en 1 o 2 minutos.');}
    catch(e){say(e.message,true)}
    busy=false;updPub();
  };
  addEventListener('beforeunload',e=>{if(open&&dirtyCount()){e.preventDefault();e.returnValue=''}});
}
const say=(t,err)=>{const m=$('#ghMsg');m.textContent=t||'';m.className='msg'+(err?' err':'')};
function updPub(){const n=dirtyCount(),b=$('#ghPub');b.disabled=busy||!n;b.textContent=n?`Publicar cambios (${n})`:'Sin cambios por publicar'}

/* ---------- vistas ---------- */
function render(){
  const logged=!!(cfg&&ST);
  $('#ghTabs').hidden=!logged;$('#ghPub').hidden=!logged;$('#ghOut').hidden=!cfg;
  $$('#ghTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tab));
  $('#ghWho').textContent=cfg?`${cfg.owner}/${cfg.repo} · rama ${cfg.branch}`:'HR Visión Empresarial Óptica';
  const B=$('#ghBody');
  if(!cfg)B.innerHTML=loginHTML();
  else if(!ST)B.innerHTML='<p class="help">Cargando datos desde GitHub…</p>';
  else B.innerHTML=tab==='mont'?montHTML():tab==='lent'?lentHTML():datoHTML();
  if(logged)updPub();
}
function loginHTML(){
  const c=last||loadCfg()||{};
  return `<div class="card"><h3>Entrar al panel</h3>
  <p class="help">Este panel guarda los cambios directamente en el repositorio de GitHub de la página. Solo quien tenga la clave (token) puede publicar.</p>
  <form id="ghLogin"><div class="g2">
   <label>Usuario de GitHub (dueño del repositorio)<input class="f" id="lgO" required value="${esc(c.owner||guessOwner())}" autocomplete="username"></label>
   <label>Nombre del repositorio<input class="f" id="lgR" required value="${esc(c.repo||'')}" placeholder="por ejemplo: hr-vision-optica"></label>
   <label>Rama<input class="f" id="lgB" required value="${esc(c.branch||'main')}"></label>
   <label>Clave (token) de GitHub<input class="f" id="lgT" type="password" required autocomplete="current-password" placeholder="github_pat_…" value="${esc(c.token||'')}"></label>
  </div><button class="bt dk" type="submit">Entrar</button></form></div>
  <div class="card help"><h3>¿Cómo creo la clave? (una sola vez)</h3><ol>
   <li>Entra a GitHub, toca tu foto (arriba a la derecha) → <b>Settings</b> → <b>Developer settings</b> (al final del menú) → <b>Personal access tokens</b> → <b>Fine-grained tokens</b> → <b>Generate new token</b>.</li>
   <li>Ponle un nombre (por ejemplo "Panel óptica") y una fecha de vencimiento (puede ser de un año).</li>
   <li>En <b>Repository access</b> elige <b>Only select repositories</b> y escoge solo el repositorio de la página.</li>
   <li>En <b>Permissions → Repository permissions</b>, busca <b>Contents</b> y ponlo en <b>Read and write</b>.</li>
   <li>Toca <b>Generate token</b>, copia la clave (empieza por <code>github_pat_</code>) y pégala aquí. GitHub no te la vuelve a mostrar, así que guárdala en un lugar seguro.</li></ol>
   <p>La clave queda guardada solo en este navegador. Si usas un computador prestado, toca «Salir» al terminar.</p></div>`;
}
function guessOwner(){const h=location.hostname;return h.endsWith('.github.io')?h.split('.')[0]:''}

function montHTML(){
  const q=norm(mQ);
  const list=M.filter(x=>(mView==='pub'?!x.vendida:!!x.vendida)&&(!q||norm([x.marca,x.ref,x.color,x.genero,x.material].join(' ')).includes(q)));
  const nPub=M.filter(x=>!x.vendida).length,nV=M.length-nPub;
  const [m0]=orig?JSON.parse(orig):[[]];const o=new Map(m0.map(x=>[x.id,JSON.stringify(x)]));
  return `<div class="row" style="margin-bottom:12px">
   <div class="row" id="mvT"><button type="button" class="bt ${mView==='pub'?'dk':''}" data-v="pub">En la página (${nPub})</button><button type="button" class="bt ${mView==='ven'?'dk':''}" data-v="ven">Vendidas (${nV})</button></div>
   <button type="button" class="bt gd" data-a="new">+ Nueva montura</button></div>
  <label>Buscar<input class="f" type="search" id="mQ" value="${esc(mQ)}" placeholder="Referencia, marca o color"></label>
  <p class="help">${mView==='pub'?'Toca «Vendida» para quitarla de la página. Puedes cambiar el precio directamente en la casilla.':'Estas no se ven en la página. Toca «Volver a publicar» si vuelve a llegar la referencia.'}</p>
  <div class="ml">${list.map(x=>`<div class="mi ${o.get(x.id)!==JSON.stringify(x)?'chg':''}" data-id="${esc(x.id)}">
    <img src="${esc(preview(x.foto))}" alt="" loading="lazy">
    <div><b>${esc(x.marca)} ${esc(x.ref)}</b><small>${esc([x.color,x.genero,x.material].filter(Boolean).join(' · '))}${x.vendida&&x.vendidaEl?' · vendida el '+esc(x.vendidaEl):''}</small></div>
    <div class="ac">${x.vendida?'':`<input class="pr" inputmode="numeric" data-a="price" value="${x.precio?Number(x.precio).toLocaleString('es-CO'):''}" aria-label="Precio de ${esc(x.marca)} ${esc(x.ref)}" placeholder="Precio">`}
     <button type="button" class="bt" data-a="edit">Editar</button>
     ${x.vendida?`<button type="button" class="bt dk" data-a="unsell">Volver a publicar</button><button type="button" class="bt rd" data-a="del">Eliminar</button>`:`<button type="button" class="bt dk" data-a="sell">Vendida</button>`}</div></div>`).join('')||'<p class="help">No hay monturas en esta vista.</p>'}</div>`;
}
function lensRow(l,k,i,isDef){
  return `<div class="lt" data-k="${k}" data-i="${i}">
   <label class="nm">Nombre<input class="f" data-f="name" value="${esc(l.name)}"></label>
   <label>Desde<input class="f" data-f="min" inputmode="numeric" value="${l.min?Number(l.min).toLocaleString('es-CO'):''}"></label>
   <label>Hasta<input class="f" data-f="max" inputmode="numeric" value="${l.max?Number(l.max).toLocaleString('es-CO'):''}"></label>
   ${isDef?'<span></span>':`<button type="button" class="bt rd" data-a="ldel">Quitar</button>`}
   ${k==='lenses'&&!isDef?`<label class="full">Descripción corta (se ve en la página)<input class="f" data-f="desc" value="${esc(l.desc||'')}"></label>`:''}</div>`;
}
function lentHTML(){
  const defs=(window.HRBase?.DEF_S()?.lenses||[]).map(l=>l.id);
  return `<div class="card"><h3>Tipos de lente</h3><p class="help">Rango de precio en pesos. Los cinco tipos básicos no se pueden quitar, pero sí cambiarles el nombre y los precios.</p>
   ${ST.lenses.map((l,i)=>lensRow(l,'lenses',i,defs.includes(l.id))).join('')}
   <button type="button" class="bt gd" data-a="ladd" data-k="lenses" style="margin-top:12px">+ Agregar tipo de lente</button></div>
  <div class="card"><h3>Adicionales</h3><p class="help">Tratamientos que se suman al lente (antirreflejo, filtro azul…).</p>
   ${ST.extras.map((l,i)=>lensRow(l,'extras',i,false)).join('')}
   <button type="button" class="bt gd" data-a="ladd" data-k="extras" style="margin-top:12px">+ Agregar adicional</button></div>
  <div class="card"><label>Nota de precios (se muestra debajo de los lentes)<textarea class="f" data-s="pricesNote">${esc(ST.pricesNote||'')}</textarea></label></div>`;
}
function datoHTML(){
  const D=window.HRBase?.DAYS||['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
  const fld=(k,l,t='text',ph='')=>`<label>${l}<input class="f" data-s="${k}" type="${t}" value="${esc(k.split('.').reduce((o,p)=>o?.[p],ST)||'')}" placeholder="${esc(ph)}"></label>`;
  return `<div class="card"><h3>Contacto</h3><div class="g2">
   ${fld('whatsapp','WhatsApp (10 dígitos)','tel','3001234567')}${fld('phone','Teléfono que se muestra','tel')}
   ${fld('email','Correo','email')}${fld('address','Dirección')}${fld('city','Ciudad')}${fld('mapsUrl','Enlace de Google Maps (opcional)','url','https://maps.app.goo.gl/…')}</div></div>
  <div class="card"><h3>Horario</h3><p class="help">Si atienden corrido, deja vacía la segunda franja.</p>
   ${ST.hours.map((h,i)=>`<div class="hr" data-h="${i}"><span>${esc(D[i])}</span>
    <input type="time" data-k="o" value="${esc(h.o||'')}" aria-label="${esc(D[i])} abre"><input type="time" data-k="c" value="${esc(h.c||'')}" aria-label="${esc(D[i])} cierra">
    <input type="time" data-k="o2" value="${esc(h.o2||'')}" aria-label="${esc(D[i])} abre en la tarde"><input type="time" data-k="c2" value="${esc(h.c2||'')}" aria-label="${esc(D[i])} cierra en la tarde">
    <label style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-k="x" ${h.x?'checked':''}> Cerrado</label></div>`).join('')}</div>
  <div class="card"><h3>Redes sociales</h3><div class="g2">${fld('social.instagram','Instagram','url','https://www.instagram.com/…')}${fld('social.facebook','Facebook','url')}${fld('social.tiktok','TikTok','url')}</div></div>
  <div class="card"><h3>Nuestra historia</h3><label>Texto (separa los párrafos con una línea en blanco)<textarea class="f" data-s="story" rows="8">${esc(ST.story||'')}</textarea></label>
   ${fld('video.url','Enlace del video para llegar (opcional)','url')}</div>`;
}

/* ---------- edición de una montura ---------- */
function famsFrom(c){const n=norm(c);const f=FAM_RX.filter(([,r])=>r.test(n)).map(([k])=>k);if(f.length>1&&f.includes('Transparente')&&!n.startsWith('transparent'))f.splice(f.indexOf('Transparente'),1);return f}
function editDlg(x){
  const isNew=!x;
  const m=x?clone(x):{id:'m'+Date.now().toString(36),marca:'',ref:'',color:'',familias:[],genero:'Mujer',material:'Acetato',precio:0,grupo:'',foto:'',lado:''};
  const pend={};
  const d=$('#ghDlg');
  d.innerHTML=`<form method="dialog" id="edF"><div class="dh"><b>${isNew?'Nueva montura':'Editar montura'}</b><button type="button" class="bt" data-x>Cerrar</button></div>
  <div class="db"><div class="g2">
   <label>Marca<input class="f" id="eMa" required value="${esc(m.marca)}"></label>
   <label>Referencia<input class="f" id="eRe" required value="${esc(m.ref)}"></label>
   <label>Color<input class="f" id="eCo" value="${esc(m.color)}" placeholder="Negro metálico"></label>
   <label>Precio<input class="f" id="ePr" inputmode="numeric" value="${m.precio?Number(m.precio).toLocaleString('es-CO'):''}"></label>
   <label>Para<select class="f" id="eGe"><option value="">Sin especificar</option>${GENS.map(g=>`<option ${g===m.genero?'selected':''}>${g}</option>`).join('')}</select></label>
   <label>Material<input class="f" id="eMt" list="eMats" value="${esc(m.material)}"><datalist id="eMats">${MATS.map(x=>`<option value="${x}">`).join('')}</datalist></label></div>
   <label>Colores para el filtro<div class="fams" id="eFa">${FAMS.map(f=>`<label><input type="checkbox" value="${esc(f)}" ${m.familias.includes(f)?'checked':''}>${esc(f)}</label>`).join('')}</div></label>
   <div class="ph">${[['foto','Foto de frente'],['lado','Foto de lado']].map(([k,l])=>`<label>${l}${isNew?' (obligatoria)':''}<input type="file" accept="image/*" data-p="${k}" class="f" style="padding:6px">
     <div id="pv_${k}">${m[k]?`<img src="${esc(preview(m[k]))}" alt="">`:'<div class="bx">Sin foto. Tómala sobre fondo blanco.</div>'}</div></label>`).join('')}</div>
   <p class="help" id="eMsg"></p></div>
  <div class="df"><button type="button" class="bt" data-x>Cancelar</button><button type="submit" class="bt dk">${isNew?'Agregar':'Guardar'}</button></div></form>`;
  $$('[data-x]',d).forEach(b=>b.onclick=()=>d.close());
  $('#eCo',d).addEventListener('change',e=>{const f=famsFrom(e.target.value);if(f.length)$$('#eFa input',d).forEach(c=>c.checked=f.includes(c.value))});
  $$('input[type=file]',d).forEach(inp=>inp.addEventListener('change',async()=>{
    const k=inp.dataset.p,f=inp.files[0];if(!f)return;$('#eMsg',d).textContent='Preparando foto…';
    try{
      const base=(slug(`${$('#eMa',d).value}-${$('#eRe',d).value}-${$('#eCo',d).value}`)||'montura')+'-'+Date.now().toString(36)+(k==='foto'?'-frente':'-lado');
      const set=await photoSet(f,base);pend[k]={set,path:`img/monturas/${base}.jpg`};
      $('#pv_'+k,d).innerHTML=`<img src="${set[`img/monturas/${base}.jpg`]}" alt="">`;$('#eMsg',d).textContent='';
    }catch(e){$('#eMsg',d).textContent=e.message}
  }));
  $('#edF',d).addEventListener('submit',e=>{
    e.preventDefault();
    m.marca=$('#eMa',d).value.trim();m.ref=$('#eRe',d).value.trim();m.color=$('#eCo',d).value.trim();
    m.precio=num($('#ePr',d).value);m.genero=$('#eGe',d).value;m.material=$('#eMt',d).value.trim();
    m.familias=$$('#eFa input:checked',d).map(c=>c.value);if(!m.familias.length)m.familias=famsFrom(m.color);
    m.grupo=slug(`${m.marca}-${m.ref}`);
    for(const k of ['foto','lado'])if(pend[k]){for(const [p,url] of Object.entries(pend[k].set))imgs[p]=url.split(',')[1];m[k]=pend[k].path}
    if(!m.foto||!m.lado){$('#eMsg',d).textContent='Falta la foto de frente o la de lado.';return}
    if(isNew)M.unshift(m);else M[M.findIndex(y=>y.id===m.id)]=m;
    d.close();mView=m.vendida?'ven':'pub';render();say(isNew?'Montura agregada. Recuerda publicar.':'Cambios guardados. Recuerda publicar.');
  });
  d.showModal();
}

/* ---------- eventos ---------- */
function bind(){
  const B=$('#ghBody');
  B.addEventListener('submit',async e=>{
    if(e.target.id!=='ghLogin')return;e.preventDefault();
    cfg={owner:$('#lgO').value.trim(),repo:$('#lgR').value.trim(),branch:$('#lgB').value.trim()||'main',token:$('#lgT').value.trim()};
    await loadData(true);
  });
  B.addEventListener('click',e=>{
    const b=e.target.closest('[data-a],[data-v]');if(!b)return;
    if(b.dataset.v){mView=b.dataset.v;render();return}
    const a=b.dataset.a,it=b.closest('.mi'),x=it&&M.find(y=>y.id===it.dataset.id);
    if(a==='new')return editDlg(null);
    if(a==='edit'&&x)return editDlg(x);
    if(a==='sell'&&x){x.vendida=true;x.vendidaEl=today();say(`${x.marca} ${x.ref} marcada como vendida. Recuerda publicar.`)}
    if(a==='unsell'&&x){delete x.vendida;delete x.vendidaEl;say(`${x.marca} ${x.ref} vuelve a la página al publicar.`)}
    if(a==='del'&&x){if(!confirm(`¿Eliminar del todo ${x.marca} ${x.ref} (${x.color})? Ya no podrás volver a publicarla.`))return;M=M.filter(y=>y!==x)}
    if(a==='ladd'){const k=b.dataset.k;ST[k].push({id:(k==='lenses'?'l':'x')+Date.now().toString(36),name:k==='lenses'?'Nuevo lente':'Nuevo adicional',min:0,max:0,desc:''})}
    if(a==='ldel'){const r=b.closest('.lt');ST[r.dataset.k].splice(+r.dataset.i,1)}
    render();
  });
  B.addEventListener('input',e=>{
    const t=e.target;
    if(t.id==='mQ'){mQ=t.value;const p=t.selectionStart;render();const n=$('#mQ');n.focus();n.setSelectionRange(p,p);return}
    const lt=t.closest('.lt');
    if(lt){const o=ST[lt.dataset.k][+lt.dataset.i],f=t.dataset.f;o[f]=f==='min'||f==='max'?num(t.value):t.value;updPub();return}
    if(t.dataset.s){const ks=t.dataset.s.split('.');let o=ST;while(ks.length>1){const k=ks.shift();o[k]=o[k]||{};o=o[k]}o[ks[0]]=t.value;updPub();return}
    const hr=t.closest('.hr');
    if(hr){const h=ST.hours[+hr.dataset.h];h[t.dataset.k]=t.type==='checkbox'?t.checked:t.value;updPub();return}
  });
  B.addEventListener('change',e=>{
    const t=e.target;if(t.dataset.a!=='price')return;
    const x=M.find(y=>y.id===t.closest('.mi').dataset.id);x.precio=num(t.value);t.value=x.precio?x.precio.toLocaleString('es-CO'):'';
    t.closest('.mi').classList.add('chg');updPub();
  });
}
async function loadData(fromLogin){
  say('Conectando con GitHub…');render();
  try{
    await gh('');
    const [m,s]=await Promise.all([readJSON('monturas.json'),readJSON('sitio.json')]);
    M=Array.isArray(m)?m:[];ST=s||window.HRBase?.DEF_S()||{};
    ST.hours=(ST.hours||[]).map(h=>Object.assign({o:'',c:'',o2:'',c2:'',x:false},h));ST.lenses=ST.lenses||[];ST.extras=ST.extras||[];ST.social=ST.social||{};ST.video=ST.video||{};
    ST.demo=false;orig=snapshot();imgs={};saveCfg(cfg);say(fromLogin?'Listo. Haz tus cambios y luego toca «Publicar cambios».':'');
  }catch(e){
    if(fromLogin||e.status===401||!ST){last=cfg;cfg=null;if(e.status===401)saveCfg(null)}
    say(e.message,true);
  }
  render();
}

function openPanel(){
  if(!$('#ghA')){css();shell();bind()}
  open=true;$('#ghA').hidden=false;document.body.style.overflow='hidden';
  if(!cfg){cfg=loadCfg();if(cfg)return loadData(false)}
  render();
}
function close(){
  if(dirtyCount()&&!confirm('Tienes cambios sin publicar. Si vuelves a la página no se pierden, pero recuerda publicarlos. ¿Continuar?'))return;
  open=false;$('#ghA').hidden=true;document.body.style.overflow='';
  if(location.hash==='#admin')history.replaceState(null,'',location.pathname+location.search);
}
window.HRAdmin={open:openPanel};
})();
