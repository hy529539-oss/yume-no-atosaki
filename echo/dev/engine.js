/* ECHO SYNTH つなぎ合わせ方式エンジン
 * りん本人の録音から切り出したモーラユニットを連結して発声する。
 * 外部ライブラリ不使用。ブラウザ / Node 両対応（UMD風）。
 * 音源は本人の録音のみ。他者の音声データ・コードは使っていない。
 */
(function (global) {
"use strict";
const SR = 22050;

/* ============ 数字・日付の読み ============ */
const DIGIT = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
const DIGIT_DOKU = ["れい", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
function numBelow10000(n) {
  if (n === 0) return "";
  let out = "";
  const th = Math.floor(n / 1000), hu = Math.floor(n % 1000 / 100), te = Math.floor(n % 100 / 10), on = n % 10;
  if (th) out += (th === 1 ? "" : DIGIT[th]) + (th === 3 ? "ぜん" : th === 8 ? "っせん" : "せん");
  if (hu) out += (hu === 1 ? "" : DIGIT[hu]) + (hu === 3 ? "びゃく" : hu === 6 || hu === 8 ? "ぴゃく" : "ひゃく");
  if (te) out += (te === 1 ? "" : DIGIT[te]) + "じゅう";
  if (on) out += DIGIT[on];
  return out;
}
function numKana(n) {
  if (n === 0) return "れい";
  let out = "";
  const man = Math.floor(n / 10000), rest = n % 10000;
  if (man) out += numBelow10000(man) + "まん";
  out += numBelow10000(rest);
  return out;
}
const MONTH_SP = { 4: "しがつ", 9: "くがつ" };
const DAY_SP = { 1: "ついたち", 2: "ふつか", 3: "みっか", 4: "よっか", 5: "いつか", 6: "むいか", 7: "なのか", 8: "ようか", 9: "ここのか", 10: "とおか", 14: "じゅうよっか", 20: "はつか", 24: "にじゅうよっか" };
const COUNTERS = {
  "円": n => numKana(n) + "えん",
  "時": n => (n === 4 ? "よじ" : n === 7 ? "しちじ" : n === 9 ? "くじ" : numKana(n) + "じ"),
  "分": n => numKana(n) + "ふん",
  "秒": n => numKana(n) + "びょう",
  "年": n => numKana(n) + "ねん",
  "歳": n => (n === 1 ? "いっさい" : n === 8 ? "はっさい" : n === 10 ? "じゅっさい" : numKana(n) + "さい"),
  "人": n => (n === 1 ? "ひとり" : n === 2 ? "ふたり" : numKana(n) + "にん"),
  "本": n => numKana(n) + "ほん",
  "枚": n => numKana(n) + "まい",
  "個": n => numKana(n) + "こ",
  "回": n => (n === 1 ? "いっかい" : numKana(n) + "かい"),
  "階": n => (n === 1 ? "いっかい" : numKana(n) + "かい"),
  "冊": n => (n === 1 ? "いっさつ" : numKana(n) + "さつ"),
  "匹": n => numKana(n) + "ひき",
  "つ": n => (n === 1 ? "ひとつ" : n === 2 ? "ふたつ" : n === 3 ? "みっつ" : n === 4 ? "よっつ" : n === 5 ? "いつつ" : n === 6 ? "むっつ" : n === 7 ? "ななつ" : n === 8 ? "やっつ" : n === 9 ? "ここのつ" : numKana(n) + "つ"),
  "日": n => DAY_SP[n] || numKana(n) + "にち",
  "月": n => MONTH_SP[n] || numKana(n) + "がつ",
};
function expandNumbers(text) {
  // 日付（○月○日）を先に処理
  text = text.replace(/(\d+)\s*月\s*(\d+)\s*日/g, (m, mo, d) =>
    COUNTERS["月"](parseInt(mo, 10)) + COUNTERS["日"](parseInt(d, 10)));
  // カウンタ付き数字
  const ckeys = Object.keys(COUNTERS).filter(k => k !== "月" && k !== "日").join("");
  text = text.replace(new RegExp("(\\d+)\\s*([" + ckeys + "])", "g"),
    (m, n, c) => COUNTERS[c](parseInt(n, 10)));
  // 小数
  text = text.replace(/(\d+)\.(\d+)/g, (m, a, b) =>
    numKana(parseInt(a, 10)) + "てん" + b.split("").map(d => DIGIT_DOKU[+d]).join(""));
  // 単独の数字
  text = text.replace(/\d+/g, m => numKana(parseInt(m, 10)));
  return text;
}

/* ============ 漢字→読み辞書（この方式専用に編んだ最小辞書） ============ */
const KANJI = {
"今日":"きょう","明日":"あした","昨日":"きのう","今年":"ことし","毎日":"まいにち","今夜":"こんや",
"静か":"しずか","廃病院":"はいびょういん","病院":"びょういん","写真":"しゃしん","冷蔵庫":"れいぞうこ",
"彼女":"かのじょ","私":"わたし","僕":"ぼく","彼":"かれ","誰":"だれ","何":"なに",
"天気":"てんき","時間":"じかん","時計":"とけい","部屋":"へや","廊下":"ろうか","台所":"だいどころ",
"学校":"がっこう","電車":"でんしゃ","駅前":"えきまえ","自転車":"じてんしゃ","図書館":"としょかん",
"物語":"ものがたり","秘密":"ひみつ","約束":"やくそく","記憶":"きおく","手帳":"てちょう","日記":"にっき",
"実況":"じっきょう","幽霊":"ゆうれい","怪談":"かいだん","恐怖":"きょうふ","事件":"じけん","真実":"しんじつ",
"良い":"よい","始め":"はじめ","鈴":"すず","鍵":"かぎ","窓":"まど","壁":"かべ","床":"ゆか","天井":"てんじょう","階段":"かいだん",
"寝室":"しんしつ","書斎":"しょさい","玄関":"げんかん","庭":"にわ","町":"まち","村":"むら","橋":"はし",
"黒猫":"くろねこ","飼い主":"かいぬし","首輪":"くびわ","毛布":"もうふ","遺体":"いたい","餌":"えさ",
"名前":"なまえ","言葉":"ことば","質問":"しつもん","問題":"もんだい","仕事":"しごと","会社":"かいしゃ",
"家族":"かぞく","友達":"ともだち","子供":"こども","大人":"おとな","人間":"にんげん","世界":"せかい",
"旅行":"りょこう","音楽":"おんがく","映画":"えいが","小旅行":"しょうりょこう","海":"うみ","空":"そら",
"静":"しず","廃":"はい","病":"びょう","院":"いん","声":"こえ","音":"おと","文":"ぶん","章":"しょう",
"今":"いま","日":"ひ","時":"とき","分":"ふん","秒":"びょう","年":"とし","前":"まえ","後":"あと",
"上":"うえ","下":"した","中":"なか","外":"そと","内":"うち","左":"ひだり","右":"みぎ",
"東":"ひがし","西":"にし","南":"みなみ","北":"きた","山":"やま","川":"かわ","森":"もり","花":"はな",
"木":"き","水":"みず","火":"ひ","土":"つち","金":"かね","雨":"あめ","風":"かぜ","月":"つき","星":"ほし","夢":"ゆめ","心":"こころ",
"手":"て","足":"あし","目":"め","耳":"みみ","口":"くち","頭":"あたま","体":"からだ","人":"ひと",
"男":"おとこ","女":"おんな","子":"こ","母":"はは","父":"ちち","友":"とも","先":"さき",
"家":"いえ","部":"へ","屋":"や","廊":"ろう","扉":"とびら","猫":"ねこ","黒":"くろ","白":"しろ",
"赤":"あか","青":"あお","夜":"よる","朝":"あさ","昼":"ひる","夕":"ゆう","晩":"ばん",
"新":"あたら","古":"ふる","暗":"くら","明":"あか","大":"おお","小":"ちい","高":"たか","低":"ひく",
"近":"ちか","遠":"とお","早":"はや","遅":"おそ","多":"おお","少":"すく","強":"つよ","弱":"よわ",
"長":"なが","短":"みじか","広":"ひろ","太":"ふと","細":"ほそ","丸":"まる","円":"えん",
"本":"ほん","紙":"かみ","電":"でん","車":"くるま","道":"みち","駅":"えき","店":"みせ","学":"がく","校":"こう",
"会":"かい","社":"しゃ","仕":"し","事":"こと","話":"はなし","言":"こと","語":"ご",
"読":"よ","書":"か","見":"み","聞":"き","行":"い","来":"く","帰":"かえ","食":"た","飲":"の",
"買":"か","売":"う","作":"つく","思":"おも","知":"し","出":"で","入":"はい","開":"あ","閉":"し",
"立":"た","座":"すわ","歩":"ある","走":"はし","止":"と","動":"うご","働":"はたら","休":"やす",
"寝":"ね","起":"お","笑":"わら","泣":"な","怒":"おこ","楽":"たの","嬉":"うれ","悲":"かな","怖":"こわ",
"痛":"いた","暑":"あつ","寒":"さむ","冷":"つめ","暖":"あたた","重":"おも","軽":"かる",
"万":"まん","千":"せん","百":"ひゃく","十":"じゅう","一":"いち","二":"に","三":"さん","四":"よん","五":"ご","六":"ろく","七":"なな","八":"はち","九":"きゅう","零":"れい",
"探":"さが","見":"み","残":"のこ","甘":"あま","香":"かお","広":"ひろ","指":"さ","頃":"ころ",
"遅":"おく","少":"すこ","約":"やく","守":"まも","大":"だい","切":"せつ","隠":"かく",
"無":"む","理":"り","遠":"とお","届":"とど","眠":"ねむ","飛":"と","合":"あ","待":"ま",
"乗":"の","見":"み","予":"よ","定":"てい","優":"やさ","微":"ほほ","笑":"え","蘇":"よみが",
"針":"はり","揺":"ゆ","澄":"す","响":"ひび","響":"ひび"
};
const KANJI_KEYS = Object.keys(KANJI).sort((a, b) => b.length - a.length);

function kanjiToKana(text) {
  let out = "", i = 0;
  while (i < text.length) {
    let hit = null;
    for (const k of KANJI_KEYS) {
      if (text.startsWith(k, i)) { hit = k; break; }
    }
    if (hit) { out += KANJI[hit]; i += hit.length; }
    else { out += text[i]; i++; }
  }
  return out;
}
function kataToHira(text) {
  return text.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
}
function toKana(text) {
  return kataToHira(kanjiToKana(expandNumbers(text)));
}

/* ============ モーラ解析 ============ */
const SMALL = new Set("ゃゅょぁぃぅぇぉ");
const SMALL_FALLBACK = { "ぁ": "あ", "ぃ": "い", "ぅ": "う", "ぇ": "え", "ぉ": "お", "ゎ": "わ", "ヶ": "か" };
// token: {kind:'mora', kana, unit} / {kind:'sokuon'} / {kind:'long', vowel} / {kind:'pause', ms} / {kind:'missing', kana}
function parseMorae(kana) {
  const tokens = [];
  let lastVowel = null;
  const chars = [...kana];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === "、" || c === ",") { tokens.push({ kind: "pause", ms: 220 }); continue; }
    if (c === "。" || c === "！" || c === "？" || c === "!" || c === "?") { tokens.push({ kind: "pause", ms: 380 }); continue; }
    if (c === " " || c === "　") { tokens.push({ kind: "pause", ms: 100 }); continue; }
    if (c === "っ" || c === "ッ") { tokens.push({ kind: "sokuon", kana: "っ" }); continue; }
    if (c === "ー") { tokens.push({ kind: "long", kana: "ー", vowel: lastVowel }); continue; }
    let m = c;
    if (i + 1 < chars.length && SMALL.has(chars[i + 1])) { m = c + chars[i + 1]; i++; }
    // 小書き単独（ぁ等）は通常サイズで代用
    if (SMALL_FALLBACK[m]) m = SMALL_FALLBACK[m];
    tokens.push({ kind: "mora", kana: m });
    const v = vowelOf(m); if (v) lastVowel = v;
  }
  return tokens;
}
const VOWEL_MAP = {};
"あかさたなはまやらわがざだばぱぁゃ".split("").forEach(c => VOWEL_MAP[c] = "あ");
"いきしちにひみりゐぎじぢびぴぃ".split("").forEach(c => VOWEL_MAP[c] = "い");
"うくすつぬふむゆるぐずづぶぷぅゅ".split("").forEach(c => VOWEL_MAP[c] = "う");
"えけせてねへめれゑげぜでべぺぇ".split("").forEach(c => VOWEL_MAP[c] = "え");
"おこそとのほもよろをごぞどぼぽぉょ".split("").forEach(c => VOWEL_MAP[c] = "お");
VOWEL_MAP["ん"] = null;
function vowelOf(mora) {
  if (!mora) return null;
  return VOWEL_MAP[mora[mora.length - 1]] || null;
}

/* ============ DSP: OLAタイムストレッチ / ピッチシフト ============ */
function olaStretch(x, ratio) {
  // ratio > 1: 長くする / ratio < 1: 短くする（音程は変えない）
  if (Math.abs(ratio - 1) < 0.01) return x.slice();
  const W = 1024, Ha = 256;
  const Hs = Math.max(16, Math.round(Ha * ratio));
  const outLen = Math.ceil(x.length * ratio) + W;
  const out = new Float32Array(outLen);
  const norm = new Float32Array(outLen);
  const win = new Float32Array(W);
  for (let i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (W - 1));
  let ip = 0, op = 0;
  while (ip < x.length) {
    for (let i = 0; i < W; i++) {
      const s = ip + i < x.length ? x[ip + i] : 0;
      out[op + i] += s * win[i];
      norm[op + i] += win[i];
    }
    ip += Ha; op += Hs;
  }
  const realLen = Math.min(outLen, Math.ceil(x.length * ratio));
  const res = new Float32Array(realLen);
  for (let i = 0; i < realLen; i++) res[i] = norm[i] > 1e-4 ? out[i] / norm[i] : 0;
  return res;
}
function resample(x, step) {
  const n = Math.floor(x.length / step);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * step, j = Math.floor(p), f = p - j;
    out[i] = j + 1 < x.length ? x[j] * (1 - f) + x[j + 1] * f : x[j] || 0;
  }
  return out;
}
function pitchShift(x, semitones) {
  // 再生速度方式で音程を変え、OLAで長さを戻す簡易WSOLA相当処理
  if (!semitones) return x.slice();
  const f = Math.pow(2, semitones / 12);
  const fast = resample(x, f);       // 音程×f、長さ÷f
  return olaStretch(fast, f);       // 長さを戻す
}

/* ============ 連結レンダリング ============ */
function rms(x) {
  let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i];
  return Math.sqrt(s / Math.max(1, x.length));
}
function median(v) {
  const a = [...v].sort((p, q) => p - q);
  return a[Math.floor(a.length / 2)] || 0.05;
}
const SOKUON_MS = 120, LONG_MS = 130, XFADE_MS = 14;
// モーラユニットは単独読みのため尾部が長い。連結時は既定で180msに切り詰める
// （文脈付きの単語ユニットは切り詰めない）
function trimUnit(u, trimMs) {
  const maxN = Math.floor(SR * trimMs / 1000);
  if (!trimMs || u.length <= maxN) return u;
  const s = u.slice(0, maxN), fade = Math.floor(SR * 0.03);
  for (let i = 0; i < fade; i++) s[maxN - 1 - i] *= i / fade;
  return s;
}
// tokens: parseMoraeの出力。各moraトークンに pitch（半音, 任意）を付けられる
// store: {mora: Map kana->samples, words: [{kana, count, samples}]}
//   単語ユニットは「連続モーラが最長一致し、そのモーラ全員の個別pitchが0」のときだけ使う。
//   個別に音程を付けたモーラは必ずモーラユニットで鳴る（音程編集を優先）。
// opts: {pitch: 全体半音, speed: 全体速度, trimMs: モーラ切り詰め}
function render(tokens, store, opts) {
  opts = opts || {};
  const units = store instanceof Map ? store : store.mora;
  const words = store instanceof Map ? [] : (store.words || []);
  const trimMs = opts.trimMs === undefined ? 180 : opts.trimMs;
  const target = median([...units.values()].map(rms));
  // 単語ユニットの適用計画: token index -> {samples, span}
  const plan = new Map();
  if (words.length) {
    let i = 0;
    while (i < tokens.length) {
      if (tokens[i].kind !== "mora") { i++; continue; }
      let matched = null;
      for (const w of words) {
        if (i + w.count > tokens.length) continue;
        let ok = true;
        for (let j = 0; j < w.count; j++) {
          const tk = tokens[i + j];
          if (tk.kind !== "mora" || tk.kana !== w.kanaChars[j] || (tk.pitch || 0) !== 0) { ok = false; break; }
        }
        if (ok) { matched = w; break; }
      }
      if (matched) { plan.set(i, matched); i += matched.count; } else i++;
    }
  }
  const parts = []; // {samples} or {silenceMs}
  let prevUnit = null;
  for (let ti = 0; ti < tokens.length; ti++) {
    const t = tokens[ti];
    if (plan.has(ti)) {
      const w = plan.get(ti);
      let s = w.samples;
      const g = Math.min(1.7, Math.max(0.6, target / Math.max(1e-4, rms(s))));
      if (g !== 1) { const c = new Float32Array(s.length); for (let i = 0; i < s.length; i++) c[i] = s[i] * g; s = c; }
      if (opts.pitch) s = pitchShift(s, opts.pitch);
      parts.push({ samples: s });
      prevUnit = null;
      ti += w.count - 1;
      continue;
    }
    if (t.kind === "pause") { parts.push({ silenceMs: t.ms }); prevUnit = null; continue; }
    if (t.kind === "sokuon") { parts.push({ silenceMs: SOKUON_MS }); continue; }
    if (t.kind === "long") {
      if (prevUnit) {
        // 前モーラの母音部分（後半）を伸ばして代用
        const seg = prevUnit.slice(Math.floor(prevUnit.length * 0.45));
        const want = Math.floor(SR * LONG_MS / 1000);
        let ext = seg.length >= want ? seg.slice(0, want) : olaStretch(seg, want / Math.max(1, seg.length));
        ext = fadeEdges(ext, Math.floor(SR * 0.01));
        parts.push({ samples: ext });
      } else parts.push({ silenceMs: LONG_MS });
      continue;
    }
    if (t.kind === "mora") {
      const raw = units.get(t.kana);
      if (!raw) { parts.push({ silenceMs: 90 }); continue; }
      const u = trimUnit(raw, trimMs);
      let s = u;
      const g = Math.min(1.7, Math.max(0.6, target / Math.max(1e-4, rms(u))));
      if (g !== 1) { s = new Float32Array(u.length); for (let i = 0; i < u.length; i++) s[i] = u[i] * g; }
      const semi = (t.pitch || 0) + (opts.pitch || 0);
      if (semi) s = pitchShift(s, semi);
      parts.push({ samples: s });
      prevUnit = u;
    }
  }
  // 連結（クロスフェード）
  const ov = Math.floor(SR * XFADE_MS / 1000);
  let out = new Float32Array(0);
  for (const p of parts) {
    const s = p.silenceMs ? new Float32Array(Math.floor(SR * p.silenceMs / 1000)) : p.samples;
    if (out.length === 0) { out = s.slice(); continue; }
    const o = Math.min(ov, Math.floor(out.length / 3), Math.floor(s.length / 3));
    if (o <= 0) { const n = new Float32Array(out.length + s.length); n.set(out); n.set(s, out.length); out = n; continue; }
    const n = new Float32Array(out.length + s.length - o);
    n.set(out.subarray(0, out.length - o));
    for (let i = 0; i < o; i++) {
      const r = i / o;
      n[out.length - o + i] = out[out.length - o + i] * (1 - r) + s[i] * r;
    }
    n.set(s.subarray(o), out.length);
    out = n;
  }
  if (opts.speed && Math.abs(opts.speed - 1) > 0.01) out = olaStretch(out, 1 / opts.speed);
  // 仕上げ: ピーク正規化（クリップ防止）
  let peak = 0; for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
  if (peak > 0.95) { const g = 0.95 / peak; for (let i = 0; i < out.length; i++) out[i] *= g; }
  return out;
}
function fadeEdges(x, n) {
  const y = x.slice();
  for (let i = 0; i < Math.min(n, y.length); i++) { const r = i / n; y[i] *= r; y[y.length - 1 - i] *= r; }
  return y;
}

/* ============ base64デコード（埋め込みユニット用） ============ */
function base64ToArrayBuffer(b64) {
  if (typeof Buffer !== "undefined") {
    const b = Buffer.from(b64, "base64");
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  }
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

/* ============ WAV書き出し ============ */
function encodeWav(samples, sr) {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const wstr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wstr(0, "RIFF"); v.setUint32(4, 36 + samples.length * 2, true); wstr(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  wstr(36, "data"); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s * 32767, true);
  }
  return buf;
}

const api = { SR, toKana, expandNumbers, kanjiToKana, parseMorae, pitchShift, olaStretch, render, encodeWav, vowelOf, base64ToArrayBuffer };
if (typeof module !== "undefined" && module.exports) module.exports = api;
global.EchoConcat = api;
})(typeof window !== "undefined" ? window : globalThis);
