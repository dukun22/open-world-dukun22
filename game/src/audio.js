// Generated WebAudio: sea ambience, chimes, festival pops. No files.
let ctx=null, master=null;
export function initAudio(){
  if(ctx) return;
  try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain(); master.gain.value=0.35; master.connect(ctx.destination);
    // gentle waves: filtered noise with slow LFO
    const len=ctx.sampleRate*2, buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    const src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
    const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420;
    const g=ctx.createGain(); g.gain.value=0.05;
    const lfo=ctx.createOscillator(); lfo.frequency.value=0.12;
    const lg=ctx.createGain(); lg.gain.value=0.03;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(master); src.start(); lfo.start();
  }catch(e){ ctx=null; }
}
function tone(freq,dur,type='sine',vol=0.2,when=0){
  if(!ctx) return;
  const t=ctx.currentTime+when, o=ctx.createOscillator(), g=ctx.createGain();
  o.type=type; o.frequency.value=freq;
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+0.05);
}
export function chime(){ tone(880,0.35,'sine',0.22); tone(1318,0.45,'sine',0.18,0.09); }
export function coin(){ tone(1568,0.18,'triangle',0.2); tone(2093,0.3,'triangle',0.16,0.07); }
export function splash(){ tone(220,0.25,'sine',0.12); tone(160,0.3,'sine',0.1,0.06); }
export function fanfare(){ [523,659,784,1046].forEach((f,i)=>tone(f,0.5,'triangle',0.2,i*0.13)); }

export function pop(){ tone(90+Math.random()*60,0.4,'sine',0.25); tone(1800,0.12,'triangle',0.06,0.05); }
export function bird(){ const b=2400+Math.random()*800; tone(b,0.09,'sine',0.05); tone(b*1.2,0.09,'sine',0.05,0.12); }
