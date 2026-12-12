(()=>{
  const $=id=>document.getElementById(id);
  let muted=false,bgmStarted=false,stepTimer=null;
  const bgm=new Audio('./bgm-friday-night.mp3.mp3');
  bgm.loop=true;bgm.preload='auto';bgm.volume=0.42;bgm.playsInline=true;
  const footsteps=[
    './audio/Footsteps03-1L.mp3',
    './audio/Footsteps03-2L.mp3',
    './audio/Footsteps03-3L.mp3',
    './audio/Footsteps03-4.mp3',
    './audio/Footsteps03-5.mp3',
    './audio/Footsteps03-6.mp3'
  ];
  function playSample(src,volume=0.8){
    if(muted)return;
    const a=new Audio(src);a.preload='auto';a.volume=volume;
    a.play().catch(()=>{});
  }
  function click(){playSample('./audio/button.mp3',0.75);}
  function footstep(){playSample(footsteps[Math.floor(Math.random()*footsteps.length)],0.85);}
  function startBgm(){
    if(bgmStarted){if(bgm.paused&&!muted)bgm.play().catch(()=>{});return;}
    bgmStarted=true;bgm.play().catch(()=>{bgmStarted=false;});
  }
  bgm.play().then(()=>{bgmStarted=true;}).catch(()=>{});
  document.addEventListener('pointerdown',startBgm,{once:true,capture:true});
  document.addEventListener('keydown',startBgm,{once:true,capture:true});
  const soundBtn=document.createElement('button');
  soundBtn.type='button';soundBtn.id='soundToggle';soundBtn.textContent='♪ 音 ON';
  soundBtn.setAttribute('aria-label','音のオン・オフ');
  Object.assign(soundBtn.style,{position:'absolute',zIndex:'8',top:'8px',right:'8px',padding:'7px 10px',border:'1px solid #b58b63',borderRadius:'18px',background:'#211914d9',color:'#f3dfc4',fontSize:'11px',letterSpacing:'.08em'});
  const frame=$('frame');
  if(frame){
    frame.appendChild(soundBtn);
    const credit=document.createElement('div');credit.textContent='BGM：甘茶の音楽工房「金曜日の夜に」';
    Object.assign(credit.style,{position:'absolute',zIndex:'7',left:'8px',bottom:'7px',fontSize:'9px',color:'#d9c4a8',textShadow:'0 1px 3px #000',pointerEvents:'none'});
    frame.appendChild(credit);
  }
  soundBtn.addEventListener('pointerdown',e=>{
    e.stopPropagation();muted=!muted;bgm.muted=muted;
    soundBtn.textContent=muted?'♪ 音 OFF':'♪ 音 ON';
    if(!muted)click();
  });
  ['start','restart','inspect','act','journal'].forEach(id=>{
    const el=$(id);if(el)el.addEventListener('pointerdown',()=>{startBgm();click();});
  });
  const dialog=$('dialog');if(dialog)dialog.addEventListener('pointerdown',click);
  document.querySelectorAll('[data-dir]').forEach(btn=>{
    btn.addEventListener('pointerdown',()=>{
      startBgm();footstep();clearInterval(stepTimer);
      stepTimer=setInterval(footstep,145);
    });
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,()=>clearInterval(stepTimer)));
  });
  window.addEventListener('keydown',e=>{
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){startBgm();footstep();}
    else if(e.key===' '||e.key==='Enter')click();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)bgm.pause();else if(bgmStarted&&!muted)bgm.play().catch(()=>{});
  });
  bgm.addEventListener('error',()=>console.warn('BGM file not found: bgm-friday-night.mp3'));
})();