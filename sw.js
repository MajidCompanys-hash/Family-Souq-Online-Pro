const C="site-3.81.0-2";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","icons/icon-192.png"])).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C&&n!=="push-cfg").map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&(e.request.mode==="navigate"||/icons\//.test(u.pathname))){const cp=r.clone();caches.open(C).then(c=>c.put(e.request.mode==="navigate"?"./":e.request,cp))}return r}).catch(()=>caches.match(e.request.mode==="navigate"?"./":e.request)))});
/* ---- notifications (Web Push): the push carries nothing; the phone asks the server what's new, then shows it ---- */
const PSC=async()=>{try{const c=await caches.open("push-cfg");const r=await c.match("cfg");return r?await r.json():{}}catch(e){return{}}};
self.addEventListener("push",e=>{e.waitUntil((async()=>{const cfg=await PSC();let l=[];
 if(cfg.api&&cfg.id){try{const r=await fetch(cfg.api+(cfg.api.includes("?")?"&":"?")+"action=pushmsg&id="+encodeURIComponent(cfg.id)+"&t="+Date.now(),{cache:"no-store"});const j=await r.json();l=j.l||[]}catch(err){}}
 if(!l.length)l=[{t:"🔔 إشعار جديد",b:"اضغط للاطلاع",u:{}}];
 for(const m of l.slice(-3))await self.registration.showNotification(m.t||"🔔",{body:m.b||"",icon:cfg.icon||"icons/icon-192.png",badge:cfg.icon||"icons/icon-192.png",tag:m.tag||undefined,renotify:!!m.tag,dir:"rtl",lang:"ar",data:{u:m.u||{},r:m.r||""},vibrate:[80,40,80]});
 try{if(self.navigator&&"setAppBadge"in self.navigator)self.navigator.setAppBadge(l.length)}catch(err){}})())});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil((async()=>{const cfg=await PSC();const d=e.notification.data||{};const u=d.u||{};const scope=self.registration.scope;
 let url=u.url||"";if(!url){const base=(cfg.urls||{})[d.r]||scope;const x=new URL(base,scope);if(d.r==="o"){if(u.go)x.searchParams.set("go",u.go)}else{if(u.pd)x.searchParams.set("pd",u.pd);if(u.st)x.searchParams.set("st",u.st);if(u.v)x.searchParams.set("tab",u.v);if(u.cv)x.searchParams.set("cv",u.cv);if(u.pvo)x.searchParams.set("pvo",u.pvo)}url=x.href}
 const cs=await clients.matchAll({type:"window",includeUncontrolled:true});for(const c of cs){if(c.url.startsWith(scope)&&"navigate"in c){try{await c.focus();await c.navigate(url);return}catch(err){}}}return clients.openWindow(url)})())});
