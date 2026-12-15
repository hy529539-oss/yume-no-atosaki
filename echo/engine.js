// ゆめごえ (Yumegoe) v1.0 — original formant-synthesis Japanese TTS model.
// No SpeechSynthesis, no external API. Kana -> mora -> glottal source + formant resonators.
(function (global) {
'use strict';
const KANJI = {'静':'しず','廃':'はい','病':'びょう','院':'いん','声':'こえ','音':'おと','合':'ごう','成':'せい','文':'ぶん','章':'しょう','入':'にゅう','力':'りょく','生':'せい','再':'さい','停':'てい','止':'し','速':'そく','高':'たか','低':'ひく','大':'おお','小':'ちい','新':'あたら','古':'ふる','暗':'くら','明':'あか','夜':'よる','朝':'あさ','昼':'ひる','家':'いえ','部':'へ','屋':'や','廊':'ろう','下':'か','扉':'とびら','猫':'ねこ','黒':'くろ','白':'しろ','赤':'あか','青':'あお','雨':'あめ','風':'かぜ','月':'つき','星':'ほし','夢':'ゆめ','心':'こころ','手':'て','足':'あし','目':'め','耳':'みみ','口':'くち','頭':'あたま','体':'からだ','人':'ひと','男':'おとこ','女':'おんな','子':'こ','母':'はは','父':'ちち','友':'とも','先':'さき','今':'いま','日':'ひ','時':'とき','分':'ふん','秒':'びょう','年':'とし','前':'まえ','後':'あと','上':'うえ','中':'なか','外':'そと','内':'うち','左':'ひだり','右':'みぎ','東':'ひがし','西':'にし','南':'みなみ','北':'きた','山':'やま','川':'かわ','海':'うみ','空':'そら','森':'もり','花':'はな','木':'き','水':'みず','火':'ひ','土':'つち','金':'かね','電':'でん','車':'くるま','道':'みち','駅':'えき','店':'みせ','学':'がく','校':'こう','会':'かい','社':'しゃ','仕':'し','事':'こと','話':'はなし','言':'こと','語':'ご','読':'よ','書':'か','見':'み','聞':'き','行':'い','来':'く','帰':'かえ','食':'た','飲':'の','買':'か','売':'う','作':'つく','思':'おも','知':'し','分':'わ','会':'あ','出':'で','入':'はい','開':'あ','閉':'し','立':'た','座':'すわ','歩':'ある','走':'はし','止':'と','動':'うご','働':'はたら','休':'やす','寝':'ね','起':'お','笑':'わら','泣':'な','怒':'おこ','楽':'たの','嬉':'うれ','悲':'かな','怖':'こわ','痛':'いた','暑':'あつ','寒':'さむ','冷':'つめ','暖':'あたた','近':'ちか','遠':'とお','早':'はや','遅':'おそ','多':'おお','少':'すく','強':'つよ','弱':'よわ','重':'おも','軽':'かる','長':'なが','短':'みじか','広':'ひろ','狭':'せま','太':'ふと','細':'ほそ','丸':'まる','四':'よん','角':'かく','円':'えん','万':'まん','千':'せん','百':'ひゃく','十':'じゅう','一':'いち','二':'に','三':'さん','四':'よん','五':'ご','六':'ろく','七':'なな','八':'はち','九':'きゅう','零':'れい','本':'ほん','紙':'かみ','写真':'しゃしん','映画':'えいが','音楽':'おんがく','病院':'びょういん','廃病院':'はいびょういん','静か':'しずか','ここ':'ここ','今日':'きょう','明日':'あした','昨日':'きのう','私':'わたし','僕':'ぼく','彼':'かれ','彼女':'かのじょ','先生':'せんせい','学生':'がくせい','日本':'にほん','東京':'とうきょう','言葉':'ことば','名前':'なまえ','時間':'じかん','天気':'てんき','部屋':'へや','玄関':'げんかん','手紙':'てがみ','写真':'しゃしん','電話':'でんわ','質問':'しつもん','答え':'こたえ','問題':'もんだい','仕事':'しごと','学校':'がっこう','友達':'ともだち','家族':'かぞく','子供':'こども','大人':'おとな','人間':'にんげん','世界':'せかい','社会':'しゃかい','会社':'かいしゃ','店員':'てんいん','駅前':'えきまえ','電車':'でんしゃ','飛行機':'ひこうき','自転車':'じてんしゃ','自動車':'じどうしゃ','図書館':'としょかん','美術館':'びじゅつかん','博物館':'はくぶつかん','動物':'どうぶつ','植物':'しょくぶつ','食べ物':'たべもの','飲み物':'のみもの','買い物':'かいもの','旅行':'りょこう','写真家':'しゃしんか','音楽家':'おんがくか','作家':'さっか','画家':'がか','歌手':'かしゅ','俳優':'はいゆう','声優':'せいゆう','実況':'じっきょう','恐怖':'きょうふ','幽霊':'ゆうれい','怪談':'かいだん','物語':'ものがたり','主人公':'しゅじんこう','探偵':'たんてい','事件':'じけん','真実':'しんじつ','秘密':'ひみつ','記憶':'きおく','約束':'やくそく','希望':'きぼう','絶望':'ぜつぼう','運命':'うんめい','奇跡':'きせき','魔法':'まほう','勇気':'ゆうき','友情':'ゆうじょう','愛情':'あいじょう','幸福':'こうふく','不幸':'ふこう','平和':'へいわ','戦争':'せんそう','歴史':'れきし','未来':'みらい','過去':'かこ','現在':'げんざい','永遠':'えいえん','瞬間':'しゅんかん','沈黙':'ちんもく','静寂':'せいじゃく','闇':'やみ','光':'ひかり','影':'かげ','鈴':'すず','時計':'とけい','鍵':'かぎ','窓':'まど','壁':'かべ','床':'ゆか','天井':'てんじょう','階段':'かいだん','廊下':'ろうか','台所':'だいどころ','寝室':'しんしつ','書斎':'しょさい','浴室':'よくしつ','洗面所':'せんめんじょ','庭':'にわ','門':'もん','橋':'はし','村':'むら','町':'まち','都会':'とかい','田舎':'いなか','島':'しま','港':'みなと','灯台':'とうだい','城':'しろ','寺':'てら','神社':'じんじゃ','教会':'きょうかい','墓地':'ぼち','廃墟':'はいきょ','研究所':'けんきゅうじょ','実験':'じっけん','記録':'きろく','手帳':'てちょう','日記':'にっき','遺体':'いたい','飼い主':'かいぬし','首輪':'くびわ','餌':'えさ','冷蔵庫':'れいぞうこ','姿見':'すがたみ','毛布':'もうふ','写真立て':'しゃしんたて','良い':'よい','散歩':'さんぽ','天気':'てんき','今日':'きょう','明日':'あした','昨日':'きのう','大人':'おとな','子供':'こども','一人':'ひとり','二人':'ふたり','三人':'さんにん','十分':'じゅうぶん','大丈夫':'だいじょうぶ','ありがとう':'ありがとう','すみません':'すみません','お願い':'おねがい','本当':'ほんとう','絶対':'ぜったい','全部':'ぜんぶ','少し':'すこし','たくさん':'たくさん','一番':'いちばん','最初':'さいしょ','最後':'さいご','途中':'とちゅう','一緒':'いっしょ','別々':'べつべつ','様々':'さまざま','色々':'いろいろ'};
function toKana(text){
  let s = String(text||'');
  // longest-match kanji dictionary
  const keys = Object.keys(KANJI).sort((a,b)=>b.length-a.length);
  let out='';
  for(let i=0;i<s.length;){
    let hit=null;
    for(const k of keys){ if(s.startsWith(k,i)){hit=k;break;} }
    if(hit){ out+=KANJI[hit]; i+=hit.length; }
    else { out+=s[i]; i++; }
  }
  // katakana -> hiragana
  out = out.replace(/[\u30a1-\u30f6]/g, c=>String.fromCharCode(c.charCodeAt(0)-0x60));
  out = out.replace(/こんにちは/g,'こんにちわ').replace(/こんばんは/g,'こんばんわ')
           .replace(/は(?=[、。！？\s]|$)/g,'わ').replace(/へ(?=[、。！？\s]|$)/g,'え');
  return out;
}
const VOWEL = {'あ':'a','い':'i','う':'u','え':'e','お':'o'};
const MORA = {};
'あいうえお'.split('').forEach(k=>MORA[k]={c:'',v:VOWEL[k]});
const ROWS = [
 ['かきくけこ','k'],['さしすせそ','s'],['たちつてと','t'],['なにぬねの','n'],
 ['はひふへほ','h'],['まみむめも','m'],['やゆよ','y'],['らりるれろ','r'],
 ['わを','w'],['がぎぐげご','g'],['ざじずぜぞ','z'],['だぢづでど','d'],
 ['ばびぶべぼ','b'],['ぱぴぷぺぽ','p']];
for(const [ks,c] of ROWS){ const vs = ks.length===3?['a','u','o']:['a','i','u','e','o'];
  ks.split('').forEach((k,i)=>MORA[k]={c,v:vs[i]}); }
MORA['し']={c:'sh',v:'i'}; MORA['ち']={c:'ch',v:'i'}; MORA['つ']={c:'ts',v:'u'};
MORA['ふ']={c:'f',v:'u'}; MORA['じ']={c:'j',v:'i'}; MORA['ぢ']={c:'j',v:'i'}; MORA['づ']={c:'z',v:'u'};
const SMALL = {'ゃ':'a','ゅ':'u','ょ':'o','ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o'};
function parseMora(kana){
  const out=[]; const chars=[...kana];
  for(let i=0;i<chars.length;i++){
    const ch=chars[i];
    if(ch==='っ'){ out.push({type:'sokuon'}); continue; }
    if(ch==='ん'){ out.push({type:'n'}); continue; }
    if(ch==='ー'){ out.push({type:'long'}); continue; }
    if('、。！？!?・…'.includes(ch)){ out.push({type:'pause',mark:ch}); continue; }
    if(/\s/.test(ch)){ out.push({type:'pause',mark:' '}); continue; }
    if(MORA[ch]){
      const m={type:'mora',c:MORA[ch].c,v:MORA[ch].v,kana:ch};
      if(i+1<chars.length && SMALL[chars[i+1]] && 'ゃゅょ'.includes(chars[i+1])){
        m.v=SMALL[chars[i+1]]; m.palatal=true; i++;
      }
      out.push(m); continue;
    }
    if(/[A-Za-z]/.test(ch)){ const letters={a:'えー',b:'びー',c:'しー',d:'でぃー',e:'いー',f:'えふ',g:'じー',h:'えいち',i:'あい',j:'じぇー',k:'けー',l:'える',m:'えむ',n:'えぬ',o:'おー',p:'ぴー',q:'きゅー',r:'あーる',s:'えす',t:'てぃー',u:'ゆー',v:'ぶい',w:'だぶりゅー',x:'えっくす',y:'わい',z:'ぜっと'};
      out.push(...parseMora(letters[ch.toLowerCase()])); continue; }
    if(/[0-9]/.test(ch)){ const nums=['れい','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
      out.push(...parseMora(nums[+ch])); continue; }
    // unknown char: skip
  }
  return out;
}
// formants F1,F2,F3 (Hz) — original voice design: slightly bright, doll-like
const FORMANTS = {a:[820,1200,2900], i:[320,2600,3300], u:[380,900,2600], e:[560,2100,3000], o:[500,950,2700]};
function biquadBP(freq,Q,sr){
  const w=2*Math.PI*freq/sr, alpha=Math.sin(w)/(2*Q);
  const b0=alpha,b1=0,b2=-alpha,a0=1+alpha,a1=-2*Math.cos(w),a2=1-alpha;
  return {b0:b0/a0,b1:b1/a0,b2:b2/a0,a1:a1/a0,a2:a2/a0,x1:0,x2:0,y1:0,y2:0};
}
function runBP(f,x){ const y=f.b0*x+f.b1*f.x1+f.b2*f.x2-f.a1*f.y1-f.a2*f.y2;
  f.x2=f.x1;f.x1=x;f.y2=f.y1;f.y1=y; return y; }
let seed=12345; function noise(){ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x40000000-1; }

function synthesize(text, params){
  const p = Object.assign({speed:1,pitch:1,intonation:1,hardness:0.5,emotion:0.3,pause:1,final:0}, params||{});
  const sr=22050;
  const kana=toKana(text);
  const morae=parseMora(kana);
  const baseF0=262*p.pitch; // Rin recordings 001-030
  const moraDur=0.132/p.speed;
  const chunks=[]; let total=0;
  const push=(dur,fn)=>{chunks.push({dur,fn}); total+=dur;};
  let idx=0; const spoken=morae.filter(m=>m.type==='mora'||m.type==='n').length||1;
  for(let mi=0; mi<morae.length; mi++){
    const m=morae[mi];
    if(m.type==='pause'){
      const d=(m.mark==='、'?0.22: m.mark===' '?0.12:0.38)*p.pause/p.speed;
      push(d,()=>0); continue;
    }
    if(m.type==='sokuon'){ push(moraDur*0.7,()=>0); continue; }
    if(m.type==='long'){ const prev=[...morae.slice(0,mi)].reverse().find(x=>x.type==='mora');
      if(prev) push(moraDur*0.9, makeVowel(prev.v, idx, spoken, p, baseF0, sr, true)); continue; }
    idx++;
    if(m.type==='n'){ push(moraDur*0.95, makeNasal(idx,spoken,p,baseF0,sr)); continue; }
    const c=m.c;
    if(c){
      const cd = ('s sh ch ts f h'.split(' ').includes(c)?0.085: 'k t p g d b'.split(' ').includes(c)?0.055:0.05)/p.speed;
      push(cd, makeConsonant(c,p,sr));
    }
    push(moraDur*(c?0.92:1), makeVowel(m.v, idx, spoken, p, baseF0, sr, false, c));
  }
  const n=Math.ceil(total*sr)+sr*0.15;
  const out=new Float32Array(n);
  let pos=0;
  const xf=Math.floor(sr*0.008); // 8ms crossfade to remove clicks at chunk boundaries
  for(const ch of chunks){
    const len=Math.floor(ch.dur*sr);
    for(let i=0;i<len && pos+i<n;i++){
      const v=ch.fn(i/len, i/sr);
      if(i<xf && pos>0){ const a=i/xf; out[pos+i]=out[pos+i]*(1-a)+v*a; }
      else out[pos+i]=v;
    }
    pos+=len;
  }
  // gentle lowpass to soften remaining transients
  let lp=0; for(let i=0;i<n;i++){ lp+=0.22*(out[i]-lp); out[i]=lp*2.0; }
  // vocaloid-like chorus sheen: short detuned echo layers
  const mix=new Float32Array(n);
  for(let i=0;i<n;i++){ let y=out[i];
    const d1=Math.floor(sr*0.011), d2=Math.floor(sr*0.023);
    if(i>d1) y+=out[i-d1]*0.06; if(i>d2) y+=out[i-d2]*0.03;
    mix[i]=y; }
  out.set(mix);
  // normalize + soft clip
  let peak=0; for(const v of out) peak=Math.max(peak,Math.abs(v));
  const g=peak>0?0.82/peak:1;
  for(let i=0;i<n;i++) out[i]=Math.tanh(out[i]*g*1.15);
  return {samples:out, sampleRate:sr, kana, moraCount:spoken};
}
function f0At(idx,spoken,p,base){
  const t=spoken>1?(idx-1)/(spoken-1):0;
  let f=base*(1+ (0.05-0.08*t)*p.intonation); // gentle declination
  f*=1+0.015*p.emotion*Math.sin(t*Math.PI*2);
  if(t>0.85) f*=1+p.final*0.18*((t-0.85)/0.15); // sentence-final rise/fall
  return f;
}
function makeVowel(v,idx,spoken,p,base,sr,long,cons){
  const F=FORMANTS[v].map(f=>f*1.16); const hard=0.6+p.hardness*1.4;
  const filters=F.map((f,i)=>biquadBP(f*(1+p.hardness*0.06), [7,10,13][i]*hard, sr));
  const gains=[1,0.55,0.28];
  let phase=0;
  const f0=f0At(idx,spoken,p,base);
  return (t)=>{
    const vib=1+(0.002+0.006*p.emotion)*Math.sin(2*Math.PI*5.5*(t*0.14))*Math.min(1,t*3);
    const f=f0*vib*(1+0.004*Math.sin(t*31)); phase+=f/sr;
    const ph=phase%1;
    // glottal-like pulse: sharp fall
    let src=Math.exp(-ph*3.2)-0.22*Math.exp(-ph*9);
    src+=0.006*noise();
    let y=0; for(let i=0;i<3;i++) y+=gains[i]*runBP(filters[i],src);
    const env=(0.72+0.28*Math.min(1,t*5))*(0.78+0.22*Math.min(1,(1-t)*5));
    return y*env*2.6;
  };
}
function makeNasal(idx,spoken,p,base,sr){
  const filters=[biquadBP(280,6,sr),biquadBP(1050,10,sr)]; let phase=0;
  const f0=f0At(idx,spoken,p,base)*0.96;
  return (t)=>{ phase+=f0/sr; const ph=phase%1;
    const src=Math.exp(-ph*3)-0.2;
    return (runBP(filters[0],src)+0.35*runBP(filters[1],src))*Math.min(1,t*12)*Math.min(1,(1-t)*8+0.3)*2.2; };
}
function makeConsonant(c,p,sr){
  const fric={'s':6200,'sh':3600,'ch':3400,'ts':5600,'f':5200,'h':1800,'z':5200,'j':3200};
  if(fric[c]!==undefined){
    const f=biquadBP(fric[c],1.1,sr); const f2=biquadBP(fric[c]*0.55,1.4,sr);
    const voiced=(c==='z'||c==='j'); let phase=0;
    return (t)=>{ let src=noise();
      if(voiced){ phase+=150/sr; src=src*0.6+(Math.exp(-(phase%1)*7)-0.3)*0.7; }
      return (runBP(f,src)+0.5*runBP(f2,src))*Math.sin(Math.PI*Math.min(1,t*1.15))*0.55; };
  }
  if('ktpgdb'.includes(c)){
    const f=biquadBP(c==='k'||c==='g'?2100:c==='t'||c==='d'?3400:1100,1.2,sr);
    return (t)=> t<0.45?0: runBP(f,noise())*Math.exp(-(t-0.45)*14)*2.2;
  }
  if(c==='m'||c==='n'){
    const f=biquadBP(300,6,sr); let phase=0;
    return (t)=>{ phase+=165/sr; const src=Math.exp(-(phase%1)*6)-0.3;
      return runBP(f,src)*Math.sin(Math.PI*t)*2.0; };
  }
  if(c==='r'){ const f=biquadBP(1600,3,sr); let phase=0;
    return (t)=>{ phase+=175/sr; const gate=(t>0.35&&t<0.65)?0.15:1;
      return runBP(f,(Math.exp(-(phase%1)*7)-0.3)*gate)*2.0; }; }
  // w / y glide: short vowel-like
  return makeVowel(c==='w'?'u':'i',1,2,p,185*p.pitch,sr,false);
}

// ---- v3 continuous model: one glottal source, continuous formant filters, no per-mora envelopes ----
function synthesizeV3(text, params){
  const p=Object.assign({speed:1,pitch:1,intonation:1,hardness:0.5,emotion:0.3,pause:1,final:0},params||{});
  const sr=22050, kana=toKana(text), morae=parseMora(kana);
  const baseF0=268*p.pitch; // ECHO neutral voice
  const moraDur=0.145/p.speed;
  const segs=[]; // {dur, formants[3], f0, amp, noiseAmp, noiseFreq}
  const spoken=morae.filter(m=>m.type==='mora'||m.type==='n').length||1;
  let idx=0;
  const F=v=>FORMANTS[v].map(f=>f*1.14);
  for(let mi=0;mi<morae.length;mi++){
    const m=morae[mi];
    if(m.type==='pause'){
      if(m.mark==='？'||m.mark==='?'){ segs.slice(-4).forEach((sg,i)=>sg.f0*=1+0.055*(i+1)); }
      if(m.mark==='。'){ segs.slice(-4).forEach((sg,i)=>sg.f0*=1-0.02*(i+1)); }
      segs.push({dur:(m.mark==='、'?0.2:m.mark===' '?0.1:0.36)*p.pause/p.speed,amp:0,formants:F('a'),f0:baseF0,noiseAmp:0}); continue; }
    if(m.type==='sokuon'){ segs.push({dur:moraDur*0.65,amp:0.02,formants:F('u'),f0:baseF0,noiseAmp:0}); continue; }
    if(m.type==='long'){ const prev=[...morae.slice(0,mi)].reverse().find(x=>x.type==='mora');
      if(prev) segs.push({dur:moraDur*0.9,amp:1,formants:F(prev.v),f0:f0At(idx,spoken,p,baseF0),noiseAmp:0}); continue; }
    idx++;
    const f0=f0At(idx,spoken,p,baseF0);
    if(m.type==='n'){ segs.push({dur:moraDur*0.95,amp:0.92,formants:[300,1100,2600],f0:f0*0.97,noiseAmp:0}); continue; }
    const c=m.c;
    if(c){
      if('s sh ch ts f h z j'.split(' ').includes(c)){
        const nf={'s':6000,'sh':3600,'ch':3400,'ts':5400,'f':5000,'h':1700,'z':5000,'j':3200}[c];
        segs.push({dur:0.095/p.speed,amp:0.92,formants:F(m.v),f0,noiseAmp:0,noiseFreq:nf});
      } else if('ktpgdb'.includes(c)){
        segs.push({dur:0.04/p.speed,amp:0.85,formants:F(m.v),f0,noiseAmp:0});
      } else if(c==='m'||c==='n'){
        segs.push({dur:0.05/p.speed,amp:0.92,formants:[300,1100,2600],f0:f0*0.97,noiseAmp:0});
      } else if(c==='r'){
        segs.push({dur:0.045/p.speed,amp:0.8,formants:[500,1500,2700],f0,noiseAmp:0});
      } else { // w y
        segs.push({dur:0.05/p.speed,amp:0.9,formants:F(c==='w'?'u':'i'),f0,noiseAmp:0});
      }
    }
    segs.push({dur:moraDur*(c?0.95:1.05),amp:1,formants:F(m.v),f0,noiseAmp:0});
  }
  const total=segs.reduce((a,s)=>a+s.dur,0)+0.12;
  const n=Math.ceil(total*sr), out=new Float32Array(n);
  // continuous state
  let phase=0, curF=[...segs[0].formants], curF0=segs[0].f0, curAmp=0, curNoise=0;
  const filters=[0,1,2].map(i=>biquadBP(curF[i],[7,10,13][i]*(0.6+p.hardness*1.2),sr));
  const gains=[1,0.75,0.45];
  let noiseF=biquadBP(4000,1.0,sr), lp=0, pos=0;
  for(const seg of segs){
    const len=Math.floor(seg.dur*sr);
    for(let i=0;i<len&&pos<n;i++,pos++){
      const k=1-Math.exp(-1/(sr*0.03)); // 18ms smoothing: no clicks, no per-mora thump
      for(let j=0;j<3;j++) curF[j]+=(seg.formants[j]-curF[j])*k;
      curF0+=(seg.f0-curF0)*k; curAmp+=(seg.amp-curAmp)*(1-Math.exp(-1/(sr*0.025)));
      curNoise+=((seg.noiseAmp||0)-curNoise)*k;
      if(pos%64===0){ for(let j=0;j<3;j++){ const nf=biquadBP(curF[j],[7,10,13][j]*(0.6+p.hardness*1.2),sr);
        filters[j].b0=nf.b0;filters[j].b1=nf.b1;filters[j].b2=nf.b2;filters[j].a1=nf.a1;filters[j].a2=nf.a2; }
        if(seg.noiseFreq){ const nf=biquadBP(seg.noiseFreq,1.0,sr);
          noiseF.b0=nf.b0;noiseF.b1=nf.b1;noiseF.b2=nf.b2;noiseF.a1=nf.a1;noiseF.a2=nf.a2; } }
      phase+=curF0/sr; const ph=phase%1;
      const src=Math.sin(2*Math.PI*ph)*0.7+Math.sin(4*Math.PI*ph)*0.42+Math.sin(6*Math.PI*ph)*0.26+Math.sin(8*Math.PI*ph)*0.14;
      let y=0; for(let j=0;j<3;j++) y+=gains[j]*runBP(filters[j],src);
      y=y*curAmp*2.4 + runBP(noiseF,noise())*curNoise;
      lp+=0.78*(y-lp); out[pos]=lp*1.1;
    }
  }
  let peak=0; for(const v of out) peak=Math.max(peak,Math.abs(v));
  const g=peak>0?0.82/peak:1;
  for(let i=0;i<n;i++) out[i]=Math.tanh(out[i]*g*1.1);
  return {samples:out,sampleRate:sr,kana,moraCount:spoken};
}

function toWav(samples,sr){
  const buf=new ArrayBuffer(44+samples.length*2); const v=new DataView(buf);
  const wstr=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
  wstr(0,'RIFF'); v.setUint32(4,36+samples.length*2,true); wstr(8,'WAVEfmt ');
  v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
  v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true);
  wstr(36,'data'); v.setUint32(40,samples.length*2,true);
  for(let i=0;i<samples.length;i++) v.setInt16(44+i*2, Math.max(-1,Math.min(1,samples[i]))*32767, true);
  return new Blob([buf],{type:'audio/wav'});
}
global.Yumegoe={synthesize:synthesizeV3,toWav,toKana,parseMora,version:'3.0.0',modelName:'靴べらのホルマリン漬け v2 (formant model)'};
if(typeof module!=='undefined') module.exports=global.Yumegoe;
})(typeof window!=='undefined'?window:globalThis);
