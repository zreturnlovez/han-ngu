import fs from 'fs';
import { pinyin } from 'pinyin-pro';
const lines = fs.readFileSync(new URL('./sentences.txt', import.meta.url),'utf8').trim().split('\n');
const out = lines.map(l => {
  const [lv, zh, vi] = l.split('|');
  const toks = zh.trim().split(/\s+/);
  const all = pinyin(toks.join(''), { type: 'all' });
  let k = 0;
  const py = toks.map(t => { const n = [...t].length; const seg = all.slice(k, k + n); k += n; return seg.map(x => x.isZh ? x.pinyin : '').join(' ').trim(); });
  return [+lv, toks, py, vi];
});
fs.writeFileSync(new URL('../sentences.json', import.meta.url), '[\n' + out.map(o => JSON.stringify(o)).join(',\n') + '\n]\n');
fs.writeFileSync((process.env.DATA_DIR||'/tmp/hn-data')+'/sentences-chars.json', JSON.stringify(out.map(o => ({ zh: o[1].join('') }))));
console.log(out.length); for (const o of out.filter((_, i) => i % 23 === 0)) console.log(o[1].join(''), '|', o[2].join(' '));
