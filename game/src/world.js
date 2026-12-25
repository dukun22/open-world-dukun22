// NUSARA world data: five islands, landmarks, docks, decor. Deterministic.
export const WORLD = { w: 3600, h: 2400 };
export const ISLANDS = [
  { id:'harbor', name:'Tanjung Layar', sub:'Harbor Town', x:760, y:1500, rx:560, ry:380, seed:11, kind:'town' },
  { id:'terraces', name:'Sawah Bertingkat', sub:'Rice Terraces', x:1850, y:760, rx:620, ry:400, seed:23, kind:'terraces' },
  { id:'volcano', name:'Gunung Api Biru', sub:'Volcano Isle', x:2950, y:620, rx:520, ry:380, seed:37, kind:'volcano' },
  { id:'lighthouse', name:'Titik Mercusuar', sub:'Lighthouse Point', x:3050, y:1650, rx:460, ry:340, seed:41, kind:'lighthouse' },
  { id:'mangrove', name:'Teluk Bakau', sub:'Mangrove Bay', x:1650, y:1850, rx:580, ry:360, seed:53, kind:'mangrove' },
];
export const LANDMARKS = [
  { name:'Harbor Market', x:700, y:1420, icon:'market' },
  { name:'Stilt Houses', x:560, y:1620, icon:'house' },
  { name:'Rice Terraces', x:1780, y:720, icon:'terrace' },
  { name:'Waterfall', x:2150, y:900, icon:'falls' },
  { name:'Volcano', x:2950, y:560, icon:'volcano' },
  { name:'Stone Gate', x:2720, y:820, icon:'gate' },
  { name:'Lighthouse', x:3180, y:1500, icon:'light' },
  { name:'Spice Grove', x:1500, y:1780, icon:'grove' },
  { name:'Mangrove Bay', x:1850, y:1950, icon:'mangrove' },
];
export const DOCKS = [
  { island:'harbor', x:1240, y:1500 }, { island:'terraces', x:1500, y:1050 },
  { island:'volcano', x:2620, y:880 }, { island:'lighthouse', x:2720, y:1600 },
  { island:'mangrove', x:1280, y:1720 },
];
export function rng(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
export function islandRadius(isl, ang){
  const wob = 1 + 0.16*Math.sin(ang*3+isl.seed) + 0.10*Math.sin(ang*5+isl.seed*2.7) + 0.06*Math.sin(ang*8+isl.seed*1.3);
  return wob;
}
export function isLand(x,y,pad=0){
  for(const isl of ISLANDS){
    const dx=(x-isl.x)/(isl.rx+pad), dy=(y-isl.y)/(isl.ry+pad);
    const d=Math.hypot(dx,dy), ang=Math.atan2(dy,dx);
    if(d < islandRadius(isl,ang)) return isl;
  }
  return null;
}
export function islandPath(ctx, isl, scale=1){
  ctx.beginPath();
  for(let i=0;i<=72;i++){
    const ang=i/72*Math.PI*2, r=islandRadius(isl,ang)*scale;
    const px=isl.x+Math.cos(ang)*isl.rx*r, py=isl.y+Math.sin(ang)*isl.ry*r;
    i?ctx.lineTo(px,py):ctx.moveTo(px,py);
  }
  ctx.closePath();
}
// Deterministic decor per island
export const DECOR = [];
for(const isl of ISLANDS){
  const r=rng(isl.seed*997+7);
  const palms = isl.kind==='volcano'?26:70;
  for(let i=0;i<palms;i++){
    const ang=r()*Math.PI*2, d=0.25+r()*0.68;
    const x=isl.x+Math.cos(ang)*isl.rx*d, y=isl.y+Math.sin(ang)*isl.ry*d;
    if(isLand(x,y,-30)) DECOR.push({type:'palm',x,y,s:0.8+r()*0.7,ph:r()*6.28});
  }
  for(let i=0;i<46;i++){
    const ang=r()*Math.PI*2, d=r()*0.85;
    const x=isl.x+Math.cos(ang)*isl.rx*d, y=isl.y+Math.sin(ang)*isl.ry*d;
    if(isLand(x,y,-20)) DECOR.push({type:r()<0.5?'bush':'flowers',x,y,s:0.7+r()*0.9,hue:r()});
  }
  for(let i=0;i<14;i++){
    const ang=r()*Math.PI*2, d=0.55+r()*0.4;
    const x=isl.x+Math.cos(ang)*isl.rx*d, y=isl.y+Math.sin(ang)*isl.ry*d;
    if(!isLand(x,y,10)) DECOR.push({type:'rock',x,y,s:0.6+r()*1.1});
  }
}
export const HOUSES = [];
{
  const r=rng(1234);
  const spots=[[520,1560],[620,1660],[470,1460],[840,1600],[920,1460],[760,1680],[600,1360],[980,1580]];
  for(const [x,y] of spots) HOUSES.push({x,y,s:0.9+r()*0.5,roof:['#e4572e','#d64541','#f08c3c','#c94f30'][Math.floor(r()*4)],stilt:true});
  const village=[[1700,860],[1950,620],[1600,640],[2050,840],[2820,760],[3000,1480],[1560,1900],[1760,1760]];
  for(const [x,y] of village) HOUSES.push({x,y,s:0.8+r()*0.4,roof:['#e4572e','#2e8b74','#f08c3c'][Math.floor(r()*3)],stilt:false});
}
export const NPC_SPOTS = [
  {x:660,y:1480,c:'#e4572e'},{x:780,y:1560,c:'#2e8b74'},{x:560,y:1580,c:'#f2b134'},
  {x:1800,y:780,c:'#7c4dff'},{x:1980,y:700,c:'#e4572e'},{x:1500,y:1820,c:'#2e8b74'},
  {x:3050,y:1580,c:'#f2b134'},{x:880,y:1500,c:'#4361ee'},
];

// Spice trees in the grove + festival lantern strings at the harbor.
{
  const r=rng(777);
  for(let i=0;i<26;i++){
    const x=1380+r()*300, y=1660+r()*240;
    if(isLand(x,y,-24)) DECOR.push({type:'spice',x,y,s:0.9+r()*0.7,ph:r()*6.28});
  }
}
export const LANTERNS = [];
for(let i=0;i<40;i++) LANTERNS.push({x:480+i*16, y:1380+Math.sin(i*0.7)*26, c:['#ffcf56','#ff7b54','#7be0c3','#ff9ecb'][i%4]});
export const ROUTES = [
  [1240,1500,1500,1050],[1500,1050,2620,880],[2620,880,2720,1600],
  [2720,1600,1280,1720],[1280,1720,1240,1500],
];
