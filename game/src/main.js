// NUSARA boot, input, quest interaction, deterministic screenshot scenes.
import { makeState, update, updateSparks, nearestDock, burst } from './entities.js';
import { render } from './render.js';
import { QUESTS, questTarget } from './quest.js';
import { initAudio, chime, coin, splash, fanfare, pop, bird } from './audio.js';
import { isLand } from './world.js';

const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
const params=new URLSearchParams(location.search);
const shot=params.get('shot');
const state=makeState();
const keys={left:false,right:false,up:false,down:false,shift:false};

function resize(){
  if(shot){ canvas.width=1280; canvas.height=480; return; }
  canvas.width=Math.min(1920,innerWidth); canvas.height=Math.min(1200,innerHeight);
}
addEventListener('resize',resize); resize();

function toast(msg){ state.toast=msg; state.toastT=3.2; }
function interact(){
  initAudio();
  const target=questTarget(state);
  if(!state.sailing && target && Math.hypot(state.px-target.x,state.py-target.y)<120){
    const q=QUESTS[state.quest];
    if(!state.carrying){
      state.carrying=true; chime();
      burst(state,target.x,target.y,['#ffd166','#7be0c3','#ffffff']);
      toast(`Loaded: ${q.cargo} — sail to ${q.to.label}!`);
      return;
    }
    state.carrying=false; state.coins+=q.reward; state.quest++;
    coin(); burst(state,target.x,target.y,['#ffb703','#ffd166','#ff7b54'],38);
    if(state.quest>=QUESTS.length){
      state.festival=true; fanfare();
      toast('🎉 The Spice Festival begins!');
      for(let i=0;i<6;i++) setTimeout(()=>{ pop();
        burst(state,state.px+(Math.random()-0.5)*700,state.py-260-Math.random()*160,
          ['#ffcf56','#ff7b54','#7be0c3','#ff9ecb','#c77dff'],42); },i*420);
    } else toast(`Delivered! +${q.reward} coins — next: ${QUESTS[state.quest].title}`);
    return;
  }
  if(state.sailing){
    const near=nearestDock(state.bx,state.by);
    if(near.dist<210){
      state.sailing=false; splash();
      state.px=near.dock.x+(near.dock.x<state.bx?-70:70)*0+ (near.dock.island==='harbor'?-90:60);
      state.py=near.dock.y-40;
      // nudge ashore until on land
      let guard=0;
      while(guard++<40 && !window.__isLand?.(state.px,state.py)) state.px+= (near.dock.island==='harbor'?-14:14);
      toast('Ashore. Follow the golden route!');
    } else toast('Sail closer to a wooden dock to land.');
  } else if(Math.hypot(state.px-state.bx,state.py-state.by)<300){
    state.sailing=true; splash(); toast('Sails up! Steer with WASD, Shift for full sail.');
  }
}
window.__isLand=(x,y)=>!!isLand(x,y,-16);

addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  if(k==='a'||k==='arrowleft') keys.left=true;
  if(k==='d'||k==='arrowright') keys.right=true;
  if(k==='w'||k==='arrowup') keys.up=true;
  if(k==='s'||k==='arrowdown') keys.down=true;
  if(k==='shift') keys.shift=true;
  if(state.mode==='title'&&(k==='enter'||k===' ')){ state.mode='play'; initAudio(); chime(); return; }
  if(k==='e') interact();
  if(k==='m') state.mapOpen=!state.mapOpen;
  if(k==='h') state.help=!state.help;
  if(k==='escape'){ state.mapOpen=false; state.help=false; }
});
addEventListener('keyup',e=>{
  const k=e.key.toLowerCase();
  if(k==='a'||k==='arrowleft') keys.left=false;
  if(k==='d'||k==='arrowright') keys.right=false;
  if(k==='w'||k==='arrowup') keys.up=false;
  if(k==='s'||k==='arrowdown') keys.down=false;
  if(k==='shift') keys.shift=false;
});
canvas.addEventListener('pointerdown',()=>{
  initAudio();
  if(state.mode==='title'){ state.mode='play'; chime(); }
});

// Deterministic screenshot scenes
if(shot==='cover'){
  state.mode='play'; state.t=2.4; state.quest=0; state.carrying=true; state.coins=65;
  state.px=1115; state.py=1535; state.face=1; state.walkPh=2.2;
  state.bx=1300; state.by=1540; state.camx=1030; state.camy=1490;
} else if(shot==='map'){
  state.mode='play'; state.t=2.4; state.quest=2; state.carrying=true; state.coins=180;
  state.px=2400; state.py=1010; state.sailing=true; state.bx=2400; state.by=1010;
  state.camx=2400; state.camy=1010; state.mapOpen=true;
} else if(shot==='sail'){
  state.mode='play'; state.t=3.1; state.quest=2; state.carrying=true; state.coins=180;
  state.sailing=true; state.bx=2560; state.by=1240; state.px=2560; state.py=1240;
  state.bvx=240; state.bvy=90; state.bang=0.36; state.face=1;
  state.camx=2680; state.camy=1240;
  for(let i=0;i<16;i++) state.wakes.push({x:2560-i*34,y:1240-i*11,a:0.55-i*0.028,r:9+i*2.4});
} else if(shot==='festival'){
  state.mode='play'; state.t=4.2; state.quest=6; state.carrying=false; state.coins=495;
  state.festival=true; state.px=760; state.py=1460; state.face=1; state.walkPh=1.1;
  state.bx=1245; state.by=1510; state.camx=760; state.camy=1420;
  state.toast='🎉 The Spice Festival begins!'; state.toastT=99;
  const cols=['#ffcf56','#ff7b54','#7be0c3','#ff9ecb','#c77dff'];
  for(const [fx,fy] of [[430,1230],[760,1180],[1080,1240]]){
    for(let i=0;i<34;i++){
      const a=i/34*Math.PI*2, sp=120+((i*37)%90);
      state.sparks.push({x:fx+Math.cos(a)*sp*0.55,y:fy+Math.sin(a)*sp*0.55,
        vx:Math.cos(a)*36,vy:Math.sin(a)*36+30,life:1,c:cols[i%5]});
    }
  }
  for(const n of state.npcs){ n.x=520+((n.ph*173)%520); n.y=1500+((n.ph*91)%130); }
}

let last=performance.now(), birdT=4;
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  if(!shot){
    if(state.mode==='play') update(state,keys,dt);
    else { state.t+=dt; state.camx=1010+Math.sin(state.t*0.12)*130; state.camy=1420;
      state.px=1010; state.py=1430; state.bx=1245; state.by=1510; state.walkPh=2.2; }
    updateSparks(state,dt);
    birdT-=dt; if(birdT<0){ birdT=5+Math.random()*7; bird(); }
  }
  render(ctx,canvas.width,canvas.height,state,shot);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
