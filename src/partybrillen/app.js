'use strict';

const $ = id=>document.getElementById(id);
const input=$('name'), preview=$('preview');
const selections=Object.fromEntries(ids.map(id=>[id,original(id)]));
const articles={Gestell:'das',Geweih:'das',Schild:'das',Geschenk:'das',Turm:'den',Herz:'das',Glanz:'den',Schnee:'den'};
const currentName=()=>input.value.trim().toLocaleUpperCase('de-DE');
const groups=()=>currentName()?{...models[id].parts,schrift:'Schrift'}:models[id].parts;
const colorName=k=>palette[selections[id][k]][0];
const check='<svg class="icon" aria-hidden="true"><use href="#tick"/></svg>';
let id='D', part='rojo', yaw=-14, pitch=12, pointer=null, frame=0;
function draw(){
  frame=0;
  render(preview,id,selections[id],currentName(),yaw,pitch);
}
function redraw(){
  if(!frame) frame=requestAnimationFrame(draw);
}
function resize(){
  const density=Math.min(window.devicePixelRatio || 1,2.5);
  preview.width=Math.round(preview.clientWidth*density);
  preview.height=Math.round(preview.clientHeight*density);
  redraw();
}
function view(angle=-14,tilt=12){
  yaw=Math.max(-67,Math.min(67,angle));
  pitch=Math.max(-17,Math.min(31,tilt));
  $('gesture').textContent=yaw===-14 && pitch===12 ? 'Zum Drehen ziehen' : 'Ansicht zurücksetzen';
  redraw();
}
function refreshThumb(key){
  const c=$('mini-'+key);
  render(c,key,selections[key],currentName(),0,0,true);
}
function updateLabels(){
  const selection=selections[id];
  const areas=groups();
  if(!areas[part]) part=Object.keys(areas)[0];
  const label=areas[part];
  $('color-label').textContent='Farbe für '+(articles[label] || 'die')+' '+label;
  $('color').textContent=colorName(part);
  for(const btn of $('parts').children){
    const k=btn.dataset.key;
    btn.setAttribute('aria-pressed',String(k===part));
    btn.style.setProperty('--paint',palette[selection[k]][1]);
    btn.setAttribute('aria-label',areas[k]+', '+colorName(k));
  }
  for(const btn of $('palette').children){
    btn.setAttribute('aria-pressed',String(btn.dataset.key===selection[part]));
  }
  preview.setAttribute('aria-label',models[id].title+', '+(currentName()?'Name '+currentName():'ohne Namen')+
    ', Gestell '+colorName(Object.keys(areas)[0])+'. Zum Drehen die Pfeiltasten verwenden.');
}
function makeParts(){
  const btns=Object.entries(groups()).map(([k,label])=>{
    const b=document.createElement('button');
    b.className='part';b.dataset.key=k;b.textContent=label;
    b.onclick=()=>{part=k;updateLabels()};
    return b;
  });
  $('parts').replaceChildren(...btns);
  updateLabels();
}
function choose(next){
  id=next;
  part=Object.keys(models[id].parts)[0];
  $('model').textContent=models[id].title;
  document.documentElement.style.setProperty('--stage',models[id].bg);
  for(const btn of $('models').children)btn.setAttribute('aria-pressed',String(btn.dataset.key===id));
  ensureContrast();
  refreshThumb(id);
  makeParts();
  view();
}
for(const key of ids){
  const model=models[key];
  const b=document.createElement('button');
  b.className='thumb';b.dataset.key=key;
  b.style.setProperty('--tone',model.bg);
  b.title=model.title;
  b.setAttribute('aria-label',model.title);
  b.innerHTML='<canvas aria-hidden="true" width="270" height="210" id="mini-'+key+'"></canvas>'+check+'<span>'+model.title.replace('Weihnachtsknaller','Weihnachts&shy;knaller')+'</span>';
  b.onclick=()=>choose(key);
  $('models').append(b);
  refreshThumb(key);
}
for(const [key,[title,hex]] of Object.entries(palette)){
  const b=document.createElement('button');
  b.className='swatch';b.dataset.key=key;b.title=title;
  b.setAttribute('aria-label',title);
  b.style.setProperty('--paint',hex);
  b.style.setProperty('--tick',['blanco','amarillo','rosa','verde'].includes(key)?'#241d36':'#fff');
  b.innerHTML=check;
  b.onclick=()=>{
    const set=selections[id];
    set[part]=key;
    ensureContrast();
    refreshThumb(id);
    updateLabels();
    redraw();
  };
  $('palette').append(b);
}
function ensureContrast(){
  const set=selections[id],background=models[id].nameBox[4];
  $('feedback').hidden=true;
  if(currentName() && set.schrift===set[background]){
    set.schrift=['amarillo','blanco','rosa','verde'].includes(set[background])?'negro':'blanco';
    $('feedback').textContent='Damit der Name lesbar bleibt, wurde die Schrift auf '+colorName('schrift')+' gesetzt.';
    $('feedback').hidden=false;
  }
}
$('prev').onclick=()=>choose(ids[(ids.indexOf(id)+ids.length-1)%ids.length]);
$('next').onclick=()=>choose(ids[(ids.indexOf(id)+1)%ids.length]);
$('reset').onclick=()=>{
  selections[id]=original(id);
  $('feedback').hidden=true;
  refreshThumb(id);updateLabels();view();
};
let untouched=true;
input.addEventListener('focus',()=>{if(untouched)input.select()});
input.addEventListener('click',()=>{if(untouched) input.select(); untouched=false});
function edit(){
  untouched=false;
  const before=input.value;
  const clean=before.toLocaleUpperCase('de-DE').replace(/[^A-ZÄÖÜ0-9 -]/g,'').slice(0,8);
  const pos=input.selectionStart;
  if(input.value!==clean){
    input.value=clean;
    const target=Math.max(0,pos+clean.length-before.length);
    input.setSelectionRange(target,target);
  }
  $('count').textContent=clean.length+' / 8';
  $('clear').hidden=!before.length || !clean.length;
  ensureContrast();
  if(/[^A-ZÄÖÜ0-9 -]/.test(before.toLocaleUpperCase('de-DE'))){
    $('feedback').textContent='Für den Namen sind A bis Z, Ä, Ö, Ü, Zahlen, Leerzeichen und Bindestriche möglich.';
    $('feedback').hidden=false;
  }
  if($('parts').childElementCount!==Object.keys(groups()).length)makeParts();
  else updateLabels();
  for(const k of ids)refreshThumb(k);
  redraw();
}
input.addEventListener('input',e=>{if(!e.isComposing)edit()});
input.addEventListener('compositionend',edit);
$('clear').onclick=()=>{input.value='';edit();input.focus()};
$('angle').onclick=()=>yaw===-14 && pitch===12 ? view(0,0) : view();
preview.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
  preview.setPointerCapture(e.pointerId);
});
preview.addEventListener('pointermove',e=>{
  if(!pointer || e.pointerId!==pointer.id)return;
  const k=156/preview.clientWidth;
  view(pointer.yaw+(e.clientX-pointer.x)*k,pointer.pitch+(e.clientY-pointer.y)*k*.62);
});
preview.addEventListener('lostpointercapture',()=>{pointer=null});
preview.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-5],ArrowDown:[0,5]};
  if(e.key==='Home'){e.preventDefault();view()}
  if(!Object.hasOwn(delta,e.key))return;
  e.preventDefault();view(yaw+delta[e.key][0],pitch+delta[e.key][1]);
});
$('save').onclick=()=>{
  const canvas=document.createElement('canvas'),art=document.createElement('canvas');
  canvas.width=art.width=1600;canvas.height=1200;art.height=1000;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=models[id].bg;ctx.fillRect(0,0,1600,1200);
  render(art,id,selections[id],currentName(),yaw,pitch);
  ctx.shadowColor='#2218332b';ctx.shadowBlur=22;ctx.shadowOffsetY=20;
  ctx.drawImage(art,0,25);ctx.shadowColor='transparent';
  ctx.textAlign='center';ctx.fillStyle='#221b33';ctx.font='700 75px Barlow, sans-serif';
  ctx.fillText(models[id].title.toUpperCase(),800,1080);
  ctx.font='700 34px DM, sans-serif';ctx.fillText('Stuttgart Partybrillen',800,1140);
  canvas.toBlob(blob=>{
    if(!blob)return;
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='Stuttgart-'+models[id].title+'.png';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  },'image/png');
};
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelectorAll('.dismiss').forEach(b=>b.onclick=()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)dialog.close();
  });
}
$('help').onclick=()=>$('info').showModal();
function message(){
  return ['Hallo! Ich interessiere mich für die Partybrille „'+models[id].title+'“.','',
    currentName()?'Name auf der Brille: '+currentName():'Bitte ohne Namen.',
    ...Object.entries(groups()).map(([k,label])=>label+': '+colorName(k)),
    '','Können wir die Größe und den Versand besprechen? Vielen Dank!'].join('\n');
}
const canShare=typeof navigator.share==='function';
$('share').hidden=!canShare;
if(!canShare)$('out').querySelector('.dialog-body > p').textContent='Kopiere den Text und schick ihn mir als Privatnachricht.';
$('prepare').onclick=()=>{
  $('draft').value=message();
  $('copy').querySelector('span').textContent='Text kopieren';
  $('status').textContent='Du entscheidest, an wen du die Nachricht sendest.';
  $('out').showModal();
};
$('draft').addEventListener('input',()=>{
  $('copy').querySelector('span').textContent='Text kopieren';
  $('status').textContent='';
});
$('copy').onclick=async()=>{
  const text=$('draft').value.trim();
  if(!text){$('status').textContent='Gib zuerst eine Nachricht ein.';return}
  let copied=false;
  try{await navigator.clipboard.writeText(text);copied=true}
  catch {
    $('draft').focus();$('draft').select();
    try{copied=document.execCommand('copy')}catch{}
  }
  $('copy').querySelector('span').textContent=copied?'Kopiert!':'Text kopieren';
  $('status').textContent=copied?'Jetzt kannst du den Text in unseren Chat einfügen.':'Der Text ist markiert. Bitte kopiere ihn über das Menü deines Geräts.';
};
$('share').onclick=async()=>{
  const text=$('draft').value.trim();
  if(!text){$('status').textContent='Gib zuerst eine Nachricht ein.';return}
  try{await navigator.share({text})}
  catch(e){if(e.name!=='AbortError')$('status').textContent='Teilen ist hier nicht möglich. Bitte kopiere den Text.'}
};
choose('D');
resize();
new ResizeObserver(resize).observe(preview);
