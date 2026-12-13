// ゆめのあとさき 音響エンジン
// BGMファイル＋WebAudio生成の環境音・効果音（雨、軋み、鈴、時計など）。
// 音源はすべてオリジナル生成または既存のBGMファイルのみ。iOS Safari対応:
// AudioContextはユーザー操作（探索開始タップ）後に開始する。
(()=>{
'use strict';
let ctx=null,master=null,rainGain=null,started=false,volume=0.7;
const bgm=new Audio('./bgm-friday-night.mp3.mp3');
bgm.loop=true;bgm.preload='auto';bgm.playsInline=true;
// Footstep: ONE source file, ONE step per play. The file is a loop of many
// steps, so we decode it once and play only the first single step
// (peak at ~0.14s, next step at ~0.72s) as a 0.10s-0.45s segment.
const STEP_FILE='./audio/Footsteps03-1L.mp3',STEP_OFFSET=0.10,STEP_DUR=0.35;
let stepBuffer=null,stepLoading=false,stepSide=1,lastStepAt=0;
function loadStepBuffer(){
 if(stepBuffer||stepLoading||!ctx)return;
 stepLoading=true;
 fetch(STEP_FILE).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
  .then(buf=>{stepBuffer=buf}).catch(()=>{}).finally(()=>{stepLoading=false});
}

function ensureCtx(){
 if(ctx)return true;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return false;
 ctx=new AC();
 master=ctx.createGain();master.gain.value=volume;
 master.connect(ctx.destination);
 return true;
}
function noiseBuffer(sec){
 const buf=ctx.createBuffer(1,ctx.sampleRate*sec,ctx.sampleRate);
 const d=buf.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 return buf;
}
function startRain(){
 const src=ctx.createBufferSource();src.buffer=noiseBuffer(3);src.loop=true;
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;
 const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=250;
 rainGain=ctx.createGain();rainGain.gain.value=0.055;
 src.connect(lp);lp.connect(hp);hp.connect(rainGain);rainGain.connect(master);
 src.start();
 // slow swells so the rain feels alive
 const lfo=ctx.createOscillator();lfo.frequency.value=0.07;
 const lfoGain=ctx.createGain();lfoGain.gain.value=0.018;
 lfo.connect(lfoGain);lfoGain.connect(rainGain.gain);lfo.start();
}
function tone(freq,dur,type='sine',gain=0.12,slideTo=null,delay=0){
 if(!ctx)return;
 const t=ctx.currentTime+delay;
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(freq,t);
 if(slideTo)o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo),t+dur);
 g.gain.setValueAtTime(0,t);
 g.gain.linearRampToValueAtTime(gain,t+0.015);
 g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.05);
}
function noiseHit(dur,freq,gain=0.1,type='bandpass',delay=0){
 if(!ctx)return;
 const t=ctx.currentTime+delay;
 const src=ctx.createBufferSource();src.buffer=noiseBuffer(Math.max(.1,dur));
 const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=1.1;
 const g=ctx.createGain();
 g.gain.setValueAtTime(gain,t);
 g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 src.connect(f);f.connect(g);g.connect(master);src.start(t);src.stop(t+dur+0.05);
}
const sounds={
 click(){tone(660,.07,'triangle',.05)},
 item(){tone(880,.5,'sine',.09);tone(1318,.7,'sine',.06,null,.09);tone(1760,.9,'sine',.035,null,.18)},
 bell(){ // cat bell: bright partials, gentle decay
  tone(2093,1.1,'sine',.07);tone(2637,.8,'sine',.045);tone(3520,.5,'sine',.025);
  tone(2093,.9,'sine',.04,null,.28);tone(2637,.6,'sine',.025,null,.28)},
 creak(){tone(90,.7,'sawtooth',.018,55);noiseHit(.5,300,.03,'lowpass')},
 door(){noiseHit(.35,500,.06,'lowpass');tone(140,.4,'triangle',.05,90,.05);noiseHit(.12,1800,.02,'highpass',.32)},
 tick(){noiseHit(.04,2400,.025,'highpass')},
 drip(){tone(1150,.18,'sine',.03,700)},
 thud(){noiseHit(.25,140,.09,'lowpass')}
};
let ambientTimer=null;
function scheduleAmbient(){
 clearTimeout(ambientTimer);
 ambientTimer=setTimeout(()=>{
  if(started&&document.visibilityState==='visible'){
   const r=Math.random();
   if(r<.4)sounds.creak();
   else if(r<.6)sounds.drip();
   else if(r<.75)sounds.tick();
   else if(r<.85)sounds.thud();
  }
  scheduleAmbient();
 },7000+Math.random()*11000);
}
window.GameAudio={
 start(){
  if(started){if(ctx&&ctx.state==='suspended')ctx.resume();return}
  started=true;
  if(ensureCtx()){ctx.resume();startRain();scheduleAmbient();loadStepBuffer()}
  bgm.volume=0.34*volume;
  bgm.play().catch(()=>{});
 },
 setVolume(v){
  volume=Math.max(0,Math.min(1,v));
  if(master)master.gain.value=volume;
  bgm.volume=0.34*volume;
  bgm.muted=volume===0;
 },
 play(name){if(!started||volume===0)return;if(ensureCtx()&&ctx.state==='suspended')ctx.resume();
  if(sounds[name])sounds[name]()},
 footstep(area,running){
  if(!started||volume===0||!ensureCtx())return;
  if(ctx.state==='suspended')ctx.resume();
  loadStepBuffer();
  const now=performance.now();
  if(now-lastStepAt<160)return;
  lastStepAt=now;
  if(!stepBuffer){noiseHit(.09,area==='kitchen'?700:420,.05,'lowpass');return}
  const src=ctx.createBufferSource();src.buffer=stepBuffer;
  stepSide*=-1;
  src.playbackRate.value=(running?1.18:1.0)*(stepSide>0?1.0:0.94);
  const g=ctx.createGain();g.gain.value=(running?0.85:0.65)*volume;
  const f=ctx.createBiquadFilter();f.type='lowpass';
  f.frequency.value=area==='kitchen'?2600:1800;
  src.connect(f);f.connect(g);g.connect(master);
  src.start(0,STEP_OFFSET,STEP_DUR);
 }
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){bgm.pause();if(ctx)ctx.suspend()}
 else if(started){if(ctx)ctx.resume();bgm.play().catch(()=>{})}
});
// BGM credit (existing asset)
const frame=document.getElementById('frame');
if(frame){
 const credit=document.createElement('div');
 credit.textContent='BGM：甘茶の音楽工房「金曜日の夜に」';
 Object.assign(credit.style,{position:'absolute',zIndex:'6',left:'8px',bottom:'7px',fontSize:'9px',color:'#d9c4a8',textShadow:'0 1px 3px #000',pointerEvents:'none'});
 frame.appendChild(credit);
}
})();
