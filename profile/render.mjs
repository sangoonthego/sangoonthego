import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const config=JSON.parse(fs.readFileSync(path.join(dir,'config.json'),'utf8'));
const data=JSON.parse(fs.readFileSync(path.join(dir,'data.json'),'utf8'));
const out=path.join(dir,'cards');
fs.mkdirSync(out,{recursive:true});
const themes={
  dark:{bg:'#0b1420',panel:'#101e2c',line:'#244054',ink:'#dcebf2',muted:'#8dabbc',accent:'#53d4e9',pixels:['#142b3d','#1b4c68','#237f9e','#399db4','#73d9e7']},
  light:{bg:'#f4f9fc',panel:'#e7f1f7',line:'#b3ccdb',ink:'#163446',muted:'#476778',accent:'#087e9a',pixels:['#dbe9f0','#b0d4e2','#83bdd0','#3d98b4','#087e9a']}
};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const cut=(s,n)=>String(s??'').length>n?String(s).slice(0,n-1)+'…':String(s??'');
const rect=(x,y,w,h,fill,rx=0,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const line=(x1,y1,x2,y2,color)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" fill="none"/>`;
const text=(x,y,s,t,size=18,fill=t.ink,weight=400,anchor='start')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace" text-anchor="${anchor}">${esc(s)}</text>`;
const frame=(w,h,t,body,title)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(title)}</title>${rect(.5,.5,w-1,h-1,t.bg,10,t.line)}${body}</svg>\n`;
const label=(s,t,x=24,y=34)=>text(x,y,s,t,20,t.ink,700)+rect(x,y+10,46,3,t.accent,1);
const pixels={
 S:['01111','11000','11000','01110','00011','00011','11110'],
 A:['01110','11011','11011','11111','11011','11011','11011'],
 N:['11001','11101','11101','11111','11011','11011','11001'],
 G:['01111','11000','11000','11011','11011','11011','01111'],
 O:['01110','11011','11011','11011','11011','11011','01110']
};
function pixelName(t,x,y,word,size=15){
  let s='';Array.from(word).forEach((ch,i)=>{const glyph=pixels[ch]??pixels.O;glyph.forEach((row,r)=>Array.from(row).forEach((bit,c)=>{s+=rect(x+(i*6+c)*size,y+r*size,size-2,size-2,bit==='1'?t.pixels[3+(r+c)%2]:t.pixels[0],2)}))});return s;
}
function emblem(t){
  let s=rect(24,25,150,150,t.panel,8,t.line);
  for(let r=0;r<11;r++)for(let c=0;c<11;c++)s+=rect(38+c*11,39+r*11,9,9,t.pixels[(r*17+c*11)%13===0?1:0],1);
  const icon=['001111100','011000110','110000000','110000000','011111100','000000110','000000110','110001100','011111000'];
  icon.forEach((row,r)=>Array.from(row).forEach((b,c)=>{if(b==='1')s+=rect(49+c*11,50+r*11,9,9,t.pixels[3+(r+c)%2],1)}));return s;
}
function header(t){
  let s=emblem(t)+text(202,31,'> @'+config.username,t,16,t.muted)+pixelName(t,202,46,config.name,15);
  s+=text(202,171,config.role,t,19,t.ink,700)+text(202,197,config.location+'  /  '+config.focus,t,14,t.muted);
  return frame(900,218,t,s,'Sango — '+config.role);
}
function commits(t){
 let s=label('Recent commits',t)+text(876,34,'PUBLIC · VERIFIED AUTHOR',t,13,t.muted,400,'end');
 const rows=data.commits??[]; const h=78+Math.max(rows.length,1)*55;
 if(!rows.length)s+=text(24,83,'No public commits available.',t,16,t.muted);
 rows.forEach((c,i)=>{const y=76+i*55;
 if(i<rows.length-1)s+=line(30,y+1,30,y+56,t.line);
 s+=rect(25,y-10,10,10,t.accent,2)+text(48,y,c.sha,t,16,t.accent,700)+text(146,y,cut(c.repo,40),t,17,t.ink,700)+text(876,y,new Date(c.date).toLocaleString('en-GB',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'})+' ICT',t,13,t.muted,400,'end')+text(48,y+25,cut(c.message,91),t,14,t.muted);
 });return frame(900,h,t,s,'Recent public commits');
}
function stack(t){
 let s=label('Tech stack',t);
 const tile=134,gap=10;
 config.stack.forEach((name,i)=>{const x=24+i*(tile+gap);s+=rect(x,60,tile,92,t.panel,7,t.line);const sym=['FL','D','PY','TS','JS','PT'][i]??name.slice(0,2).toUpperCase();s+=text(x+tile/2,101,sym,t,29,t.accent,700,'middle')+text(x+tile/2,133,name,t,15,t.ink,600,'middle');});
 return frame(900,173,t,s,'Tech stack: '+config.stack.join(', '));
}
function stats(t){
 let s=label('GitHub stats',t)+label('Languages',t,470)+line(450,22,450,261,t.line);
 const pairs=[['Commits','commits'],['PRs','prs'],['Issues','issues'],['Stars','stars'],['Repos','repositories']];
 const max=Math.max(1,...pairs.map(([,k])=>data.stats?.[k]??0));
 pairs.forEach(([name,k],i)=>{const x=27+i*82,v=data.stats?.[k],n=v==null?0:Math.ceil(v/max*12);
 for(let r=0;r<12;r++)for(let c=0;c<4;c++)s+=rect(x+c*13,207-r*11,11,9,r<n?t.pixels[2+Math.floor(r/4)]:t.pixels[0],1);
 s+=text(x+25,75,v??'—',t,20,t.ink,700,'middle')+text(x+25,240,name,t,13,t.muted,500,'middle');
 });
 const langColors=t===themes.dark?['#53d4e9','#299bbd','#2a719c','#6479c7','#67a9b9','#9caebd']:['#087e9a','#3d98b4','#286d9c','#675cb0','#508193','#99aebb'];
 const langs=data.languages; if(!langs||!langs.length){
  s+=text(470,98,'Awaiting GitHub API',t,17,t.muted)+text(470,126,'Language bytes appear after refresh.',t,12,t.muted);
 }else{
  const cells=langs.flatMap(l=>Array(Math.round(l.percent)).fill(l.name));while(cells.length<100)cells.push(langs[0].name);
  for(let i=0;i<100;i++){const j=Math.max(0,langs.findIndex(l=>l.name===cells[i]));s+=rect(470+(i%10)*16,72+Math.floor(i/10)*16,14,14,langColors[j%langColors.length],1);}
  langs.slice(0,6).forEach((l,i)=>{const y=82+i*29;s+=rect(646,y-11,12,12,langColors[i%langColors.length],2)+text(667,y,cut(l.name,20),t,12,t.ink)+text(878,y,l.percent+'%',t,13,t.muted,500,'end')});
 }
 s+=text(24,263,'— = unavailable / yearly activity',t,11,t.muted)+text(470,263,data.languageBasis??'Language bytes in own public repos',t,11,t.muted);
 return frame(900,280,t,s,'GitHub statistics and repository language distribution');
}
export function streaks(days){
 if(!Array.isArray(days)||!days.length)return null;
 let current=0,longest=0,run=0;days.forEach(d=>{run=d.count>0?run+1:0;longest=Math.max(longest,run)});
 let i=days.length-1;if(days[i].count===0)i--;for(;i>=0&&days[i].count>0;i--)current++;
 return {total:days.reduce((n,d)=>n+d.count,0),current,longest};
}
function contributions(t){
 let s=label('Contribution streak',t)+text(876,34,'LAST YEAR',t,13,t.muted,400,'end');
 const days=data.days;const st=streaks(days);
 if(st){let first=new Date(days[0].date+'T00:00:00Z').getUTCDay();const max=Math.max(1,...days.map(d=>d.count));
 days.forEach((d,i)=>{const n=i+first,level=d.count===0?0:Math.min(4,Math.ceil(d.count/max*4));s+=rect(49+Math.floor(n/7)*11,80+(n%7)*14,9,12,t.pixels[level],2)});
 }else{for(let c=0;c<53;c++)for(let r=0;r<7;r++)s+=rect(49+c*11,80+r*14,9,12,t.pixels[0],2);
 s+=rect(141,109,398,34,t.bg,5,t.line)+text(340,132,'Awaiting GitHub contribution calendar',t,15,t.muted,500,'middle');}
 ['Sun','Wed','Sat'].forEach((d,i)=>s+=text(14,90+i*42,d,t,10,t.muted));
 const numbers=[['Contributions',st?.total],['Current streak',st?st.current+'d':null],['Longest streak',st?st.longest+'d':null]];
 numbers.forEach(([l,v],i)=>{s+=text(662,86+i*44,l,t,13,t.muted)+text(876,86+i*44,v??'—',t,20,t.accent,700,'end');});
 s+=text(49,205,'Less',t,11,t.muted);t.pixels.forEach((p,i)=>s+=rect(89+i*14,194,12,12,p,1));s+=text(166,205,'More',t,11,t.muted);
 return frame(900,228,t,s,'Contribution calendar and streaks');
}
function projects(t){
 let s=label('Current projects',t);
 function wrap(str,limit){const lines=[];let a='';for(const word of str.split(' ')){if(a&&a.length+word.length+1>limit){lines.push(a);a=word}else a+=(a?' ':'')+word;}if(a)lines.push(a);return lines;}
 config.projects.forEach((p,i)=>{const x=24+(i%2)*432,y=62+Math.floor(i/2)*166;s+=rect(x,y,420,152,t.panel,7,t.line);
 s+=rect(x+16,y+16,6,22,t.accent,2)+text(x+33,y+35,p.name,t,20,t.ink,700)+text(x+404,y+33,p.kind,t,11,t.accent,500,'end');
 wrap(p.description,48).slice(0,2).forEach((ln,j)=>s+=text(x+16,y+65+j*17,ln,t,14,t.ink));
 s+=text(x+16,y+110,cut(p.stack,45),t,13,t.muted)+text(x+16,y+135,p.status,t,12,t.accent,600);
 });return frame(900,62+Math.ceil(config.projects.length/2)*166+8,t,s,'Current projects: '+config.projects.map(p=>p.name).join(', '));
}
for(const [theme,t] of Object.entries(themes)){
 for(const [name,fn] of Object.entries({header,commits,stack,stats,contributions,projects})){
  fs.writeFileSync(path.join(out,name+'-'+theme+'.svg'),fn(t));
 }
}
const alts={
 header:config.name+' — '+config.role,
 commits:'Recent public commits: '+(data.commits??[]).map(c=>c.repo+' '+c.sha+' '+c.message).join('; '),
 stack:'Tech stack: '+config.stack.join(', '),
 stats:'GitHub stats: '+Object.entries(data.stats??{}).map(([k,v])=>k+' '+(v??'unavailable')).join(', ')+'; languages ('+(data.languageBasis??'repo bytes')+'): '+(data.languages?.map(x=>x.name+' '+x.percent+'%').join(', ')||'awaiting data'),
 contributions:'Contribution streak: '+(data.days?JSON.stringify(streaks(data.days)):'awaiting GitHub API'),
 projects:'Current projects: '+config.projects.map(p=>p.name+' — '+p.description).join('; ')
};
const pict=name=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img width="100%" src="profile/cards/${name}-light.svg" alt="${esc(alts[name])}"></picture>`;
const links=config.projects.filter(p=>p.url).map(p=>`[${p.name} — ${p.linkLabel}](${p.url})`).join(' · ');
fs.writeFileSync(path.join(dir,'..','README.md'),`<!-- Generated by profile/render.mjs; edit profile/config.json instead. -->\n\n<p align="center">${pict('header')}</p>\n\n${['commits','stack','stats','contributions','projects'].map(n=>`<p align="center">${pict(n)}</p>`).join('\n\n')}\n\n${links}\n\n### About\n\nI'm interested in **product thinking**, **AI systems**, **creative tools**, and **human–AI collaboration**.\n\nI explore real-world problems through **research → structure → experimentation → iteration**.\n\n### Contact\n\n- Email: **knkidngoc@gmail.com**\n- LinkedIn: [ntngoc2002](https://www.linkedin.com/in/ntngoc2002/)\n- Instagram: [_sango.dono_](https://www.instagram.com/_sango.dono_)\n- Facebook: [tuanngoc.nguyen.52056](https://www.facebook.com/tuanngoc.nguyen.52056)\n\n<sub>Public GitHub data · Last snapshot: ${esc(data.updated)} · [Source](profile/)</sub>\n`);
