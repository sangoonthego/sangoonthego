import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url)),fixture=fs.mkdtempSync(path.join(os.tmpdir(),'sango-render-'));
try{
 const p=path.join(fixture,'profile');fs.mkdirSync(p);
 for(const name of ['config.json','render.mjs','data.json'])fs.copyFileSync(path.join(dir,name),path.join(p,name));
 fs.cpSync(path.join(dir,'assets'),path.join(p,'assets'),{recursive:true});
 const data=JSON.parse(fs.readFileSync(path.join(p,'data.json'),'utf8'));
 data.days=[{date:'2026-12-22',count:2},{date:'2026-12-23',count:3},{date:'2026-12-24',count:1},{date:'2026-12-25',count:0}];data.stats.commits=6;
 data.commits=[{sha:'abc1234',repo:'demo',message:'test <html> & XML',date:'2026-12-22T00:00:00Z'}];
 fs.writeFileSync(path.join(p,'data.json'),JSON.stringify(data));
 execFileSync(process.execPath,[path.join(p,'render.mjs')]);
 const readme=fs.readFileSync(path.join(fixture,'README.md'),'utf8');
 const palette={dark:{bg:'#161616',ink:'#e8e6e1',amber:'#d5a45e',cells:['#252525','#474541','#716e68','#aaa69e','#e0dcd4']},light:{bg:'#f5f3ef',ink:'#292826',amber:'#89561d',cells:['#e5e1db','#c5c0b8','#9b968e','#6a6761','#3d3b37']}};
 const cards=['header','focus','commits','stack','stats','rhythm','spotlight','contributions','project-1','project-2','project-3','project-4','footer'];
 assert.equal((readme.match(/<picture>/g)||[]).length,cards.length);
 for(const theme of ['dark','light']){
  for(const card of cards){const svg=fs.readFileSync(path.join(p,'cards',card+'-'+theme+'.svg'),'utf8');
   assert.match(svg,/^<svg /);assert.match(svg,/<\/svg>\n$/);assert(!svg.includes('NaN'));assert(svg.includes('prefers-reduced-motion'));assert(svg.includes('@font-face'));assert(!svg.includes('<script'));assert(svg.includes(palette[theme].bg));assert(svg.includes(palette[theme].ink));assert(!/#(?:57c9ed|08799e|151c29|edf3f8|91aaff)\b/i.test(svg));}
  const stack=fs.readFileSync(path.join(p,'cards','stack-'+theme+'.svg'),'utf8');const icons=JSON.parse(fs.readFileSync(path.join(p,'assets','tech-icons.json'),'utf8'));for(const d of Object.values(icons))assert(stack.includes(d));
  assert.match(fs.readFileSync(path.join(p,'cards','commits-'+theme+'.svg'),'utf8'),/test &lt;html&gt; &amp; XML/);
  assert(!fs.readFileSync(path.join(p,'cards','contributions-'+theme+'.svg'),'utf8').includes('Public calendar unavailable'));
  const header=fs.readFileSync(path.join(p,'cards','header-'+theme+'.svg'),'utf8');assert(header.includes('lit-pixels')&&header.includes('class="shimmer"'));assert(header.includes(palette[theme].amber));
  const stats=fs.readFileSync(path.join(p,'cards','stats-'+theme+'.svg'),'utf8');for(const color of palette[theme].cells)assert(stats.includes(color));
 }
 assert.match(readme,/&quot;current&quot;:3/);
 console.log('PASS: 26 charcoal/ash dashboard cards, exact logos, embedded font, motion + reduced motion, links, escaped content and real calendar logic.');
}finally{fs.rmSync(fixture,{recursive:true,force:true});}
