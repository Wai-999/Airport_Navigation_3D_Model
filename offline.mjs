import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
const paths = readdirSync('dist', { recursive: true })
  .filter((p) => statSync('dist/' + p).isFile() && p !== 'sw.js')
  .map((x) => './' + x)
const version = createHash('sha256')
for (const path of paths) version.update(path).update(readFileSync('dist/' + path))
const id = version.digest('hex').slice(0, 12)
writeFileSync(
  'dist/sw.js',
  `
const prefix='airpath-terminal-v1-'
const name=prefix+'${id}'
const paths=${JSON.stringify(paths)}
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(c=>c.addAll(paths))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys()) if(k.startsWith(prefix)&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const r=event.request
 if(!r.url.startsWith(self.registration.scope)||r.method!=='GET')return
 const key=r.mode==='navigate'?'./index.html':r
 event.respondWith(caches.open(name).then(c=>c.match(key,{ignoreVary:true})).then(hit=>hit||fetch(r)))
})
`,
)
