'use strict';
const cacheName='recall-desk-shell-v42';
const files=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./mode-icons.svg','./style.css?v=41','./vendor/ts-fsrs-5.4.2.js','./engine.js?v=23','./vocab.js?v=5','./nawl.js?v=1','./cambridge-ielts-20.js?v=2','./cambridge-ielts-19-extra.js?v=1','./cambridge-ielts-19.js?v=2','./cambridge-ielts-18-extra.js?v=1','./cambridge-ielts-18.js?v=2','./anki-media.js?v=1','./anki-import.js?v=3','./anki-worker.js?v=1','./language.js?v=38','./vocab-tools.js?v=30','./pomodoro.js?v=38','./app.js?v=42','./muc-pop.svg','./muc-face.svg','./mau-nhap-the.xlsx','./mau-nhap-the.csv','./NAWL-NOTICE.txt'];
for(const font of ['baloo-2','nunito'])for(const subset of ['latin','latin-ext','vietnamese'])files.push(`./vendor/${font}-${subset}.woff2`);
for(const subset of ['latin','vietnamese'])for(const weight of [400,700])files.push(`./vendor/be-vietnam-pro-${subset}-${weight}.woff2`);
files.push('./study.js?v=28','./practice.js?v=36','./transfer.js?v=22','./vendor/sql-wasm.js','./vendor/sql-wasm.wasm','./vendor/fflate.js','./vendor/recall.anki2');
files.push('./vendor/fzstd-0.1.1.js');
files.push('./capture.js?v=1','./vendor/read-excel-file-5.8.8.js');
files.push('./cambridge-ielts-21.js?v=2');
const shell=new URL('./index.html',self.location.href);
const assets=new Set(files.slice(2).map(file=>new URL(file,shell).href));
const ocrAssets=new Set(['tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','eng.traineddata.gz']
  .map(file=>new URL(`./vendor/${file}`,shell).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('recall-desk-shell-')&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  if(event.request.mode==='navigate'&&[new URL('./',shell).pathname,shell.pathname].includes(new URL(event.request.url).pathname)){
    event.respondWith(fetch(event.request).catch(async()=>await (await caches.open(cacheName)).match(shell)??Response.error()));return;
  }
  if(ocrAssets.has(event.request.url)){
    event.respondWith(caches.open(cacheName).then(async cache=>{
      const cached=await cache.match(event.request);
      if(cached)return cached;
      const response=await fetch(event.request);
      if(response.ok)try{await cache.put(event.request,response.clone());}catch{}
      return response;
    }));
    return;
  }
  if(!assets.has(event.request.url))return;
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request))
    .then(cached=>cached??fetch(event.request)));
});
