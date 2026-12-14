'use strict';
// Each row links a colour control to matching pieces in the preview.
const palette = {
  rojo:     ['Rot', '#f32b3b'],
  rosa:     ['Rosa', '#ff5baa'],
  amarillo: ['Gelb', '#ffc520'],
  verde:    ['Grün', '#19b56a'],
  azul:     ['Blau', '#2171ef'],
  violeta:  ['Violett', '#743add'],
  negro:    ['Schwarz', '#252335'],
  blanco:   ['Weiß', '#fffefa']
};
const models = {
  D: {title:'Rentier', bg:'#d9e8ff', nameBox:[0,-30,51,15,'violeta','blanco',6.3],
    parts: {rojo:'Gestell', amarillo:'Geweih', violeta:'Schild', verde:'Kugeln', blanco:'Details'}},
  C: {title:'Tannenbaum', bg:'#c9f3df', nameBox:[0,-29.4,49,15.4,'rojo','blanco',6.2],
    parts: {violeta:'Gestell', rojo:'Geschenk', verde:'Girlande', amarillo:'Sterne', blanco:'Schnee'}},
  E: {title:'Nikolaus', bg:'#ffded7', nameBox:[0,-24.5,48,12.2,'blanco','violeta',5],
    parts: {blanco:'Gestell', rojo:'Mütze', amarillo:'Sterne', verde:'Blätter', violeta:'Kontur'}},
  G: {title:'Fernsehturm', bg:'#ccecf7', nameBox:[0,-32,56,12,'negro','blanco',9],
    parts: {negro:'Gestell', blanco:'Turm', azul:'Ränder', amarillo:'Sterne', rojo:'Herz'}, board:true},
  F: {title:'Silvester', bg:'#ffe8b7', nameBox:[0,-59,55,12,'violeta','blanco',5.4],
    parts: {violeta:'Gestell', rojo:'Zweien', amarillo:'0 und 7', blanco:'Glanz'}, board:true},
  H: {title:'Weihnachtsknaller', bg:'#ffdaef', nameBox:[-2,-56.5,62,10.6,'blanco','azul',7.9],
    parts: {azul:'Gestell', rojo:'Mütze', rosa:'Zweien', amarillo:'0 und 7', verde:'Girlande', blanco:'Bäume'}}
};
const ids = Object.keys(models);
const original = id => ({...Object.fromEntries(Object.keys(models[id].parts).map(k=>[k,k])),schrift:models[id].nameBox[5]});
const codes = {
  A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
  G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'1f02020202120c',K:'11121418141211',L:'1010101010101f',
  M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',
  S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
  Y:'11110a04040404',Z:'1f01020408101f',Ä:'0a000e111f1111',Ö:'0a000e1111110e',Ü:'0a00111111110e','-':'0000001f000000',
  0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',
  5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',' ':'00000000000000'
};
function mix(hex, amount) {
  const num = parseInt(hex.slice(1),16);
  const c = shift => Math.round(((num>>shift)&255)*(1-Math.abs(amount)) + 255*Math.max(0,amount));
  return 'rgb('+[c(16),c(8),c(0)]+')';
}
function lettering(ctx, name, model, inks) {
  const [x,y,w,h,back]=model.nameBox, front='schrift';
  const stroke = inks[back]===inks[front] ? (['negro','azul','violeta'].includes(inks[back])?'#fff':'#201936') : null;
  const size=Math.min(h/7,w/(name.length*6-1));
  const sx=Math.min(w/(name.length*6-1),size*1.35);
  const sy=Math.min(h/7,size*1.48);
  const path = new Path2D();
  for(let i=0;i<name.length;i++){
    const code = codes[name[i]] || codes[' '];
    for(let j=0;j<7;j++){
      const n=parseInt(code.slice(j*2,j*2+2),16);
      for(let k=0;k<5;k++) if(n & (16>>k)){
        path.rect(x+(i*6+k-(name.length*6-1)/2)*sx-.08*sx,y+(j-3.5)*sy-.08*sy,sx*1.16,sy*1.16);
      }
    }
  }
  ctx.save();
  ctx.translate(.27,.53);
  ctx.fillStyle=stroke || mix(palette[inks[back]][1],-.49);
  ctx.fill(path);
  ctx.translate(-.27,-.53);
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.68;ctx.stroke(path)}
  ctx.fillStyle=palette[inks[front]][1];
  ctx.fill(path);
  ctx.restore();
}
function polygon(rings) {
  const result = new Path2D();
  for(const ring of rings){
    ring.forEach(([x,y],i)=>i ? result.lineTo(x,y) : result.moveTo(x,y));
    result.closePath();
  }
  return result;
}
const previewShapes = {};
for(const id of ids){
  const layers=formes[id].map(([label,key,z,depth,points])=>({key,z,depth,points}));
  if(models[id].board){
    const y=models[id].nameBox[1];
    layers.push({key:models[id].nameBox[4], z:id==='G'?6:0,depth:id==='G'?1.5:3.8, board:true,
      points:[[[-33,y-7],[-30,y-7],[-30,y-10],[30,y-10],[30,y-7],[33,y-7],[33,y+7],[30,y+7],[30,y+10],[-30,y+10],[-30,y+7],[-33,y+7]]]});
  }
  for(const l of layers) l.path=polygon(l.points);
  previewShapes[id]=layers.sort((a,b)=>a.z-b.z);
}
const armPath=polygon(formes.arm);
// Orthographic projection. The arms lie at right angles to the frame.
// Keep the full silhouette in view as the visitor turns the preview.
function render(canvas,id,inks,name,yaw=0,pitch=0,small=false) {
  const width=canvas.width, height=canvas.height, ctx=canvas.getContext('2d');
  ctx.resetTransform();
  ctx.clearRect(0,0,width,height);
  const layers=previewShapes[id], model=models[id];
  const a=yaw*Math.PI/180, b=pitch*Math.PI/180;
  const ca=Math.cos(a), sa=Math.sin(a), cb=Math.cos(b), sb=Math.sin(b);
  let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
  for(const layer of layers){
    if(layer.board && !name) continue;
    for(const [x,y] of layer.points[0]){
      for(const depth of [layer.z,layer.z+layer.depth]){
        const u=x*ca+depth*sa, v=y*cb+sb*(-x*sa+depth*ca);
        left=Math.min(u,left);right=Math.max(u,right);
        top=Math.min(v,top);bottom=Math.max(v,bottom);
      }
    }
  }
  for(const side of [-1,1]){
    for (const [t,y] of formes.arm[0]){
      const x=side*75*ca-t*sa, v=y*cb+sb*(-side*75*sa-t*ca);
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(v,top);bottom=Math.max(v,bottom);
    }
  }
  const scale=Math.min(width*(small ? .95 : .90)/(right-left),height*(small ? .91 : .88)/(bottom-top));
  ctx.save();
  ctx.translate(width/2,height/2);
  ctx.scale(scale,scale);
  ctx.translate(-(left+right)/2,-(top+bottom)/2);
  const origin=ctx.getTransform();
  ctx.lineJoin='round';
  function paint(path,hex,k=0) {
    const grad=ctx.createLinearGradient(-40,-80,30,30);
    grad.addColorStop(0,mix(hex,k+.12));
    grad.addColorStop(.52,mix(hex,k+.012));
    grad.addColorStop(1,mix(hex,k-.105));
    ctx.fillStyle=grad;
    ctx.fill(path,'evenodd');
  }
  for (const side of [-1,1]){
    const hex=palette[inks[layers[0].key]][1];
    const x=side*74;
    const edge=Math.sign(sa || 1)*1.6;
    for(const offset of [-edge,0,edge]) {
      ctx.setTransform(origin);
      ctx.transform(-sa,-sb*ca,0,cb,(x+offset)*ca,-sb*(x+offset)*sa);
      if(Math.abs(sa)>.005)paint(armPath,hex,offset===edge?-.27:-.48);
    }
    ctx.setTransform(origin);
    ctx.strokeStyle=mix(hex,-.42);ctx.lineWidth=3.1;
    ctx.beginPath();
    for(let i=0;i<formes.arm[0].length;i++){
      const [t,y]=formes.arm[0][i], X=x*ca-t*sa,Y=y*cb+sb*(-x*sa-t*ca);
      if(!i)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);
    }
    ctx.closePath();ctx.stroke();
  }
  function plane(z) {
    ctx.setTransform(origin);
    ctx.transform(ca,-sb*sa,0,cb,z*sa,z*ca*sb);
  }
  for(const {key,z,depth,path,board} of layers){
    if(board && !name) continue;
    const col=palette[inks[key]][1];
    plane(z);
    if(z>0 && !small) {
      ctx.save();
      ctx.translate(.25,.55);
      ctx.fillStyle='rgba(36,16,46,.24)';
      ctx.shadowColor='rgba(32,13,44,.27)';
      ctx.shadowBlur=.8*scale;
      ctx.fill(path,'evenodd');
      ctx.restore();
    }
    const steps=small?1:Math.max(1,Math.ceil(depth*Math.hypot(sa,ca*sb)*scale/1.3));
    ctx.fillStyle=mix(col,-.32);
    ctx.strokeStyle=mix(col,-.43);
    ctx.lineWidth=.38;
    for(let i=0;i<steps;i++){
      plane(z+depth*i/steps);
      ctx.fill(path,'evenodd');
      ctx.stroke(path);
    }
    plane(z+depth);
    paint(path,col);
    if(!small){
      ctx.save();
      ctx.clip(path,'evenodd');
      ctx.translate(.12,.27);
      ctx.strokeStyle='rgba(255,255,255,.39)';
      ctx.lineWidth=.57;ctx.stroke(path);
      ctx.translate(-.32,-.54);
      ctx.strokeStyle='rgba(46,8,42,.14)';
      ctx.stroke(path);
      ctx.restore();
    }
  }
  if(name){plane(model.nameBox[6]);lettering(ctx,name,model,inks)}
  ctx.restore();
}
