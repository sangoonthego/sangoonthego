import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url));
const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'sango-render-'));
try{
 const p=path.join(fixture,'profile');fs.mkdirSync(p);
 for(const name of ['config.json','render.mjs','data.json']) fs.copyFileSync(path.join(dir,name),path.join(p,name));
 const data=JSON.parse(fs.readFileSync(path.join(p,'data.json'),'utf8'));
 data.days=[{date:'2026-12-22',count:2},{date:'2026-12-23',count:3},{date:'2026-12-24',count:1},{date:'2026-12-25',count:0}];
 data.stats.commits=6;
 data.commits=[{sha:'abc1234',repo:'demo',message:'test <html> & XML',date:'2026-12-22T00:00:00Z'}];
 fs.writeFileSync(path.join(p,'data.json'),JSON.stringify(data));
 execFileSync(process.execPath,[path.join(p,'render.mjs')]);
 const readme=fs.readFileSync(path.join(fixture,'README.md'),'utf8');
 assert.equal((readme.match(/<picture>/g)||[]).length,6);
 for(const theme of ['dark','light']){
   for(const card of ['header','commits','stack','stats','contributions','projects']){
     const svg=fs.readFileSync(path.join(p,'cards',card+'-'+theme+'.svg'),'utf8');
     assert.match(svg,/^<svg /);assert.match(svg,/<\/svg>\n$/);
     assert(!svg.includes('NaN'));
   }
   assert.match(fs.readFileSync(path.join(p,'cards','commits-'+theme+'.svg'),'utf8'),/test &lt;html&gt; &amp; XML/);
   assert(!fs.readFileSync(path.join(p,'cards','contributions-'+theme+'.svg'),'utf8').includes('Awaiting'));
 }
 assert.match(readme,/"current":3|"current&quot;:3|&quot;current&quot;:3/);
 console.log('PASS: 12 cards, dual themes, escaping, filled calendar and current streak.');
}finally{fs.rmSync(fixture,{recursive:true,force:true});}
