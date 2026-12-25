// All drawing: sea, islands, landmarks, hero, boat, HUD, map, festival.
import { WORLD, ISLANDS, LANDMARKS, DOCKS, DECOR, HOUSES, LANTERNS, ROUTES, islandPath, rng } from './world.js';
import { QUESTS, questTarget, questHint } from './quest.js';
import { nearestDock } from './entities.js';

function rr(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function shadow(ctx,x,y,rx,ry,a=0.25){ ctx.fillStyle=`rgba(4,40,50,${a})`; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,7); ctx.fill(); }
function text(ctx,s,x,y,size,color='#fff',align='left',weight=800){
  ctx.font=`${weight} ${size}px "Segoe UI",system-ui,sans-serif`;
  ctx.textAlign=align; ctx.textBaseline='middle';
  ctx.fillStyle='rgba(3,35,45,.55)'; ctx.fillText(s,x+2,y+2);
  ctx.fillStyle=color; ctx.fillText(s,x,y);
}

function drawSea(ctx,W,H,state){
  const night=state.festival;
  const g=ctx.createLinearGradient(0,0,0,H);
  if(night){ g.addColorStop(0,'#0b2a4a'); g.addColorStop(0.5,'#0d3a5c'); g.addColorStop(1,'#082238'); }
  else { g.addColorStop(0,'#19b8c9'); g.addColorStop(0.45,'#0e93b8'); g.addColorStop(1,'#0a6d9e'); }
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  // shimmering wave strokes in world space
  ctx.save();
  ctx.translate(W/2-state.camx,H/2-state.camy);
  ctx.strokeStyle=night?'rgba(160,210,255,.20)':'rgba(255,255,255,.30)';
  ctx.lineWidth=2.4; ctx.lineCap='round';
  const x0=Math.floor((state.camx-W/2)/150)*150, x1=state.camx+W/2+150;
  const y0=Math.floor((state.camy-H/2)/110)*110, y1=state.camy+H/2+110;
  for(let gx=x0;gx<x1;gx+=150) for(let gy=y0;gy<y1;gy+=110){
    const r=rng(gx*3+gy*7);
    for(let i=0;i<3;i++){
      const wx=gx+r()*120, wy=gy+r()*90, ph=Math.sin(state.t*1.6+wx*0.02+wy*0.03)*7;
      ctx.beginPath(); ctx.moveTo(wx+ph,wy); ctx.quadraticCurveTo(wx+16+ph,wy-6,wx+34+ph,wy); ctx.stroke();
    }
  }
  // sailing routes
  ctx.strokeStyle='rgba(255,240,190,.35)'; ctx.lineWidth=3; ctx.setLineDash([12,14]);
  for(const [ax,ay,bx,by] of ROUTES){ ctx.beginPath(); ctx.moveTo(ax,ay); ctx.quadraticCurveTo((ax+bx)/2,(ay+by)/2-90,bx,by); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawIsland(ctx,isl,state){
  const night=state.festival;
  // foam + sand rim + grass
  islandPath(ctx,isl,1.045); ctx.fillStyle=night?'rgba(190,225,255,.5)':'rgba(255,255,255,.75)'; ctx.fill();
  islandPath(ctx,isl,1.0);
  const sg=ctx.createRadialGradient(isl.x,isl.y,60,isl.x,isl.y,isl.rx);
  sg.addColorStop(0,night?'#c9a86a':'#ffe3a3'); sg.addColorStop(1,night?'#a8843f':'#f7c873');
  ctx.fillStyle=sg; ctx.fill();
  islandPath(ctx,isl,0.90);
  const gg=ctx.createRadialGradient(isl.x-isl.rx*0.3,isl.y-isl.ry*0.4,40,isl.x,isl.y,isl.rx);
  if(isl.kind==='volcano'){ gg.addColorStop(0,night?'#5d7a52':'#7fae5e'); gg.addColorStop(1,night?'#3d5a3a':'#4e8a4a'); }
  else { gg.addColorStop(0,night?'#2e7d5b':'#4fc96f'); gg.addColorStop(0.6,night?'#256b4c':'#35a95c'); gg.addColorStop(1,night?'#1c563d':'#27854a'); }
  ctx.fillStyle=gg; ctx.fill();
  ctx.save(); islandPath(ctx,isl,0.90); ctx.clip();
  if(isl.kind==='terraces'){
    for(let i=0;i<7;i++){
      ctx.beginPath();
      ctx.ellipse(isl.x,isl.y+40,isl.rx*(0.82-i*0.105),isl.ry*(0.82-i*0.105),0,Math.PI*0.05,Math.PI*0.95);
      ctx.strokeStyle=i%2?'rgba(190,240,140,.85)':'rgba(120,220,190,.8)';
      ctx.lineWidth=17; ctx.stroke();
      ctx.strokeStyle='rgba(60,130,70,.55)'; ctx.lineWidth=3; ctx.stroke();
    }
  }
  if(isl.kind==='mangrove'){
    ctx.fillStyle='rgba(20,110,90,.5)';
    const r=rng(99);
    for(let i=0;i<26;i++){ const x=isl.x+(r()-0.5)*isl.rx*1.5, y=isl.y+(r()-0.5)*isl.ry*1.4;
      ctx.beginPath(); ctx.ellipse(x,y,44+r()*50,20+r()*22,r(),0,7); ctx.fill(); }
  }
  // paths
  ctx.strokeStyle='rgba(240,214,150,.75)'; ctx.lineWidth=15; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(isl.x-isl.rx*0.55,isl.y+isl.ry*0.3);
  ctx.quadraticCurveTo(isl.x,isl.y-isl.ry*0.25,isl.x+isl.rx*0.6,isl.y+isl.ry*0.25); ctx.stroke();
  ctx.restore();
}

function drawPalm(ctx,d,state){
  const sway=Math.sin(state.t*1.3+d.ph)*4;
  shadow(ctx,d.x+8,d.y+6,30*d.s,10*d.s,0.22);
  ctx.strokeStyle='#8a5a33'; ctx.lineWidth=7*d.s; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(d.x,d.y);
  ctx.quadraticCurveTo(d.x+10*d.s,d.y-34*d.s,d.x+20*d.s+sway,d.y-58*d.s); ctx.stroke();
  const tx=d.x+20*d.s+sway, ty=d.y-58*d.s;
  for(let i=0;i<7;i++){
    const a=-Math.PI*0.95+i*0.42+Math.sin(state.t*1.3+d.ph+i)*0.05;
    ctx.strokeStyle=i%2?'#1f9d55':'#27b563'; ctx.lineWidth=6*d.s;
    ctx.beginPath(); ctx.moveTo(tx,ty);
    ctx.quadraticCurveTo(tx+Math.cos(a)*34*d.s,ty+Math.sin(a)*26*d.s-10,tx+Math.cos(a)*54*d.s,ty+Math.sin(a)*40*d.s+14*d.s);
    ctx.stroke();
  }
  ctx.fillStyle='#6b4423';
  ctx.beginPath(); ctx.arc(tx-5,ty+6,5*d.s,0,7); ctx.arc(tx+6,ty+7,5*d.s,0,7); ctx.fill();
}
function drawSpice(ctx,d,state){
  shadow(ctx,d.x+6,d.y+5,30*d.s,10*d.s,0.22);
  ctx.strokeStyle='#6b4423'; ctx.lineWidth=8*d.s; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(d.x,d.y); ctx.lineTo(d.x,d.y-34*d.s); ctx.stroke();
  for(const [ox,oy,r,c] of [[0,-58,36,'#1e8a4c'],[-26,-40,26,'#27a95c'],[26,-42,27,'#35c06a'],[0,-34,28,'#2aa653']]){
    ctx.fillStyle=c; ctx.beginPath(); ctx.arc(d.x+ox*d.s,d.y+oy*d.s,r*d.s,0,7); ctx.fill();
  }
  ctx.fillStyle='#ffb703';
  const r=rng(Math.floor(d.x+d.y));
  for(let i=0;i<9;i++){ ctx.beginPath(); ctx.arc(d.x+(r()-0.5)*70*d.s,d.y-(30+r()*55)*d.s,4.4*d.s,0,7); ctx.fill(); }
}
function drawHouse(ctx,h,state){
  const s=h.s;
  shadow(ctx,h.x+10,h.y+16,58*s,16*s,0.28);
  if(h.stilt){
    ctx.strokeStyle='#7a4a26'; ctx.lineWidth=6*s;
    for(const ox of [-34,-12,14,36]){ ctx.beginPath(); ctx.moveTo(h.x+ox*s,h.y+8*s); ctx.lineTo(h.x+ox*s,h.y+42*s); ctx.stroke(); }
  }
  ctx.fillStyle='#f4e3c2'; rr(ctx,h.x-46*s,h.y-42*s,92*s,56*s,6*s); ctx.fill();
  ctx.strokeStyle='rgba(120,80,40,.5)'; ctx.lineWidth=2; ctx.stroke();
  // woven wall lines
  ctx.strokeStyle='rgba(180,140,90,.45)'; ctx.lineWidth=2;
  for(let i=1;i<4;i++){ ctx.beginPath(); ctx.moveTo(h.x-46*s,h.y-42*s+i*14*s); ctx.lineTo(h.x+46*s,h.y-42*s+i*14*s); ctx.stroke(); }
  // roof
  ctx.fillStyle=h.roof;
  ctx.beginPath(); ctx.moveTo(h.x-60*s,h.y-38*s); ctx.lineTo(h.x,h.y-92*s); ctx.lineTo(h.x+60*s,h.y-38*s); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.16)';
  ctx.beginPath(); ctx.moveTo(h.x,h.y-92*s); ctx.lineTo(h.x+60*s,h.y-38*s); ctx.lineTo(h.x,h.y-38*s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(90,40,20,.6)'; ctx.lineWidth=3*s;
  ctx.beginPath(); ctx.moveTo(h.x-60*s,h.y-38*s); ctx.lineTo(h.x,h.y-92*s); ctx.lineTo(h.x+60*s,h.y-38*s); ctx.stroke();
  // door + glowing window
  ctx.fillStyle='#6b4423'; rr(ctx,h.x-11*s,h.y-22*s,22*s,36*s,4*s); ctx.fill();
  ctx.fillStyle=state.festival?'#ffd166':'#bfe8f5';
  rr(ctx,h.x-36*s,h.y-30*s,18*s,18*s,3*s); ctx.fill();
  rr(ctx,h.x+19*s,h.y-30*s,18*s,18*s,3*s); ctx.fill();
}
function drawVolcano(ctx,state){
  const x=2950,y=560;
  shadow(ctx,x+26,y+120,300,52,0.3);
  const g=ctx.createLinearGradient(x-300,y+130,x+80,y-260);
  g.addColorStop(0,'#5d6b5a'); g.addColorStop(0.55,'#7d8a72'); g.addColorStop(1,'#9aa58e');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(x-320,y+140); ctx.quadraticCurveTo(x-120,y-90,x-58,y-238);
  ctx.lineTo(x+58,y-238); ctx.quadraticCurveTo(x+150,y-60,x+330,y+140); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.moveTo(x+58,y-238); ctx.quadraticCurveTo(x+150,y-60,x+330,y+140); ctx.lineTo(x+60,y+140); ctx.closePath(); ctx.fill();
  // green skirt + lava streaks
  ctx.fillStyle='rgba(46,140,80,.55)';
  ctx.beginPath(); ctx.moveTo(x-320,y+140); ctx.quadraticCurveTo(x,y+40,x+330,y+140); ctx.lineTo(x+330,y+150); ctx.lineTo(x-320,y+150); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#ff7b2e'; ctx.lineWidth=7; ctx.lineCap='round';
  for(const ox of [-30,4,36]){
    ctx.beginPath(); ctx.moveTo(x+ox,y-232);
    ctx.quadraticCurveTo(x+ox*2.4,y-110,x+ox*3.6,y+30); ctx.stroke();
  }
  ctx.fillStyle='#3d2c29'; ctx.beginPath(); ctx.ellipse(x,y-240,62,17,0,0,7); ctx.fill();
  ctx.fillStyle='#ff9e2e'; ctx.beginPath(); ctx.ellipse(x,y-241,44,11,0,0,7); ctx.fill();
  ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.ellipse(x,y-242,24,6,0,0,7); ctx.fill();
  // smoke
  for(let i=0;i<7;i++){
    const ph=(state.t*0.14+i/7)%1;
    ctx.fillStyle=`rgba(240,245,248,${0.5*(1-ph)})`;
    ctx.beginPath(); ctx.arc(x+ph*130+Math.sin(ph*9+i)*14,y-258-ph*190,22+ph*52,0,7); ctx.fill();
  }
}
function drawLighthouse(ctx,state){
  const x=3180,y=1500;
  shadow(ctx,x+14,y+8,64,16,0.3);
  ctx.fillStyle='#8d99ae'; ctx.beginPath(); ctx.ellipse(x,y+6,72,22,0,0,7); ctx.fill();
  for(let i=0;i<5;i++){
    ctx.fillStyle=i%2?'#e63946':'#f8f9fa';
    const w=54-i*6;
    ctx.beginPath();
    ctx.moveTo(x-w/2,y-i*44); ctx.lineTo(x+w/2,y-i*44);
    ctx.lineTo(x+(w-6)/2,y-(i+1)*44); ctx.lineTo(x-(w-6)/2,y-(i+1)*44);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle='#22304a'; rr(ctx,x-24,y-252,48,34,5); ctx.fill();
  ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.arc(x,y-235,13,0,7); ctx.fill();
  ctx.fillStyle='#e63946';
  ctx.beginPath(); ctx.moveTo(x-32,y-252); ctx.lineTo(x,y-292); ctx.lineTo(x+32,y-252); ctx.closePath(); ctx.fill();
  // rotating beam
  const a=state.t*0.5;
  const bg=ctx.createRadialGradient(x,y-235,10,x,y-235,430);
  bg.addColorStop(0,'rgba(255,230,150,.5)'); bg.addColorStop(1,'rgba(255,230,150,0)');
  ctx.fillStyle=bg;
  ctx.beginPath(); ctx.moveTo(x,y-235);
  ctx.lineTo(x+Math.cos(a-0.14)*430,y-235+Math.sin(a-0.14)*430);
  ctx.lineTo(x+Math.cos(a+0.14)*430,y-235+Math.sin(a+0.14)*430);
  ctx.closePath(); ctx.fill();
}
function drawGate(ctx){
  const x=2720,y=820;
  shadow(ctx,x+12,y+10,110,20,0.3);
  ctx.fillStyle='#7c7f7a';
  for(const s of [-1,1]){
    ctx.beginPath();
    ctx.moveTo(x+s*38,y); ctx.lineTo(x+s*86,y); ctx.lineTo(x+s*64,y-170); ctx.lineTo(x+s*30,y-170);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.2)';
    ctx.beginPath(); ctx.moveTo(x+s*60,y); ctx.lineTo(x+s*86,y); ctx.lineTo(x+s*64,y-170); ctx.lineTo(x+s*48,y-170); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#7c7f7a';
    ctx.strokeStyle='rgba(40,45,40,.55)'; ctx.lineWidth=3;
    for(let i=1;i<5;i++){ ctx.beginPath(); ctx.moveTo(x+s*36,y-i*34); ctx.lineTo(x+s*84-i*4*s,y-i*34); ctx.stroke(); }
  }
  ctx.fillStyle='#35a95c';
  ctx.beginPath(); ctx.ellipse(x-58,y-176,44,16,0.2,0,7); ctx.ellipse(x+58,y-176,44,16,-0.2,0,7); ctx.fill();
}
function drawWaterfall(ctx,state){
  const x=2150,y=900;
  ctx.fillStyle='#6e7f72';
  ctx.beginPath(); ctx.moveTo(x-90,y+90); ctx.lineTo(x-40,y-130); ctx.lineTo(x+70,y-130); ctx.lineTo(x+105,y+90); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.moveTo(x+20,y-130); ctx.lineTo(x+70,y-130); ctx.lineTo(x+105,y+90); ctx.lineTo(x+40,y+90); ctx.closePath(); ctx.fill();
  const g=ctx.createLinearGradient(x,y-130,x,y+90);
  g.addColorStop(0,'rgba(220,250,255,.95)'); g.addColorStop(1,'rgba(120,215,245,.85)');
  ctx.fillStyle=g; rr(ctx,x-26,y-128,52,214,16); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=4; ctx.lineCap='round';
  for(let i=0;i<4;i++){
    const off=((state.t*160+i*55)%200);
    ctx.beginPath(); ctx.moveTo(x-16+i*11,y-120+off); ctx.lineTo(x-16+i*11,y-86+off); ctx.stroke();
  }
  ctx.fillStyle='rgba(190,240,255,.9)';
  ctx.beginPath(); ctx.ellipse(x,y+96,86,24,0,0,7); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.85)';
  for(let i=0;i<8;i++){ const ph=(state.t*1.4+i/8)%1;
    ctx.beginPath(); ctx.arc(x-50+i*15,y+84-ph*26,6+ph*9,0,7); ctx.fill(); }
}
function drawMarket(ctx,state){
  const x=700,y=1420;
  for(let i=0;i<4;i++){
    const sx=x-150+i*100, sy=y+((i%2)*36)-10;
    shadow(ctx,sx+6,sy+34,52,12,0.28);
    ctx.fillStyle='#a9713f'; rr(ctx,sx-44,sy,88,38,5); ctx.fill();
    for(let j=0;j<5;j++){
      ctx.fillStyle=j%2?'#f8f9fa':['#e63946','#2a9d8f','#f4a261','#e63946'][i];
      ctx.beginPath();
      ctx.moveTo(sx-52+j*21,sy-6); ctx.lineTo(sx-42+j*21,sy-40); ctx.lineTo(sx-31+j*21,sy-6);
      ctx.closePath(); ctx.fill();
    }
    const cols=['#ffcf56','#e4572e','#7be0c3','#ff9ecb'];
    for(let j=0;j<6;j++){ ctx.fillStyle=cols[(i+j)%4];
      ctx.beginPath(); ctx.arc(sx-32+j*13,sy+14+(j%2)*10,7,0,7); ctx.fill(); }
  }
}
function drawDock(ctx,d){
  ctx.save(); ctx.translate(d.x,d.y);
  ctx.fillStyle='#9a6a3b'; rr(ctx,-70,-16,140,32,6); ctx.fill();
  ctx.strokeStyle='rgba(70,45,20,.6)'; ctx.lineWidth=3;
  for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.moveTo(i*20,-16); ctx.lineTo(i*20,16); ctx.stroke(); }
  ctx.fillStyle='#6b4423';
  for(const [ox,oy] of [[-58,-22],[58,-22],[-58,22],[58,22]]){ ctx.beginPath(); ctx.arc(ox,oy,7,0,7); ctx.fill(); }
  ctx.restore();
}

export function drawBoat(ctx,x,y,ang,state,big=1){
  ctx.save(); ctx.translate(x,y); ctx.scale(big,big);
  shadow(ctx,8,20,86,20,0.3);
  ctx.rotate(Math.sin(state.t*1.8)*0.03);
  // hull
  const hg=ctx.createLinearGradient(0,-10,0,44);
  hg.addColorStop(0,'#b07a45'); hg.addColorStop(1,'#7a4a26');
  ctx.fillStyle=hg;
  ctx.beginPath();
  ctx.moveTo(-92,-6); ctx.quadraticCurveTo(-70,38,-18,44); ctx.lineTo(52,44);
  ctx.quadraticCurveTo(96,30,104,-22); ctx.quadraticCurveTo(60,4,0,2);
  ctx.quadraticCurveTo(-60,0,-92,-6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#5d3a1e'; ctx.lineWidth=4; ctx.stroke();
  ctx.strokeStyle='rgba(255,220,170,.5)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-78,14); ctx.quadraticCurveTo(0,30,88,2); ctx.stroke();
  // crates
  ctx.fillStyle='#c98d4e'; rr(ctx,-58,-24,34,30,4); ctx.fill();
  ctx.strokeStyle='#7a4a26'; ctx.lineWidth=3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-58,-24); ctx.lineTo(-24,6); ctx.moveTo(-24,-24); ctx.lineTo(-58,6); ctx.stroke();
  ctx.fillStyle='#a9713f'; rr(ctx,-34,-40,30,26,4); ctx.fill(); ctx.stroke();
  // mast + striped sail
  ctx.strokeStyle='#6b4423'; ctx.lineWidth=7; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(8,8); ctx.lineTo(8,-168); ctx.stroke();
  const billow=Math.sin(state.t*2.2)*7;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(14,-164); ctx.quadraticCurveTo(96+billow,-96,20,-14); ctx.closePath(); ctx.clip();
  for(let i=0;i<6;i++){ ctx.fillStyle=i%2?'#f8f9fa':'#e63946'; ctx.fillRect(8,-170+i*27,110,27); }
  ctx.restore();
  ctx.strokeStyle='rgba(120,30,40,.55)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(14,-164); ctx.quadraticCurveTo(96+billow,-96,20,-14); ctx.closePath(); ctx.stroke();
  // small jib + flag
  ctx.fillStyle='#ffd166';
  ctx.beginPath(); ctx.moveTo(2,-150); ctx.quadraticCurveTo(-52,-90,0,-20); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#2a9d8f';
  ctx.beginPath(); ctx.moveTo(8,-168); ctx.lineTo(46,-158+Math.sin(state.t*6)*3); ctx.lineTo(8,-146); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function drawHero(ctx,x,y,state,scale=1.55){
  const bob=state.sailing?0:Math.abs(Math.sin(state.walkPh))*5;
  const legSwing=state.sailing?0:Math.sin(state.walkPh)*13;
  ctx.save(); ctx.translate(x,y-bob); ctx.scale(state.face*scale,scale);
  shadow(ctx,0,34+bob,30,9,0.3);
  // legs + sandals
  ctx.strokeStyle='#8d5524'; ctx.lineWidth=10; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-4,8); ctx.lineTo(-6+legSwing,32); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6,8); ctx.lineTo(8-legSwing,32); ctx.stroke();
  ctx.fillStyle='#5d3a1e';
  ctx.beginPath(); ctx.ellipse(-4+legSwing,35,9,4,0,0,7); ctx.ellipse(10-legSwing,35,9,4,0,0,7); ctx.fill();
  // sarong + shirt
  ctx.fillStyle='#e63946';
  ctx.beginPath(); ctx.moveTo(-15,-8); ctx.lineTo(16,-8); ctx.lineTo(13,14); ctx.lineTo(-12,14); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#ffd166'; ctx.fillRect(-14,2,29,5);
  ctx.fillStyle='#f4f1de'; rr(ctx,-16,-42,33,36,9); ctx.fill();
  ctx.fillStyle='#2a9d8f'; ctx.fillRect(-16,-20,33,7);
  // woven basket backpack
  ctx.fillStyle='#c98d4e'; rr(ctx,-34,-44,20,38,6); ctx.fill();
  ctx.strokeStyle='#8a5a33'; ctx.lineWidth=2.4;
  for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(-34,-36+i*9); ctx.lineTo(-14,-36+i*9); ctx.stroke(); }
  ctx.fillStyle='#ffb703'; ctx.beginPath(); ctx.arc(-24,-48,9,0,7); ctx.fill();
  ctx.fillStyle='#e4572e'; ctx.beginPath(); ctx.arc(-15,-50,7,0,7); ctx.fill();
  // arms
  ctx.strokeStyle='#a9713f'; ctx.lineWidth=9;
  ctx.beginPath(); ctx.moveTo(12,-34); ctx.lineTo(24,-12+legSwing*0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12,-34); ctx.lineTo(-20,-14-legSwing*0.5); ctx.stroke();
  // head, hair, red headband
  ctx.fillStyle='#b07a45'; ctx.beginPath(); ctx.arc(2,-58,17,0,7); ctx.fill();
  ctx.fillStyle='#2b2118';
  ctx.beginPath(); ctx.arc(0,-64,17,Math.PI*0.95,Math.PI*2.05); ctx.fill();
  ctx.fillStyle='#e63946'; ctx.fillRect(-15,-70,34,9);
  ctx.beginPath(); ctx.moveTo(-15,-66); ctx.lineTo(-30,-56+Math.sin(state.t*5)*3); ctx.lineTo(-14,-58); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#2b2118';
  ctx.beginPath(); ctx.arc(9,-56,2.6,0,7); ctx.fill();
  ctx.strokeStyle='#7a4a26'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.arc(8,-50,6,0.2,1.6); ctx.stroke();
  ctx.fillStyle='rgba(255,120,110,.55)'; ctx.beginPath(); ctx.arc(14,-50,4.4,0,7); ctx.fill();
  ctx.restore();
}
function drawNPC(ctx,n,state){
  const bob=Math.abs(Math.sin(state.t*6+n.ph*4))*3;
  ctx.save(); ctx.translate(n.x,n.y-bob);
  shadow(ctx,0,22+bob,20,7,0.28);
  ctx.strokeStyle='#8d5524'; ctx.lineWidth=7; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-3,4); ctx.lineTo(-5,20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4,4); ctx.lineTo(6,20); ctx.stroke();
  ctx.fillStyle=n.c; rr(ctx,-12,-28,25,34,8); ctx.fill();
  ctx.fillStyle='#b07a45'; ctx.beginPath(); ctx.arc(0,-40,12,0,7); ctx.fill();
  ctx.fillStyle='#e9c46a';
  ctx.beginPath(); ctx.ellipse(0,-50,19,6,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-11,-50); ctx.lineTo(0,-64); ctx.lineTo(11,-50); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawBeacon(ctx,x,y,state,label){
  const pulse=1+Math.sin(state.t*4)*0.12;
  const g=ctx.createLinearGradient(x,y-330,x,y);
  g.addColorStop(0,'rgba(255,209,102,0)'); g.addColorStop(1,'rgba(255,209,102,.55)');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(x-20,y); ctx.lineTo(x-9,y-330); ctx.lineTo(x+9,y-330); ctx.lineTo(x+20,y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#ffd166'; ctx.lineWidth=5;
  ctx.beginPath(); ctx.ellipse(x,y,44*pulse,15*pulse,0,0,7); ctx.stroke();
  ctx.fillStyle='#ffb703'; ctx.beginPath(); ctx.arc(x,y-64+Math.sin(state.t*3)*8,15,0,7); ctx.fill();
  ctx.fillStyle='#fff3d6'; ctx.beginPath(); ctx.arc(x-5,y-70+Math.sin(state.t*3)*8,5,0,7); ctx.fill();
  text(ctx,'!',x,y-64+Math.sin(state.t*3)*8,20,'#7a4a00','center',900);
  if(label) text(ctx,label,x,y+38,19,'#fff7dd','center',800);
}
function drawWorld(ctx,W,H,state){
  drawSea(ctx,W,H,state);
  ctx.save();
  ctx.translate(W/2-state.camx,H/2-state.camy);
  for(const w of state.wakes){
    ctx.strokeStyle=`rgba(255,255,255,${w.a})`; ctx.lineWidth=3.4;
    ctx.beginPath(); ctx.ellipse(w.x,w.y,w.r*1.7,w.r*0.55,0,0,7); ctx.stroke();
  }
  for(const isl of ISLANDS) drawIsland(ctx,isl,state);
  for(const d of DOCKS) drawDock(ctx,d);
  drawWaterfall(ctx,state);
  drawGate(ctx);
  drawMarket(ctx,state);
  const sorted=[...DECOR].sort((a,b)=>a.y-b.y);
  for(const d of sorted){
    if(d.x<state.camx-W/2-160||d.x>state.camx+W/2+160||d.y<state.camy-H/2-220||d.y>state.camy+H/2+160) continue;
    if(d.type==='palm') drawPalm(ctx,d,state);
    else if(d.type==='spice') drawSpice(ctx,d,state);
    else if(d.type==='rock'){ shadow(ctx,d.x+5,d.y+8,30*d.s,10*d.s,0.25);
      ctx.fillStyle='#8d99ae'; ctx.beginPath(); ctx.ellipse(d.x,d.y,30*d.s,19*d.s,0.3,0,7); ctx.fill();
      ctx.fillStyle='#aebacb'; ctx.beginPath(); ctx.ellipse(d.x-8*d.s,d.y-7*d.s,17*d.s,10*d.s,0.3,0,7); ctx.fill(); }
    else if(d.type==='bush'){ ctx.fillStyle='#1f8a4c';
      ctx.beginPath(); ctx.arc(d.x,d.y,20*d.s,0,7); ctx.arc(d.x+17*d.s,d.y+5*d.s,15*d.s,0,7); ctx.fill();
      ctx.fillStyle='#35c06a'; ctx.beginPath(); ctx.arc(d.x-6*d.s,d.y-8*d.s,13*d.s,0,7); ctx.fill(); }
    else { const cols=['#ff7b9c','#ffd166','#ffffff','#c77dff'];
      for(let i=0;i<5;i++){ ctx.fillStyle=cols[(i+Math.floor(d.hue*4))%4];
        ctx.beginPath(); ctx.arc(d.x+(i-2)*11*d.s,d.y+((i*7)%13-6)*d.s,5.4*d.s,0,7); ctx.fill(); } }
  }
  for(const h of [...HOUSES].sort((a,b)=>a.y-b.y)) drawHouse(ctx,h,state);
  drawVolcano(ctx,state);
  drawLighthouse(ctx,state);
  if(state.festival){
    for(const l of LANTERNS){
      const bob=Math.sin(state.t*2.4+l.x*0.05)*5;
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(l.x,l.y-34); ctx.lineTo(l.x,l.y+bob-12); ctx.stroke();
      ctx.fillStyle=l.c; ctx.beginPath(); ctx.ellipse(l.x,l.y+bob,11,14,0,0,7); ctx.fill();
      ctx.fillStyle='rgba(255,240,200,.85)'; ctx.beginPath(); ctx.ellipse(l.x-3,l.y+bob-4,4,6,0,0,7); ctx.fill();
    }
  }
  const target=questTarget(state);
  if(target && state.mode==='play'){
    ctx.strokeStyle='rgba(255,209,102,.85)'; ctx.lineWidth=4.4; ctx.setLineDash([16,13]);
    ctx.lineDashOffset=-state.t*46;
    ctx.beginPath(); ctx.moveTo(state.px,state.py);
    ctx.quadraticCurveTo((state.px+target.x)/2,(state.py+target.y)/2-110,target.x,target.y); ctx.stroke();
    ctx.setLineDash([]);
    drawBeacon(ctx,target.x,target.y,state,target.label);
  }
  for(const n of state.npcs) drawNPC(ctx,n,state);
  if(state.sailing){
    drawBoat(ctx,state.bx,state.by,state.bang,state,1.12);
    drawHero(ctx,state.bx+34,state.by-16,state,1.18);
  } else {
    drawBoat(ctx,state.bx,state.by,0,state,1.12);
    drawHero(ctx,state.px,state.py,state,1.55);
  }
  // birds
  ctx.strokeStyle=state.festival?'rgba(220,235,255,.8)':'rgba(20,60,80,.75)';
  ctx.lineWidth=3; ctx.lineCap='round';
  for(const b of state.birds){
    const flap=Math.sin(state.t*9+b.ph)*7;
    ctx.beginPath();
    ctx.moveTo(b.x-15,b.y-flap); ctx.quadraticCurveTo(b.x-5,b.y+3,b.x,b.y);
    ctx.quadraticCurveTo(b.x+5,b.y+3,b.x+15,b.y-flap); ctx.stroke();
  }
  for(const s of state.sparks){
    ctx.globalAlpha=Math.max(0,s.life); ctx.fillStyle=s.c;
    ctx.beginPath(); ctx.arc(s.x,s.y,4.6,0,7); ctx.fill();
  }
  ctx.globalAlpha=1;
  ctx.restore();
  // cloud shadows drifting over the scene
  ctx.fillStyle='rgba(6,50,70,.13)';
  for(let i=0;i<5;i++){
    const cx=((state.t*17+i*390)%(W+520))-260, cy=60+((i*173)%Math.max(120,H-140));
    ctx.beginPath(); ctx.ellipse(cx,cy,170,42,0,0,7); ctx.ellipse(cx+90,cy+16,120,34,0,0,7); ctx.fill();
  }
}
function panel(ctx,x,y,w,h){
  ctx.fillStyle='rgba(5,42,56,.82)'; rr(ctx,x,y,w,h,14); ctx.fill();
  ctx.strokeStyle='rgba(255,209,102,.75)'; ctx.lineWidth=2.4; ctx.stroke();
}
function drawMinimap(ctx,W,state){
  const mw=252,mh=168,mx=W-mw-18,my=18;
  panel(ctx,mx-8,my-8,mw+16,mh+16);
  const sx=mw/WORLD.w, sy=mh/WORLD.h;
  ctx.save(); rr(ctx,mx,my,mw,mh,10); ctx.clip();
  const g=ctx.createLinearGradient(mx,my,mx,my+mh);
  g.addColorStop(0,'#1599b8'); g.addColorStop(1,'#0a6d9e');
  ctx.fillStyle=g; ctx.fillRect(mx,my,mw,mh);
  for(const isl of ISLANDS){
    ctx.fillStyle='#f7c873';
    ctx.beginPath(); ctx.ellipse(mx+isl.x*sx,my+isl.y*sy,isl.rx*sx,isl.ry*sy,0,0,7); ctx.fill();
    ctx.fillStyle='#35a95c';
    ctx.beginPath(); ctx.ellipse(mx+isl.x*sx,my+isl.y*sy,isl.rx*sx*0.86,isl.ry*sy*0.86,0,0,7); ctx.fill();
  }
  ctx.strokeStyle='rgba(255,240,190,.6)'; ctx.lineWidth=1.8; ctx.setLineDash([5,5]);
  for(const [ax,ay,bx,by] of ROUTES){ ctx.beginPath(); ctx.moveTo(mx+ax*sx,my+ay*sy); ctx.lineTo(mx+bx*sx,my+by*sy); ctx.stroke(); }
  ctx.setLineDash([]);
  const target=questTarget(state);
  if(target){
    ctx.strokeStyle='#ffd166'; ctx.lineWidth=2.6;
    ctx.beginPath(); ctx.moveTo(mx+state.px*sx,my+state.py*sy); ctx.lineTo(mx+target.x*sx,my+target.y*sy); ctx.stroke();
    ctx.fillStyle='#ffb703'; ctx.beginPath(); ctx.arc(mx+target.x*sx,my+target.y*sy,6.5,0,7); ctx.fill();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
  }
  ctx.fillStyle='#e63946'; ctx.beginPath(); ctx.arc(mx+state.px*sx,my+state.py*sy,6,0,7); ctx.fill();
  ctx.strokeStyle='#fff'; ctx.lineWidth=2.4; ctx.stroke();
  ctx.restore();
  text(ctx,'NUSARA SEA CHART',mx+mw/2,my+mh+2,13,'#ffe9b0','center',800);
  // compass
  const cx=mx-38,cy=my+34;
  ctx.fillStyle='rgba(5,42,56,.82)'; ctx.beginPath(); ctx.arc(cx,cy,27,0,7); ctx.fill();
  ctx.strokeStyle='rgba(255,209,102,.8)'; ctx.lineWidth=2.2; ctx.stroke();
  ctx.fillStyle='#e63946';
  ctx.beginPath(); ctx.moveTo(cx,cy-20); ctx.lineTo(cx+6,cy); ctx.lineTo(cx-6,cy); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#dbeafe';
  ctx.beginPath(); ctx.moveTo(cx,cy+20); ctx.lineTo(cx+6,cy); ctx.lineTo(cx-6,cy); ctx.closePath(); ctx.fill();
  text(ctx,'N',cx,cy-33,15,'#fff','center',900);
}
function drawHUD(ctx,W,H,state){
  const q=QUESTS[state.quest];
  panel(ctx,16,16,378,96);
  text(ctx,q?`QUEST ${state.quest+1}/6 · ${q.title}`:'SPICE FESTIVAL',34,42,21,'#ffd166');
  text(ctx,questHint(state),34,72,17,'#ffffff');
  text(ctx,q?q.brief:'You carried every spice home. The harbor dances tonight!',34,94,13.5,'#bfe3ee','left',600);
  // coins
  panel(ctx,16,124,150,44);
  ctx.fillStyle='#ffb703'; ctx.beginPath(); ctx.arc(44,146,14,0,7); ctx.fill();
  ctx.fillStyle='#ffe29a'; ctx.beginPath(); ctx.arc(40,142,6,0,7); ctx.fill();
  text(ctx,`${state.coins}`,68,147,22,'#fff');
  text(ctx,'coins',112,148,14,'#bfe3ee','left',700);
  drawMinimap(ctx,W,state);
  // controls hint
  panel(ctx,W/2-330,H-52,660,38);
  const near=nearestDock(state.sailing?state.bx:state.px,state.sailing?state.by:state.py);
  const action=state.sailing?(near.dist<190?'E — dock & step ashore':'Sail to a dock to land')
    :(near.dist<230&&Math.hypot(state.px-state.bx,state.py-state.by)<280?'E — board the sailboat':'Walk to the boat at a dock');
  text(ctx,`WASD / Arrows move · Shift hurry · ${action} · M map · H help`,W/2,H-32,16,'#eaf6fb','center',700);
  if(state.toastT>0){
    ctx.globalAlpha=Math.min(1,state.toastT);
    panel(ctx,W/2-260,126,520,52);
    text(ctx,state.toast,W/2,152,21,'#ffe9b0','center',800);
    ctx.globalAlpha=1;
  }
}
function drawMapOverlay(ctx,W,H,state){
  ctx.fillStyle='rgba(3,30,44,.78)'; ctx.fillRect(0,0,W,H);
  const mh=Math.min(H-118,(W-140)*WORLD.h/WORLD.w), mw=mh*WORLD.w/WORLD.h;
  const mx=(W-mw)/2, my=(H-mh)/2+16;
  panel(ctx,mx-16,my-52,mw+32,mh+76);
  text(ctx,'✦  NUSARA — SPICE ROUTE SEA CHART  ✦',W/2,my-28,27,'#ffd166','center',900);
  const sx=mw/WORLD.w, sy=mh/WORLD.h;
  ctx.save(); rr(ctx,mx,my,mw,mh,12); ctx.clip();
  const g=ctx.createLinearGradient(mx,my,mx,my+mh);
  g.addColorStop(0,'#1ab3c6'); g.addColorStop(0.5,'#0e93b8'); g.addColorStop(1,'#0a6d9e');
  ctx.fillStyle=g; ctx.fillRect(mx,my,mw,mh);
  ctx.strokeStyle='rgba(255,255,255,.16)'; ctx.lineWidth=1.4;
  for(let i=1;i<8;i++){ ctx.beginPath(); ctx.moveTo(mx+mw*i/8,my); ctx.lineTo(mx+mw*i/8,my+mh); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx,my+mh*i/8); ctx.lineTo(mx+mw,my+mh*i/8); ctx.stroke(); }
  ctx.strokeStyle='rgba(255,240,190,.75)'; ctx.lineWidth=3; ctx.setLineDash([11,10]);
  for(const [ax,ay,bx,by] of ROUTES){ ctx.beginPath(); ctx.moveTo(mx+ax*sx,my+ay*sy);
    ctx.quadraticCurveTo(mx+(ax+bx)/2*sx,my+((ay+by)/2-90)*sy,mx+bx*sx,my+by*sy); ctx.stroke(); }
  ctx.setLineDash([]);
  for(const isl of ISLANDS){
    ctx.fillStyle='rgba(255,255,255,.8)';
    ctx.beginPath(); ctx.ellipse(mx+isl.x*sx,my+isl.y*sy,isl.rx*sx*1.05,isl.ry*sy*1.05,0,0,7); ctx.fill();
    ctx.fillStyle='#ffe3a3';
    ctx.beginPath(); ctx.ellipse(mx+isl.x*sx,my+isl.y*sy,isl.rx*sx,isl.ry*sy,0,0,7); ctx.fill();
    ctx.fillStyle=isl.kind==='volcano'?'#6f9a5e':'#35a95c';
    ctx.beginPath(); ctx.ellipse(mx+isl.x*sx,my+isl.y*sy,isl.rx*sx*0.87,isl.ry*sy*0.87,0,0,7); ctx.fill();
    text(ctx,isl.name,mx+isl.x*sx,my+isl.y*sy-8,19,'#ffffff','center',900);
    text(ctx,isl.sub,mx+isl.x*sx,my+isl.y*sy+15,14,'#eaffea','center',700);
  }
  for(const lm of LANDMARKS){
    ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.arc(mx+lm.x*sx,my+lm.y*sy,5.5,0,7); ctx.fill();
    ctx.strokeStyle='#7a4a00'; ctx.lineWidth=1.6; ctx.stroke();
    text(ctx,lm.name,mx+lm.x*sx,my+lm.y*sy+19,13,'#fff7dd','center',800);
  }
  const target=questTarget(state);
  if(target){
    ctx.strokeStyle='#ffb703'; ctx.lineWidth=4.4; ctx.setLineDash([15,11]);
    ctx.beginPath(); ctx.moveTo(mx+state.px*sx,my+state.py*sy);
    ctx.quadraticCurveTo(mx+(state.px+target.x)/2*sx,my+((state.py+target.y)/2-130)*sy,mx+target.x*sx,my+target.y*sy);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#ffb703'; ctx.beginPath(); ctx.arc(mx+target.x*sx,my+target.y*sy,11,0,7); ctx.fill();
    ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke();
    text(ctx,'!',mx+target.x*sx,my+target.y*sy,16,'#7a4a00','center',900);
  }
  ctx.fillStyle='#e63946'; ctx.beginPath(); ctx.arc(mx+state.px*sx,my+state.py*sy,9,0,7); ctx.fill();
  ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke();
  text(ctx,'YOU',mx+state.px*sx,my+state.py*sy+24,14,'#ffffff','center',900);
  ctx.restore();
  text(ctx,'Gold route = your delivery · M or Esc to close',W/2,my+mh+14,16,'#bfe3ee','center',700);
}
function drawTitle(ctx,W,H,state,cover){
  // sky band + sun for the cover composition
  const g=ctx.createLinearGradient(0,0,0,H*0.42);
  g.addColorStop(0,'rgba(255,183,120,.0)'); g.addColorStop(1,'rgba(255,183,120,0)');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H*0.42);
  if(!cover){
    ctx.fillStyle='rgba(255,226,150,.95)';
    ctx.beginPath(); ctx.arc(W-170,86,44,0,7); ctx.fill();
    ctx.fillStyle='rgba(255,246,200,.55)';
    ctx.beginPath(); ctx.arc(W-170,86,66,0,7); ctx.fill();
  }
  // banner (compact on cover so hero + HUD stay clear)
  const bw=cover?470:Math.min(760,W-80), bx=cover?408:(W-bw)/2, bh=cover?104:158;
  ctx.fillStyle='rgba(5,42,56,.78)'; rr(ctx,bx,14,bw,bh,20); ctx.fill();
  ctx.strokeStyle='#ffd166'; ctx.lineWidth=3.4; ctx.stroke();
  ctx.strokeStyle='rgba(255,209,102,.45)'; ctx.lineWidth=1.8; rr(ctx,bx+9,23,bw-18,bh-18,14); ctx.stroke();
  const title='N U S A R A';
  ctx.font=`900 ${cover?54:74}px Georgia,"Times New Roman",serif`;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fillText(title,W/2+4,cover?56:82);
  const tg=ctx.createLinearGradient(0,30,0,118);
  tg.addColorStop(0,'#fff3c4'); tg.addColorStop(0.55,'#ffd166'); tg.addColorStop(1,'#f08c3c');
  ctx.fillStyle=tg; ctx.fillText(title,W/2,cover?52:78);
  text(ctx,'—  S P I C E   R O U T E  —',W/2,cover?94:136,cover?19:24,'#7be0c3','center',800);
  if(!cover){
    text(ctx,'Sail 5 islands · carry 6 spice deliveries · light the harbor festival',W/2,H-96,20,'#ffffff','center',800);
    const pulse=1+Math.sin(state.t*3.4)*0.04;
    ctx.save(); ctx.translate(W/2,H-52); ctx.scale(pulse,pulse);
    ctx.fillStyle='#e63946'; rr(ctx,-170,-26,340,52,26); ctx.fill();
    ctx.strokeStyle='#ffd166'; ctx.lineWidth=3; ctx.stroke();
    text(ctx,'▶  PRESS ENTER TO SAIL',0,1,21,'#ffffff','center',900);
    ctx.restore();
  }
}
function drawHelp(ctx,W,H){
  ctx.fillStyle='rgba(3,30,44,.72)'; ctx.fillRect(0,0,W,H);
  panel(ctx,W/2-330,H/2-190,660,380);
  text(ctx,'HOW TO PLAY',W/2,H/2-140,32,'#ffd166','center',900);
  const lines=[
    'WASD / Arrow keys — walk the islands and steer the sailboat',
    'E — board the boat at a dock, step ashore, pick up & deliver cargo',
    'Shift — hurry on foot, full sail at sea',
    'M — sea chart with your golden delivery route',
    'Follow the beacon pillar and the dashed route to your task.',
    'Six deliveries across five islands light the Spice Festival!',
  ];
  lines.forEach((s,i)=>text(ctx,s,W/2,H/2-84+i*42,18.5,'#eaf6fb','center',650));
  text(ctx,'H or Esc to close',W/2,H/2+158,16,'#bfe3ee','center',700);
}
export function render(ctx,W,H,state,shot){
  drawWorld(ctx,W,H,state);
  // day tint + vignette
  if(state.festival){ ctx.fillStyle='rgba(10,16,54,.30)'; ctx.fillRect(0,0,W,H); }
  else {
    const warm=Math.max(0,Math.sin(state.dayT*Math.PI*2))*0.10;
    ctx.fillStyle=`rgba(255,170,80,${warm})`; ctx.fillRect(0,0,W,H);
  }
  const vg=ctx.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,W*0.72);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(3,26,38,.42)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
  if(state.mode==='title') drawTitle(ctx,W,H,state,shot==='cover');
  else {
    drawHUD(ctx,W,H,state);
    if(shot==='cover') drawTitle(ctx,W,H,state,true);
  }
  if(state.mapOpen) drawMapOverlay(ctx,W,H,state);
  if(state.help) drawHelp(ctx,W,H);
}
