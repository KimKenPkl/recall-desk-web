'use strict';
const cacheName='recall-desk-shell-v27';
const files=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./mode-icons.svg','./style.css?v=27','./vendor/ts-fsrs-5.4.2.js','./engine.js?v=23','./vocab.js?v=5','./nawl.js?v=1','./vendor/read-excel-file-5.8.8.js','./cambridge-ielts-20.js?v=2','./cambridge-ielts-19-extra.js?v=1','./cambridge-ielts-19.js?v=2','./cambridge-ielts-18-extra.js?v=1','./cambridge-ielts-18.js?v=2','./anki-media.js?v=1','./anki-import.js?v=1','./app.js?v=27','./muc-pop.svg','./muc-face.svg','./mau-nhap-the.xlsx','./mau-nhap-the.csv','./NAWL-NOTICE.txt'];
for(const font of ['baloo-2','nunito'])for(const subset of ['latin','latin-ext','vietnamese'])files.push(`./vendor/${font}-${subset}.woff2`);
for(const subset of ['latin','vietnamese'])for(const weight of [400,700])files.push(`./vendor/be-vietnam-pro-${subset}-${weight}.woff2`);
files.push('./study.js?v=27','./practice.js?v=23','./transfer.js?v=21','./vendor/sql-wasm.js','./vendor/sql-wasm.wasm','./vendor/fflate.js','./vendor/recall.anki2');
files.push('./capture.js?v=1');
files.push('./cambridge-ielts-21.js?v=2');
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('recall-desk-shell-')&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  const shell=new URL('./index.html',self.location.href);
  if(event.request.mode==='navigate'&&[new URL('./',shell).pathname,shell.pathname].includes(new URL(event.request.url).pathname)){
    event.respondWith(fetch(event.request).catch(async()=>await (await caches.open(cacheName)).match(shell)??Response.error()));return;
  }
  if(!files.slice(2).some(file=>new URL(file,shell).href===event.request.url))return;
  event.respondWith(fetch(event.request).catch(async()=>await (await caches.open(cacheName)).match(event.request)??Response.error()));
});
