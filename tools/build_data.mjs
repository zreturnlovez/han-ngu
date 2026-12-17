import fs from 'fs';
import { getHanviet } from 'hanviet-pinyin-words';
import { pinyin as ppro } from 'pinyin-pro';
const MARKS={a:'āáǎàa',e:'ēéěèe',i:'īíǐìi',o:'ōóǒòo',u:'ūúǔùu',v:'ǖǘǚǜü'};
export const mark=syl=>{let m=/^([a-zA-Z:üÜ]+)([1-5])$/.exec(syl);if(!m)return syl;let [,b,t]=m;b=b.replace(/u:|ü/g,'v').replace(/U:/g,'V');t=+t-1;const low=b.toLowerCase();let i=low.indexOf('a');if(i<0)i=low.indexOf('e');if(i<0&&low.includes('ou'))i=low.indexOf('o');if(i<0){for(let k=low.length-1;k>=0;k--)if('aeiouv'.includes(low[k])){i=k;break}}if(i<0)return b.replace(/v/g,'ü');const ch=low[i];let r=MARKS[ch][t];if(b[i]!==ch)r=r.toUpperCase();return (b.slice(0,i)+r+b.slice(i+1)).replace(/v/g,'ü').replace(/V/g,'Ü')};
const markAll=p=>p.split(' ').map(mark).join(' ');
const fmt=d=>d.replace(/LT:\s*/g,'Lượng từ: ').replace(/[^\s,;|\[\]()]+\|([^\s,;|\[\]()]+)\[([a-zA-Z0-9: ]+)\]/g,(m,a,p)=>a+' ('+markAll(p)+')').replace(/([\u3400-\u9fff]+)\[([a-zA-Z0-9: ]+)\]/g,(m,a,p)=>a+' ('+markAll(p)+')').replace(/\[([a-zA-Z:]+[1-5](?: [a-zA-Z:]+[1-5])*)\]/g,(m,p)=>'('+markAll(p)+')');
const OVR={'了':'le5','得':'de5','着':'zhe5','地':'di4','长':'chang2','行':'xing2','只':'zhi3','为':'wei4','少':'shao3','教':'jiao1','数':'shu4','种':'zhong3','差':'cha4','当':'dang1','干':'gan4','空':'kong1','难':'nan2','相':'xiang1','调':'diao4','处':'chu4','倒':'dao4','假':'jia4','乐':'le4','角':'jiao3','量':'liang4','觉':'jue2','重':'zhong4','发':'fa1','便':'bian4','好':'hao3','都':'dou1','还':'hai2','和':'he2','要':'yao4','会':'hui4','说':'shuo1','个':'ge4','看':'kan4','的':'de5','没':'mei2','哪':'na3','呢':'ne5','吧':'ba5','啊':'a5','把':'ba3','给':'gei3','累':'lei4','中':'zhong1','上':'shang4','下':'xia4','分':'fen1','结':'jie2','应':'ying1','背':'bei4','传':'chuan2','冲':'chong1','打':'da3','大':'da4','几':'ji3','间':'jian1','将':'jiang1','降':'jiang4','卷':'juan3','看':'kan4','了':'le5','落':'luo4','模':'mo2','宁':'ning2','片':'pian4','曲':'qu3','切':'qie1','省':'sheng3','似':'si4','藏':'cang2','称':'cheng1','答':'da2','担':'dan1','弹':'tan2','度':'du4','恶':'e4','分':'fen1','供':'gong1','号':'hao4','划':'hua4','几':'ji3','济':'ji4','校':'xiao4','兴':'xing4','血':'xue4','压':'ya1','应':'ying1','佣':'yong4','与':'yu3','载':'zai4','正':'zheng4','转':'zhuan3','钻':'zuan1','作':'zuo4','背':'bei4','薄':'bao2','参':'can1','朝':'chao2','盛':'sheng4','似':'si4','缝':'feng2','给':'gei3','更':'geng4','露':'lu4','率':'lv4','蒙':'meng2','喷':'pen1','强':'qiang2','曾':'ceng2','扎':'zha1','挣':'zheng4','畜':'chu4','沉':'chen2','尽':'jin4','占':'zhan4','觉':'jue2','系':'xi4','厦':'sha4','剥':'bo1','泊':'bo2','场':'chang3','乘':'cheng2','刹':'sha1','创':'chuang4','待':'dai4','得':'de5','调':'diao4','发':'fa1','覆':'fu4','冠':'guan4','荷':'he2','横':'heng2','哄':'hong3','会':'hui4','奇':'qi2','禁':'jin4','劲':'jin4','看':'kan4','累':'lei4','俩':'lia3','论':'lun4','模':'mo2','磨':'mo2','屏':'ping2','铺':'pu1','塞':'sai1','散':'san4','扇':'shan4','舍':'she3','识':'shi2','属':'shu3','叶':'ye4','晕':'yun1','着':'zhe5','只':'zhi3','中':'zhong1','种':'zhong3','转':'zhuan3','啊':'a5','吧':'ba5','呢':'ne5','哪':'na3','么':'me5','吗':'ma5','呀':'ya5'};
const pick=w=>{if(w.forms.length===1)return w.forms[0];const nf=f=>norm(f.transcriptions.numeric).replace(/5/g,'5');let target=OVR[w.simplified];if(!target){target=ppro(w.simplified,{toneType:'num',type:'array'}).map(x=>x.replace(/0$/,'5')).join(' ')}const t=norm(target);let f=w.forms.find(f=>nf(f)===t);if(!f){const tl=t.replace(/[1-5]/g,'');f=w.forms.find(f=>nf(f).replace(/[1-5]/g,'')===tl)}return f||w.forms[0]};

const ROOT = new URL('..', import.meta.url).pathname; const DATA = process.env.DATA_DIR || '/tmp/hn-data'; const NM = process.env.NM_DIR || ROOT + 'tools/node_modules';
const OUT = ROOT;
fs.mkdirSync(OUT + '/strokes', { recursive: true });

const norm = p => p.toLowerCase().replace(/ü/g, 'u:').replace(/v/g, 'u:').replace(/\s+/g, ' ').trim();

// ---------- CVDICT ----------
const cv = fs.readFileSync(DATA + '/cvdict.u8', 'utf8').split('\n');
const byKey = new Map(), bySimp = new Map(), entries = [];
const re = /^(\S+) (\S+) \[([^\]]+)\] \/(.*)\/\s*$/;
for (const line of cv) {
  if (!line || line[0] === '#') continue;
  const m = re.exec(line); if (!m) continue;
  const [, trad, simp, pin, defs] = m;
  const e = { trad, simp, pin, defs: defs.split('/').filter(Boolean) };
  entries.push(e);
  const k = simp + '|' + norm(pin);
  if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(e);
  if (!bySimp.has(simp)) bySimp.set(simp, []); bySimp.get(simp).push(e);
}
console.log('cvdict entries', entries.length);

const isVariant = d => /^(biến thể|dạng cổ|cách viết cũ|dạng cũ|cách viết khác)/i.test(d) || /^(variant|old variant)/i.test(d);
const cleanDefs = (defs,n=6) => {
  let good = defs.filter(d => !isVariant(d) && !/^CL:/.test(d));
  if(!good.length) good=defs;
  const name = d => /^(Lượng từ|LT:|họ |tên |họ$|viết tắt|dùng trong|\(văn cổ\)|\(cổ\)|triều |nhà [A-ZĐ]|dân tộc|từ chung chỉ|\(từ tượng thanh\)|lá của|Bỉ$|Đài Loan|[A-ZĐ][a-zà-ỹ]+ \(viết tắt\))/.test(d);
  good = [...good.filter(d=>!name(d)), ...good.filter(name)];
  return [...new Set(good)].slice(0, n).map(fmt);
};
const hv = (trad, pin) => {
  try {
    const arr = pin.toLowerCase().replace(/ü/g,'u:').split(' ');
    if ([...trad].length !== arr.length) return '';
    let r = getHanviet(trad, arr) || '';
    r = r.replace(/\s*\|\s*[^\s|]+/g, '').replace(/,\s*[^\s,]+/g, '').replace(/_/g,'').replace(/\s+/g,' ').trim();
    return r;
  } catch { return ''; }
};

// ---------- HSK ----------
const OV = JSON.parse(fs.readFileSync(ROOT + 'tools/ovr.json','utf8'));
const hsk = JSON.parse(fs.readFileSync(DATA + '/hsk.json', 'utf8'));
let miss = 0, fallbackSimp = 0;
const words = [];
for (const w of hsk) {
  const f = pick(w);
  const num = f.transcriptions.numeric.toLowerCase().replace(/\s+/g, ' ').trim();
  const alts = w.forms.filter(x=>x!==f && norm(x.transcriptions.numeric)!==norm(f.transcriptions.numeric)).map(x=>{const n2=x.transcriptions.numeric.toLowerCase().trim();const h2=byKey.get(w.simplified+'|'+norm(n2));const dv=h2?cleanDefs(h2.flatMap(e=>e.defs),2):x.meanings.slice(0,2);return markAll(n2)+': '+dv.join('; ')}).filter((v,i,a)=>a.indexOf(v)===i);
  const lv = t => { const x = w.level.find(l => l.startsWith(t + '-')); return x ? +x.split('-')[1] : 0; };
  const o = lv('old'), n = lv('newest');
  let vi = null;
  const hit = byKey.get(w.simplified + '|' + norm(num));
  if (hit) { const low = hit.filter(e => !/^[A-Z]/.test(e.pin)); vi = cleanDefs((low.length ? low : hit).flatMap(e => e.defs)); }
  else if (bySimp.get(w.simplified)) { vi = cleanDefs(bySimp.get(w.simplified).flatMap(e => e.defs)); fallbackSimp++; }
  if (!vi || !vi.length) { miss++; vi = f.meanings.slice(0, 4); }
  if (OV[w.simplified]) { const ov = OV[w.simplified].split('; '); vi = [...ov, ...vi.filter(x => !ov.includes(x))].slice(0, 7); }
  const h = hv(f.traditional || w.simplified, num) || hv(w.simplified, num) || hv([...w.simplified].map(c=>{const e=bySimp.get(c);return e?e[0].trad:c}).join(''), num);
  const trad = hit ? hit[0].trad : f.traditional;
  words.push({
    s: w.simplified, t: trad !== w.simplified ? trad : '',
    p: num, h, v: vi.join('; '), o, n, f: w.frequency || 999999, a: alts.join(' ‖ ')
  });
}
console.log('hsk words', words.length, 'missing vi', miss, 'simp fallback', fallbackSimp);
words.sort((a, b) => a.f - b.f);
// compact: [simp, trad, pinyin-numeric, hanviet, vi, oldLevel, newLevel]
fs.writeFileSync(OUT + '/hsk.json', '[\n' + words.map(w => JSON.stringify(w.a?[w.s, w.t, w.p, w.h, w.v, w.o, w.n, w.a]:[w.s, w.t, w.p, w.h, w.v, w.o, w.n])).join(',\n') + '\n]\n');

// ---------- Full dictionary ----------
const hskSet = new Set(words.map(w => w.s));
const dict = [];
const seen = new Set();
for (const e of entries) {
  const defs = e.defs.filter(d => !isVariant(d));
  if (!defs.length) continue;
  const p = e.pin.toLowerCase().trim();
  const key = e.simp + '|' + p;
  if (seen.has(key)) { // merge
    const prev = dict.find(d => d[0] === e.simp && d[2] === p);
    if (prev && prev[4].length < 200) prev[4] = (prev[4] + '; ' + cleanDefs(defs,3).join('; ')).slice(0, 260);
    continue;
  }
  seen.add(key);
  const h = hv(e.trad, p);
  const proper = /^[A-Z]/.test(e.pin);
  dict.push([e.simp, e.trad !== e.simp ? e.trad : '', p, h, cleanDefs(defs, proper?3:6).join('; ').slice(0, proper?140:260)]);
}
console.log('dict entries', dict.length);
const NS=6, per=Math.ceil(dict.length/NS);
for(let i=0;i<NS;i++) fs.writeFileSync(OUT + '/dict'+i+'.json', '[\n' + dict.slice(i*per,(i+1)*per).map(d => JSON.stringify(d)).join(',\n') + '\n]\n');
try{fs.unlinkSync(OUT+'/dict.json')}catch{}

// ---------- Stroke data shards ----------
const chars = new Set();
for (const w of words) for (const c of w.s) chars.add(c);
const extra = fs.existsSync(DATA + '/sentences-chars.json') ? JSON.parse(fs.readFileSync(DATA + '/sentences-chars.json', 'utf8')) : [];
for (const s of extra) for (const c of s.zh) chars.add(c);
const N = 48;
const shards = Array.from({ length: N }, () => ({}));
let have = 0;
for (const c of chars) {
  const fp = `${NM}/hanzi-writer-data/${c}.json`;
  if (!fs.existsSync(fp)) continue;
  const d = JSON.parse(fs.readFileSync(fp, 'utf8'));
  // round numbers already ints in strokes path; keep strokes + medians + radStrokes
  shards[c.codePointAt(0) % N][c] = { strokes: d.strokes, medians: d.medians, radStrokes: d.radStrokes };
  have++;
}
console.log('chars', chars.size, 'with strokes', have);
shards.forEach((s, i) => fs.writeFileSync(`${OUT}/strokes/s${String(i).padStart(2, '0')}.json`, JSON.stringify(s)));
