// Keeps a copy of the app on the phone so it opens without internet.
// Own files: network first, saved copy when offline or slow.
const CACHE="tharbiya-5";
const SDK=["app","auth","firestore"].map(n=>"https://www.gstatic.com/firebasejs/10.12.2/firebase-"+n+"-compat.js");
const OWN=["./","manifest.json","gold192.png","gold512.png"];
self.addEventListener("install",e=>{self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all([...OWN,...SDK].map(u=>fetch(u,u.startsWith("https")?{mode:"no-cors"}:{cache:"no-cache"}).then(r=>{if(r.ok||r.type==="opaque")return c.put(u,r)}).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
 const own=u.origin===location.origin;
 // fonts and the Firebase library never change for a given address; database calls are left alone
 const fixed=u.hostname==="fonts.gstatic.com"||u.hostname==="fonts.googleapis.com"||(u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/"));
 if((!own&&!fixed)||u.pathname.endsWith(".mp4"))return;
 const save=res=>{if(res.ok||res.type==="opaque"){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res};
 if(fixed)return e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(save)));
 // own files: newest from the network, but on a slow line the saved copy opens after 2 seconds
 const net=fetch(r,{cache:"no-cache"}).then(save),old=()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==="navigate"?caches.match("./"):undefined));
 e.waitUntil(net.catch(()=>{}));
 e.respondWith(Promise.race([net,new Promise(ok=>setTimeout(ok,2000))]).then(x=>x||old().then(h=>h||net)).catch(()=>old()))});
