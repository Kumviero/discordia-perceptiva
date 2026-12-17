'use strict';
const $ = (id) => document.getElementById(id);
let obras = [], currentIndex = 0, previousFocus = null;
const overlay = $('work-overlay'), panel = document.querySelector('.work-panel'), lightbox = $('lightbox');
function make(tag, cls, text) { const el = document.createElement(tag); if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el; }
function renderGallery(){
 const grid=$('gallery-grid');grid.replaceChildren();
 obras.forEach((obra,i)=>{
  const card=make('button','work-card');card.type='button';card.setAttribute('aria-label',`Explorar ${obra.titulo}`);
  const figure=make('figure');const img=make('img');img.src=obra.imagen;img.alt=`Ilustración original de ${obra.titulo}`;img.loading='lazy';figure.append(img);
  const info=make('div','card-info');info.append(make('h3','',obra.titulo),make('span','',String(i+1).padStart(2,'0')+' / '+String(obras.length).padStart(2,'0')));
  card.append(figure,info,make('p','',obra.tema));if(formats.length)card.append(make('p','starting-price','Desde '+clp(Math.min(...formats.map(f=>f.price)))+' · Referencial'));card.addEventListener('click',()=>openWork(i));grid.append(card);
 });
}
function openWork(i){
 if(!obras.length)return;currentIndex=(i+obras.length)%obras.length;const o=obras[currentIndex];
 if(overlay.hidden)previousFocus=document.activeElement;
 $('work-counter').textContent=`OBRA ${String(currentIndex+1).padStart(2,'0')} / ${String(obras.length).padStart(2,'0')}`;
 $('work-theme').textContent=o.tema;$('work-title').textContent=o.titulo;$('work-poem').textContent='«'+o.poema+'»';$('work-intro').textContent='«'+o.introduccion+'»';
 $('work-image').src=o.imagen;$('work-image').alt=`Ilustración original de ${o.titulo}`;
 $('work-meta').textContent=[o.autor,o.dimensiones,o.materiales].filter(Boolean).join(' · ');
 $('work-story').textContent=o.relato;
 renderMirror(o);overlay.hidden=false;document.body.classList.add('no-scroll');panel.scrollTop=0;panel.focus();
 if(location.hash!==`#obra/${o.id}`)history.replaceState(null,'',`#obra/${o.id}`);
}
function closeWork(){overlay.hidden=true;lightbox.hidden=true;document.body.classList.remove('no-scroll');history.replaceState(null,'','#galeria');previousFocus?.focus();}
$('close-work').addEventListener('click',closeWork);document.querySelector('[data-close]').addEventListener('click',closeWork);
$('prev-work').addEventListener('click',()=>openWork(currentIndex-1));$('next-work').addEventListener('click',()=>openWork(currentIndex+1));
$('zoom-art').addEventListener('click',()=>{const o=obras[currentIndex];$('lightbox-image').src=o.imagen;$('lightbox-image').alt=`Ilustración ampliada de ${o.titulo}`;lightbox.hidden=false;$('close-lightbox').focus();});
function closeZoom(){lightbox.hidden=true;$('zoom-art').focus();}
$('close-lightbox').addEventListener('click',closeZoom);lightbox.addEventListener('click',e=>{if(e.target===lightbox)closeZoom();});
document.addEventListener('keydown',e=>{
 if($('contemplation').open)return;
 if(e.key==='Escape'){if(!lightbox.hidden)closeZoom();else if(!overlay.hidden)closeWork();}
 if(!['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)&&!overlay.hidden&&lightbox.hidden&&e.key==='ArrowRight')openWork(currentIndex+1);
 if(!overlay.hidden&&lightbox.hidden&&e.key==='ArrowLeft')openWork(currentIndex-1);
 if(!overlay.hidden&&e.key==='Tab'){
  const scope=lightbox.hidden?panel:lightbox;const nodes=[...scope.querySelectorAll('button:not([disabled]),a[href],select:not([disabled]),input:not([disabled]),textarea:not([disabled])')].filter(n=>!n.closest('[hidden]') && n.getClientRects().length);if(!nodes.length)return;
  const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }
});
window.addEventListener('hashchange',()=>{const slug=decodeURIComponent(location.hash.slice(6));if(location.hash.startsWith('#obra/')){const i=obras.findIndex(o=>o.id===slug);if(i>=0)openWork(i);}else if(!overlay.hidden){overlay.hidden=true;lightbox.hidden=true;document.body.classList.remove('no-scroll');}});
async function init(){try{const response=await fetch('data/obras.json?v=2.4');if(!response.ok)throw new Error(`HTTP ${response.status}`);obras=await response.json();await loadFormats();renderGallery();renderConstellation();drawImprint();populateContactWorks();if(location.hash.startsWith('#obra/')){const i=obras.findIndex(o=>o.id===decodeURIComponent(location.hash.slice(6)));if(i>=0)openWork(i);}}catch(err){$('gallery-grid').append(make('p','error','No fue posible cargar las obras. Publica el proyecto en GitHub Pages o ejecútalo desde un servidor local (por ejemplo, python -m http.server 8000).'));console.error(err);}}

const emotions=['Inquietud','Curiosidad','Melancolía','Libertad','Confusión','Calma','Miedo','Fascinación','Asombro','Indiferencia'];
const perceptions=new Map();
 try{for(const [id,value] of JSON.parse(sessionStorage.getItem('dp-perceptions')||'[]'))if(value&&Array.isArray(value.emotions))perceptions.set(id,value);}catch(e){}
 function savePerceptions(){try{sessionStorage.setItem('dp-perceptions',JSON.stringify([...perceptions]));}catch(e){}}
let selection=new Set();
function renderMirror(o){
 const saved=perceptions.get(o.id);
 selection=new Set(saved?.emotions||[]);
 $('author-reading').hidden=!saved?.revealed;
 $('mirror-result').textContent=saved?.revealed&&selection.size?'Tu percepción: '+[...selection].join(', '):'';
 const group=$('emotions');group.replaceChildren();
 for(const emotion of emotions){
  const b=make('button','',emotion);b.type='button';b.setAttribute('aria-pressed',String(selection.has(emotion)));
  b.addEventListener('click',()=>{if(selection.has(emotion))selection.delete(emotion);else selection.add(emotion);b.setAttribute('aria-pressed',String(selection.has(emotion)));$('reveal').disabled=!selection.size;});
  group.append(b);
 }
 $('reveal').disabled=!selection.size;
}
function revealReading(skip){
 const o=obras[currentIndex];if(!o)return;
 perceptions.set(o.id,{emotions:skip?(perceptions.get(o.id)?.emotions||[]):[...selection],revealed:true});savePerceptions();
 $('mirror-result').textContent=skip?'Descubre ahora la mirada del artista.':'Tu percepción: '+[...selection].join(', ')+'. Ahora descubre la mirada del artista.';
 $('author-reading').hidden=false;
 renderConstellation();drawImprint();
}
$('reveal').addEventListener('click',()=>revealReading(false));
$('skip-mirror').addEventListener('click',()=>revealReading(true));
function setMode(linear){
 $('constellation').hidden=true;$('gallery-grid').hidden=false;$('constellation-mode').setAttribute('aria-pressed','false');
 $('gallery-grid').classList.toggle('linear',linear);
 $('universe-mode').setAttribute('aria-pressed',String(!linear));
 $('linear-mode').setAttribute('aria-pressed',String(linear));
}
$('universe-mode').addEventListener('click',()=>setMode(false));
$('linear-mode').addEventListener('click',()=>setMode(true));
$('random-work').addEventListener('click',()=>{if(obras.length)openWork(Math.floor(Math.random()*obras.length));});
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let paused=motion.matches;
function updateMotion(){document.documentElement.classList.toggle('motion-off',paused);$('motion-toggle').setAttribute('aria-pressed',String(paused));$('motion-toggle').textContent=paused?'Activar movimiento':'Pausar movimiento';}
$('motion-toggle').addEventListener('click',()=>{paused=!paused;updateMotion();});
updateMotion();
const hero=document.querySelector('.hero');
hero.addEventListener('pointermove',e=>{if(paused||motion.matches)return;const r=hero.getBoundingClientRect();hero.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*35+'px');hero.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*35+'px');});
hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px');});


function renderConstellation(){
 const nodes=$('constellation-nodes'),lines=$('constellation-lines');nodes.replaceChildren();lines.replaceChildren();
 const cols=window.matchMedia('(max-width:760px)').matches?2:3;
 const rows=Math.max(1,Math.ceil(obras.length/cols)),height=rows*255+40;
 $('constellation').style.height=height+'px';
 lines.setAttribute('viewBox','0 0 1000 '+height);
 const points=obras.map((o,i)=>{const row=Math.floor(i/cols),count=Math.min(cols,obras.length-row*cols),col=i%cols;return [(col+.5)*100/count+(count>1?(row%2?3:-3):0),(row*255+147)*100/height];});
 for(let i=0;i<points.length;i++){
  const [x,y]=points[i], [nx,ny]=points[(i+1)%points.length];
  const line=document.createElementNS('http://www.w3.org/2000/svg','line');
  for(const [k,v] of Object.entries({x1:x*10,y1:y*height/100,x2:nx*10,y2:ny*height/100,stroke:'#c7a5ff88','stroke-dasharray':'5 7','stroke-width':1.5}))line.setAttribute(k,v);
  lines.append(line);
  const o=obras[i],b=make('button','constellation-node'+(perceptions.has(o.id)?' visited':''));b.type='button';b.style.setProperty('--x',x+'%');b.style.setProperty('--y',y+'%');
  const img=make('img');img.src=o.imagen;img.alt='';img.loading='lazy';b.append(img,make('strong','',o.titulo));if(formats.length)b.append(make('span','starting-price','Desde '+clp(Math.min(...formats.map(f=>f.price)))));b.setAttribute('aria-label','Explorar '+o.titulo+(perceptions.has(o.id)?', visitada':''));
  b.addEventListener('click',()=>openWork(i));nodes.append(b);
 }
}
$('constellation-mode').addEventListener('click',()=>{$('constellation').hidden=false;$('gallery-grid').hidden=true;for(const id of ['universe-mode','linear-mode'])$(id).setAttribute('aria-pressed','false');$('constellation-mode').setAttribute('aria-pressed','true');});
window.matchMedia('(max-width:760px)').addEventListener('change',renderConstellation);
const contemplation=$('contemplation');
$('contemplate').addEventListener('click',()=>{const o=obras[currentIndex];if(!o)return;$('contemplation-image').src=o.imagen;$('contemplation-image').alt='Ilustración original de '+o.titulo;contemplation.showModal();$('exit-contemplation').focus();});
$('exit-contemplation').addEventListener('click',()=>contemplation.close());
contemplation.addEventListener('close',()=>$('contemplate').focus());
const hues=[12,53,245,155,285,190,345,265,80,0];
function drawImprint(){
 const canvas=$('imprint-canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
 const entries=obras.map(o=>({o,values:perceptions.get(o.id)?.emotions||[]})).filter(e=>e.values.length);
 const total=entries.reduce((n,e)=>n+e.values.length,0);
 $('imprint-status').textContent=entries.length+' de '+obras.length+' obras con emociones registradas.';
 $('download-imprint').disabled=!total;
 $('imprint-legend').textContent=entries.map(e=>e.o.titulo+': '+e.values.join(', ')).join(' · ');
 ctx.fillStyle='#090810';ctx.fillRect(0,0,1000,1000);
 let seed=2166136261;for(const e of entries)for(const ch of e.o.id+e.values.slice().sort().join('|'))seed=Math.imul(seed^ch.charCodeAt(0),16777619);
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<180;i++){ctx.fillStyle='rgba(220,210,255,'+(rand()*.45)+')';ctx.beginPath();ctx.arc(rand()*1000,rand()*1000,rand()*2+.3,0,Math.PI*2);ctx.fill();}
 ctx.save();ctx.translate(500,500);
 entries.forEach((e,i)=>{
  e.values.slice().sort().forEach((v,j)=>{
   const hue=hues[emotions.indexOf(v)]||0, angle=(obras.indexOf(e.o)/Math.max(1,obras.length))*Math.PI*2+j*.29;
   ctx.save();ctx.rotate(angle);ctx.globalCompositeOperation='screen';
   for(let k=0;k<22;k++){ctx.strokeStyle='hsla('+hue+',85%,65%,0.16)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(80+k*6,0,100+k*6,25+j*10+k*3,Math.sin(k*.2)*.4,0,Math.PI*2);ctx.stroke();}
   ctx.restore();
  });
 });
 ctx.strokeStyle='#c7a5ff55';for(const r of [90,210,350,420]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();}ctx.restore();
 ctx.fillStyle='#f5f2e9';ctx.font='24px sans-serif';ctx.fillText('DISCORDIA PERCEPTIVA / HUELLA',45,55);ctx.font='18px sans-serif';ctx.fillText(entries.length+' obras · '+total+' emociones registradas',45,950);
 if(!total){ctx.textAlign='center';ctx.font='26px sans-serif';ctx.fillText('Tu universo comienza con una mirada.',500,500);ctx.textAlign='start';}
}
$('download-imprint').addEventListener('click',()=>{$('imprint-canvas').toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='mi-huella-perceptiva.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');});

const contactForm=$('contact-form'),contactType=$('contact-type'),contactWork=$('contact-work');
function populateContactWorks(){
 contactWork.replaceChildren(new Option('Seleccionar obra',''));
 for(const o of obras)contactWork.add(new Option(o.titulo,o.titulo));
}
function syncContactType(){
 const isQuote=contactType.selectedIndex===0;
 $('contact-work-field').hidden=!isQuote;contactWork.required=isQuote;
}
contactType.addEventListener('change',syncContactType);syncContactType();
$('quote-work').addEventListener('click',()=>{
 const o=obras[currentIndex];if(!o)return;
 contactType.selectedIndex=0;syncContactType();contactWork.value=o.titulo;$('contact-format').value=$('edition-format').value;updateFormatPrices();
 closeWork();location.hash='contacto';$('contact-name').focus({preventScroll:true});
});
contactForm.addEventListener('submit',e=>{
 e.preventDefault();
 const name=$('contact-name').value.trim();
 if(!name){$('contact-name').setCustomValidity('Ingresa tu nombre.');$('contact-name').reportValidity();return;}
 const subject=contactType.value+(contactType.selectedIndex===0?' — '+contactWork.value:'');
 const chosen=contactType.selectedIndex===0?formats.find(f=>f.id===$('contact-format').value):null;
 const message=['Hola Gonzalo, soy '+name+'.','Te contacto desde Discordia Perceptiva.','Motivo: '+subject,chosen?'Formato: '+chosen.size+' · '+chosen.material+' · Precio referencial: '+clp(chosen.price):'', $('contact-message').value.trim(),'Gracias.'].filter(Boolean).join('\n\n');
 if(e.submitter?.id==='contact-email'){location.href='mailto:gonza.cid01@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);}
 else{window.open('https://wa.me/56985969669?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');}
});
$('contact-name').addEventListener('input',()=>$('contact-name').setCustomValidity(''));

let formats=[];
const clp=n=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(n);
async function loadFormats(){
 try{const r=await fetch('data/precios.json?v=2.4');if(!r.ok)throw Error('HTTP '+r.status);const data=await r.json();formats=data.filter(f=>f.id&&f.size&&f.material&&Number.isFinite(f.price)&&f.price>0);}
 catch(e){console.warn('Precios no disponibles',e);}
 for(const id of ['edition-format','contact-format']){
  const select=$(id);select.replaceChildren(new Option('Por definir con el artista',''));
  for(const f of formats)select.add(new Option(f.size+' · '+f.material+' · '+clp(f.price),f.id));
 }
 if(formats.length)$('edition-format').value=formats[0].id;
 updateFormatPrices();
}
function updateFormatPrices(){
 for(const [select,output] of [['edition-format','edition-price'],['contact-format','contact-price']]){
  const f=formats.find(f=>f.id===$(select).value);
  $(output).textContent=f?clp(f.price)+' CLP · Precio referencial':'Consultar precio con el artista';
 }
}
$('edition-format').addEventListener('change',updateFormatPrices);
$('contact-format').addEventListener('change',updateFormatPrices);
init();
