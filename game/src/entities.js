// Player, boat, NPCs, birds — state + movement with land/sea collision.
import { isLand, NPC_SPOTS, DOCKS, WORLD } from './world.js';
export function makeState(){
  return {
    mode:'title', t:0, dayT:0.32, coins:25, quest:0, carrying:false, festival:false,
    px:820, py:1460, vx:0, vy:0, face:1, walkPh:0, sailing:false,
    bx:1240, by:1500, bang:0, bvx:0, bvy:0,
    camx:820, camy:1460, mapOpen:false, help:false, toast:'', toastT:0,
    npcs:NPC_SPOTS.map((s,i)=>({...s,x:s.x,y:s.y,ph:i*1.7,dir:i%2?1:-1})),
    birds:Array.from({length:14},(_,i)=>({x:(i*263)%WORLD.w,y:(i*389)%WORLD.h,ph:i*0.9,sp:26+(i%5)*7})),
    wakes:[], sparks:[],
  };
}
export function nearestDock(x,y){
  let best=null,bd=1e9;
  for(const d of DOCKS){ const dist=Math.hypot(d.x-x,d.y-y); if(dist<bd){bd=dist;best=d;} }
  return {dock:best,dist:bd};
}
export function update(state, keys, dt){
  state.t+=dt;
  if(!state.festival) state.dayT=(state.dayT+dt/240)%1;
  const ax=(keys.right?1:0)-(keys.left?1:0), ay=(keys.down?1:0)-(keys.up?1:0);
  const len=Math.hypot(ax,ay)||1;
  if(state.sailing){
    const sp=keys.shift?430:290;
    state.bvx+= (ax/len*sp-state.bvx)*Math.min(1,dt*1.6);
    state.bvy+= (ay/len*sp-state.bvy)*Math.min(1,dt*1.6);
    if(!ax&&!ay){ state.bvx*=Math.pow(0.4,dt); state.bvy*=Math.pow(0.4,dt); }
    const nx=state.bx+state.bvx*dt, ny=state.by+state.bvy*dt;
    if(!isLand(nx,state.by,-6)) state.bx=nx; else state.bvx*=-0.25;
    if(!isLand(state.bx,ny,-6)) state.by=ny; else state.bvy*=-0.25;
    state.bx=Math.max(60,Math.min(WORLD.w-60,state.bx));
    state.by=Math.max(60,Math.min(WORLD.h-60,state.by));
    if(Math.hypot(state.bvx,state.bvy)>40){
      state.bang=Math.atan2(state.bvy,state.bvx);
      state.wakes.push({x:state.bx-Math.cos(state.bang)*46,y:state.by-Math.sin(state.bang)*46,a:0.55,r:8});
    }
    state.px=state.bx; state.py=state.by;
  } else {
    const sp=keys.shift?330:215;
    const nx=state.px+ax/len*sp*dt, ny=state.py+ay/len*sp*dt;
    if(ax||ay){
      if(isLand(nx,state.py,-14)) state.px=nx;
      if(isLand(state.px,ny,-14)) state.py=ny;
      state.face=ax<0?-1:ax>0?1:state.face;
      state.walkPh+=dt*11;
    }
  }
  for(const w of state.wakes){ w.a-=dt*0.35; w.r+=dt*26; }
  state.wakes=state.wakes.filter(w=>w.a>0);
  for(const n of state.npcs){
    n.ph+=dt*0.7;
    const nx=n.x+Math.sin(n.ph)*22*dt*n.dir, ny=n.y+Math.cos(n.ph*0.8)*14*dt;
    if(isLand(nx,ny,-20)){ n.x=nx; n.y=ny; }
  }
  for(const b of state.birds){
    b.x+=b.sp*dt; b.y+=Math.sin(state.t*0.8+b.ph)*12*dt;
    if(b.x>WORLD.w+80){ b.x=-80; b.y=(b.y+517)%WORLD.h; }
  }
  const tx=state.sailing?state.bx:state.px, ty=state.sailing?state.by:state.py;
  state.camx+=(tx-state.camx)*Math.min(1,dt*4);
  state.camy+=(ty-state.camy)*Math.min(1,dt*4);
  if(state.toastT>0) state.toastT-=dt;
}

export function burst(state,x,y,colors,n=26){
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, sp=60+Math.random()*190;
    state.sparks.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-70,life:1,c:colors[i%colors.length]});
  }
}
export function updateSparks(state,dt){
  for(const s of state.sparks){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.vy+=240*dt; s.life-=dt*0.8; }
  state.sparks=state.sparks.filter(s=>s.life>0);
}
