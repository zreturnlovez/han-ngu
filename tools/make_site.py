"""Tạo bản độc lập (GitHub Pages) từ src/index.html — bản dùng trong Claude.
Chạy: python3 tools/make_site.py  (từ thư mục gốc của kho). Nhớ tăng số trong VERSION trước khi chạy."""
import os, json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DST=ROOT
VER=open(ROOT+'/VERSION').read().strip()
h=open(ROOT+'/src/index.html').read()
h=h.replace('<meta name="viewport" content="width=device-width,initial-scale=1">','<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',1)
inj='''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#c62f29">
<link rel="icon" href="favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Hán Ngữ"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<script>window.HN_STANDALONE=1</script>
<style>body{padding-top:env(safe-area-inset-top)}.sheet{padding-top:env(safe-area-inset-top)}.sbox{top:env(safe-area-inset-top,0)}</style>
'''
h=h.replace('<link rel="preconnect" href="https://fonts.googleapis.com">',inj+'<link rel="preconnect" href="https://fonts.googleapis.com">',1)
assert 'HN_STANDALONE=1' in h
open(DST+'/index.html','w').write(h)
json.dump({"name":"Hán Ngữ – học tiếng Trung","short_name":"Hán Ngữ","lang":"vi","description":"Học tiếng Trung HSK 1–9: tra từ bằng pinyin, bài tập mỗi ngày, luyện nghe nói đọc viết.","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#ffffff","theme_color":"#c62f29",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},open(DST+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
open(DST+'/sw.js','w').write(f"""// Hán Ngữ service worker — đổi V mỗi lần cập nhật app
const V='hanngu-{VER}';
const CORE=['./','index.html','hsk.json','sentences.json','manifest.webmanifest','icon-192.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin&&/\\/dict\\d\\.json$/.test(u.pathname))return;
 if(r.mode==='navigate'||(u.origin===location.origin&&/\\/(index\\.html)?$/.test(u.pathname))){{e.respondWith(fetch(r).then(res=>{{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res}}).catch(()=>caches.match('index.html')));return}}
 e.respondWith(caches.match(r).then(hit=>{{const net=fetch(r).then(res=>{{if(res&&(res.ok||res.type==='opaque')){{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}}return res}}).catch(()=>hit);return hit||net}}))}});
""")
open(DST+'/.nojekyll','w').write('')
open(DST+'/README.md','w').write("""# Hán Ngữ – học tiếng Trung

App học tiếng Trung cho người Việt theo lộ trình HSK (2.0: 1–6, 3.0: 1–9): tra từ bằng pinyin, chữ Hán, tiếng Việt, âm Hán Việt; bài tập mỗi ngày; luyện nghe, nói, đọc, viết; tập viết chữ theo nét. Cài được ra màn hình chính điện thoại và dùng khi mất mạng.

Phiên bản: """+VER+"""

## Nguồn dữ liệu và giấy phép
- Nghĩa tiếng Việt: [CVDICT](https://github.com/ph0ngp/CVDICT) của Phong Phan, giấy phép CC BY-SA 4.0 (dịch từ CC-CEDICT). Các tệp `dict*.json` và `hsk.json` là dữ liệu phái sinh, phát hành theo CC BY-SA 4.0.
- Âm Hán Việt: [hanviet-pinyin-words](https://github.com/ph0ngp/hanviet-pinyin-words) (MIT).
- Danh sách HSK: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary).
- Nét chữ: [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) (dữ liệu Make Me a Hanzi, Arphic Public License); thư viện [Hanzi Writer](https://github.com/chanind/hanzi-writer) (MIT).
- Phông chữ: LXGW WenKai (SIL OFL), Be Vietnam Pro (SIL OFL).
""")
print('site built', VER, sum(len(f) for _,_,f in os.walk(DST)), 'files')
