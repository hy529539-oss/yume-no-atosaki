(()=> {
  const $ = id => document.getElementById(id);
  let ctx=null, master=null, unlocked=false, muted=false, bgmStarted=false, stepTimer=null;
  const bgm=new Audio('./bgm-friday-night.mp3.mp3');
  bgm.loop=true; bgm.preload='auto'; bgm.volume=0.42; bgm.playsInline=true;
  function audioReady(){
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC) return false;
      ctx=new AC(); master=ctx.createGain(); master.gain.value=muted?0:0.72; master.connect(ctx.destination);
    }
    if(ctx.state==='suspended') ctx.resume();
    unlocked=true; return true;
  }
  function tone(freq, endFreq, duration, type, volume, delay=0){
    if(!audioReady()) return;
    const t=ctx.currentTime+delay, o=ctx.createOscillator(), v=ctx.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,t);
    if(endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq),t+duration);
    v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(volume,t+0.008);
    v.gain.exponentialRampToValueAtTime(0.0001,t+duration);
    o.connect(v); v.connect(master); o.start(t); o.stop(t+duration+0.02);
  }
  function noise(duration, low, high, volume){
    if(!audioReady()) return;
    const n=Math.max(1,Math.floor(ctx.sampleRate*duration)), b=ctx.createBuffer(1,n,ctx.sampleRate), a=b.getChannelData(0);
    for(let i=0;i<n;i++) a[i]=(Math.random()*2-1)*(1-i/n);
    const src=ctx.createBufferSource(), f=ctx.createBiquadFilter(), v=ctx.createGain();
    f.type='bandpass'; f.frequency.value=(low+high)/2; f.Q.value=0.7;
    v.gain.setValueAtTime(volume,ctx.currentTime); v.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+duration);
    src.buffer=b; src.connect(f); f.connect(v); v.connect(master); src.start(); src.stop(ctx.currentTime+duration);
  }
  function click(){ tone(680,390,0.055,'triangle',0.12); tone(240,170,0.075,'sine',0.08,0.018); }
  function footstep(){
    if(!audioReady()) return;
    const t=ctx.currentTime;
    tone(92+Math.random()*18,58,0.095,'sine',0.20);
    noise(0.075,100,420,0.10);
    tone(155,95,0.045,'triangle',0.045,0.018);
  }
  function startBgm(){
    audioReady();
    if(bgmStarted) { if(bgm.paused) bgm.play().catch(()=>{}); return; }
    bgmStarted=true;
    bgm.play().catch(()=>{bgmStarted=false;});
  }
  // Browsers may block autoplay until the first touch; try at launch, then unlock on the first user gesture.
  bgm.play().then(()=>{bgmStarted=true;}).catch(()=>{});
  document.addEventListener('pointerdown', startBgm, {once:true, capture:true});
  document.addEventListener('keydown', startBgm, {once:true, capture:true});
  const soundBtn=document.createElement('button');
  soundBtn.type='button'; soundBtn.id='soundToggle'; soundBtn.textContent='♪ 音 ON';
  soundBtn.setAttribute('aria-label','音のオン・オフ');
  Object.assign(soundBtn.style,{position:'absolute',zIndex:'8',top:'8px',right:'8px',padding:'7px 10px',border:'1px solid #b58b63',borderRadius:'18px',background:'#211914d9',color:'#f3dfc4',fontSize:'11px',letterSpacing:'.08em'});
  const frame=$('frame'); if(frame) { frame.appendChild(soundBtn); const credit=document.createElement('div'); credit.textContent='BGM：甘茶の音楽工房「金曜日の夜に」'; Object.assign(credit.style,{position:'absolute',zIndex:'7',left:'8px',bottom:'7px',fontSize:'9px',color:'#d9c4a8',textShadow:'0 1px 3px #000',pointerEvents:'none'}); frame.appendChild(credit); }
  soundBtn.addEventListener('pointerdown',e=>{e.stopPropagation();audioReady();muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:0.72,ctx.currentTime,0.03);bgm.muted=muted;soundBtn.textContent=muted?'♪ 音 OFF':'♪ 音 ON';click();});
  ['start','restart','inspect','act','journal'].forEach(id=>{const el=$(id);if(el)el.addEventListener('pointerdown',()=>{startBgm();click();});});
  const dialog=$('dialog'); if(dialog) dialog.addEventListener('pointerdown',()=>{click();});
  document.querySelectorAll('[data-dir]').forEach(btn=>{
    btn.addEventListener('pointerdown',()=>{startBgm();footstep();clearInterval(stepTimer);stepTimer=setInterval(footstep,145);});
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,()=>clearInterval(stepTimer)));
  });
  window.addEventListener('keydown',e=>{
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){startBgm();footstep();}
    else if(e.key===' '||e.key==='Enter') click();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)bgm.pause();else if(bgmStarted&&unlocked)bgm.play().catch(()=>{});});
  bgm.addEventListener('error',()=>console.warn('BGM file not found: bgm-friday-night.mp3'));
})();