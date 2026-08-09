import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const repo=path.resolve(here,'../..');
const pwa=path.join(repo,'apps/mobile-pwa');
const read=name=>fs.readFile(path.join(pwa,name),'utf8');

const [editor,library,manifestText,sw]=await Promise.all([
  read('editor.html'),read('library.html'),read('manifest.webmanifest'),read('sw.js')
]);
const manifest=JSON.parse(manifestText);

for(const token of ['pointerdown','pointermove','baseDistance','baseAngle','Undo','Redo','focusX','focusY','3案比較','saveVariant','bottom']){
  assert.ok(editor.includes(token),`editor missing ${token}`);
}
assert.ok(editor.includes('touch-action:none'),'editor must disable native touch gestures on stage');
assert.ok(editor.includes('history.length>60'),'undo stack must be bounded');
assert.ok(editor.includes('slice(-3)'),'variants must be bounded to 3');
assert.ok(editor.includes('URL.revokeObjectURL'),'object URLs must be released');

for(const token of ['履歴検索','14dna-history-v5','14dna-favorite-dna-v1','再利用','お気に入りDNA','navigator.clipboard']){
  assert.ok(library.includes(token),`library missing ${token}`);
}
assert.ok(library.includes('textContent')||library.includes('esc('),'library must safely render user data');

const urls=new Set((manifest.shortcuts||[]).map(x=>x.url));
assert.ok(urls.has('./editor.html'),'manifest missing editor shortcut');
assert.ok(urls.has('./library.html'),'manifest missing library shortcut');
assert.ok(sw.includes('./editor.html'),'service worker missing editor cache');
assert.ok(sw.includes('./library.html'),'service worker missing library cache');
assert.ok(sw.includes('14dna-mobile-v4.13'),'service worker cache version not bumped');

console.log('mobile editor/library tests passed');
