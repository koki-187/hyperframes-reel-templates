import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const pwa=path.resolve(here,'../../apps/mobile-pwa');
const required=['index.html','advanced.html','review.html','admin.html','editor.html','library.html','offline.html','manifest.webmanifest','sw.js'];
for(const name of required)await fs.access(path.join(pwa,name));

const manifest=JSON.parse(await fs.readFile(path.join(pwa,'manifest.webmanifest'),'utf8'));
assert.equal(manifest.display,'standalone');
assert.equal(manifest.start_url,'./?source=pwa');
assert.ok(manifest.icons?.some(x=>x.sizes==='192x192'));
assert.ok(manifest.icons?.some(x=>x.sizes==='512x512'));
assert.ok(manifest.shortcuts?.some(x=>x.url==='./editor.html'));
assert.ok(manifest.shortcuts?.some(x=>x.url==='./library.html'));

const sw=await fs.readFile(path.join(pwa,'sw.js'),'utf8');
for(const asset of ['./index.html','./advanced.html','./review.html','./admin.html','./editor.html','./library.html','./offline.html','./manifest.webmanifest'])assert.ok(sw.includes(asset),`SW cache missing ${asset}`);
assert.ok(sw.includes('14dna-mobile-v4.14'),'service worker cache version not bumped');
assert.match(sw,/self\.addEventListener\(["']install["']/);
assert.match(sw,/self\.addEventListener\(["']fetch["']/);

const expectations={
 'index.html':['14DNA-ENGINE','manifest.webmanifest','serviceWorker','view-home','view-create','view-library','view-settings','何を作りますか？','AIおすすめ','編集する','Library'],
 'editor.html':['編集パネル','pointerdown','pointermove','Undo','Redo','3案比較'],
 'library.html':['履歴検索','お気に入りDNA','id="q"','id="status"','再利用'],
 'advanced.html':['Quality Review','/api/jobs'],
 'review.html':['/quality','/regenerate','previewUrl'],
 'admin.html':['/api/admin/devices','/api/admin/audit','/api/admin/metrics']
};
for(const [name,tokens] of Object.entries(expectations)){
 const html=await fs.readFile(path.join(pwa,name),'utf8');
 assert.match(html,/<meta name="viewport"/i,`${name}: viewport missing`);
 if(name==='index.html')assert.match(html,/rel="manifest"/i);
 for(const token of tokens)assert.ok(html.includes(token),`${name}: missing ${token}`);
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(Boolean);
 for(const script of scripts){try{new Function(script)}catch(error){throw new Error(`${name}: inline script syntax error: ${error.message}`)}}
}

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const rel=pathname==='/'?'index.html':pathname.replace(/^\//,'');const target=path.resolve(pwa,rel);if(!target.startsWith(pwa)){res.writeHead(403).end();return}const data=await fs.readFile(target);res.setHeader('content-type',types[path.extname(target)]||'application/octet-stream');res.writeHead(200);res.end(data)}catch{res.writeHead(404).end('not found')}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const {port}=server.address();
try{
 for(const route of ['/','/editor.html','/library.html','/manifest.webmanifest','/sw.js']){const r=await fetch(`http://127.0.0.1:${port}${route}`);assert.equal(r.status,200,`${route}: HTTP ${r.status}`);assert.ok((await r.arrayBuffer()).byteLength>0,`${route}: empty response`)}
 const m=await fetch(`http://127.0.0.1:${port}/manifest.webmanifest`);assert.match(m.headers.get('content-type')||'',/manifest\+json/);
}finally{server.close()}

console.log('PWA E2E structural + HTTP smoke: PASS');
