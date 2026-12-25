import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const json=n=>JSON.parse(fs.readFileSync(path.join(dir,n),'utf8'));
const config=json('config.json'), data=json('data.json'), icons=json('assets/tech-icons.json'), avatar=json('assets/avatar.json');
const font=fs.readFileSync(path.join(dir,'assets/font.woff.b64'),'utf8').trim();
const out=path.join(dir,'cards');fs.mkdirSync(out,{recursive:true});
const W=1200;
// Charcoal in dark mode, warm ash in light mode; restrained amber is the only saturated accent.
const themes={
 dark:{bg:'#161616',panel:'#202020',panel2:'#191919',line:'#393735',ink:'#e8e6e1',muted:'#b1aea7',subtle:'#8c8983',accent:'#c8c4bb',amber:'#d5a45e',status:'#b7bdb3',cells:['#252525','#474541','#716e68','#aaa69e','#e0dcd4'],languages:['#c8c4bb','#77746e','#e8e6e1','#d5a45e','#4d4b48','#9b9891'],shine:'#f3efe7'},
 light:{bg:'#f5f3ef',panel:'#eae7e2',panel2:'#f0ede8',line:'#c9c5be',ink:'#292826',muted:'#55524e',subtle:'#6f6b64',accent:'#514f49',amber:'#89561d',status:'#535b50',cells:['#e5e1db','#c5c0b8','#9b968e','#6a6761','#3d3b37'],languages:['#514f49','#99958c','#292826','#89561d','#c5c0b8','#77736c'],shine:'#fffaf0'}
};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const cut=(s,n)=>String(s??'').length>n?String(s).slice(0,n-1)+'…':String(s??'');
const R=(x,y,w,h,fill,rx=0,stroke='none',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
const L=(x1,y1,x2,y2,c,sw=1,extra='')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${sw}" fill="none" ${extra}/>`;
// Preserve the original pixel portrait's local contrast; gently desaturate into warm graphite.
const charcoalPixel=hex=>{
 const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
 const l=.2126*r+.7152*g+.0722*b;
 return '#'+[r,g,b].map((v,i)=>Math.max(0,Math.min(255,Math.round(l*.87+v*.13+[2,1,-2][i]))).toString(16).padStart(2,'0')).join('');
};
const C=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const T=(x,y,str,t,size=22,fill=t.ink,anchor='start')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${esc(str)}</text>`;
const G=(s,cls='enter',delay=0)=>`<g class="${cls}" style="--d:${delay.toFixed(2)}s">${s}</g>`;
const P=(x,y,w,h,t)=>R(x+.6,y+.6,w-1.2,h-1.2,t.bg,15,t.line);
const sprite=(x,y,t,kind='grid')=>{
 const maps={
  grid:['11011','11011','00000','11011','11011'],
  graph:['10001','11011','01110','00100','00110'],
  layer:['00100','01110','11111','01110','00100'],
  pulse:['00000','00100','10101','01110','00100'],
  terminal:['11111','10001','11001','10111','11111'],
  calendar:['11111','10001','10101','10001','11111'],
  spark:['00100','01110','11111','01110','00100'],
  project:['01110','11011','10001','11011','01110'],
  code:['01010','10001','10101','10001','01010']
 };
 return (maps[kind]??maps.grid).map((r,i)=>[...r].map((v,j)=>v==='1'?R(x+j*5,y+i*5,4,4,t.accent,1):'').join('')).join('');
};
const heading=(label,t,kind='grid',right='',x=30,y=39,w=W)=>{
 let s=sprite(x,y-21,t,kind)+T(x+39,y,label,t,28,t.ink);
 if(right)s+=T(x+w-60,y-2,right,t,17,t.muted,'end');
 return s;
};
const css=`
 @font-face{font-family:SangoMono;src:url(data:font/woff;base64,${font}) format('woff');font-weight:600;font-display:swap}
 text{font-family:SangoMono,"JetBrains Mono",ui-monospace,Consolas,monospace;font-weight:600;font-variant-ligatures:none}
 @media(prefers-reduced-motion:no-preference){
 .enter{animation:enter .68s cubic-bezier(.2,.7,.2,1) var(--d,0s) both}
 .build{transform-box:fill-box;transform-origin:50% 100%;animation:build .92s cubic-bezier(.22,.72,.22,1) var(--d,0s) both}
 .pixel{animation:pixel .86s ease-out var(--d,0s) both}
 .cursor{animation:cursor 1.15s steps(1,end) infinite}
 .beacon{animation:beacon 2.4s ease-in-out infinite}
 .shimmer{animation:shimmer 5.8s ease-in-out infinite}
 .scan{animation:scan 8s linear infinite}
 .equalizer{transform-box:fill-box;transform-origin:bottom;animation:equalizer 1.25s ease-in-out var(--d,0s) infinite alternate}
 }
 @keyframes enter{from{opacity:.5;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
 @keyframes build{from{opacity:.52;transform:scaleY(.22)}to{opacity:1;transform:scaleY(1)}}
 @keyframes pixel{from{opacity:.27}to{opacity:1}}
 @keyframes cursor{0%,60%{opacity:1}61%,100%{opacity:.12}}
 @keyframes beacon{0%,100%{opacity:1}50%{opacity:.4}}
 @keyframes shimmer{0%,20%{transform:translateX(-820px);opacity:.05}48%{opacity:.87}66%,100%{transform:translateX(1080px);opacity:.05}}
 @keyframes scan{0%{transform:translateY(-290px);opacity:0}10%,85%{opacity:.28}100%{transform:translateY(320px);opacity:0}}
 @keyframes equalizer{from{transform:scaleY(.48)}to{transform:scaleY(1)}}
 @media(prefers-reduced-motion:reduce){*{animation:none!important}}
`;
const frame=(w,h,t,body,title,defs='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(title)}</title><style><![CDATA[${css}]]></style><defs>${defs}</defs>${body}</svg>\n`;
const glyphs={
 S:['01111','11000','11000','01110','00011','00011','11110'],A:['01110','11011','11011','11111','11011','11011','11011'],
 N:['11001','11101','11101','11011','11011','11011','11001'],G:['01111','11000','11000','11011','11011','11011','01111'],O:['01110','11011','11011','11011','11011','11011','01110']
};
function header(t){
 const h=364;let body=P(0,0,W,h,t);
 let defs='<clipPath id="panel"><rect x="1" y="1" width="1198" height="362" rx="15"/></clipPath>'+ 
 `<radialGradient id="ambient" cx="94%" cy="0%" r="80%"><stop stop-color="${t.amber}" stop-opacity=".13"/><stop offset=".57" stop-color="${t.accent}" stop-opacity=".04"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></radialGradient><linearGradient id="shine"><stop stop-color="${t.shine}" stop-opacity="0"/><stop offset=".5" stop-color="${t.shine}" stop-opacity=".96"/><stop offset="1" stop-color="${t.shine}" stop-opacity="0"/></linearGradient>`;
 body+=R(1,1,1198,362,'url(#ambient)',15);
 const px=35,py=35,step=7.15;
 body+=R(px-9,py-9,304,304,t.panel,8,t.line);
 const bands=Array.from({length:20},()=>[]);
 avatar.pixels.forEach((color,i)=>{const x=i%40,y=Math.floor(i/40);bands[Math.floor((x+y)/4)].push(R(px+x*step,py+y*step,step-.7,step-.7,charcoalPixel(color),1));});
 body+=bands.map((b,i)=>G(b.join(''),'pixel',.02*i)).join('');
 defs+=`<clipPath id="avatar-mask"><rect x="${px}" y="${py}" width="${40*step}" height="${40*step}"/></clipPath><linearGradient id="avatar-scan" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t.accent}" stop-opacity="0"/><stop offset=".5" stop-color="${t.shine}" stop-opacity=".45"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></linearGradient>`;
 body+=`<g clip-path="url(#avatar-mask)"><rect class="scan" x="${px}" y="${py}" width="${40*step}" height="36" fill="url(#avatar-scan)" opacity="0"/></g>`;
 const corners=[[px-4,py-4,1,1],[px+40*step+2,py-4,-1,1],[px-4,py+40*step+2,1,-1],[px+40*step+2,py+40*step+2,-1,-1]];
 corners.forEach(([x,y,sx,sy])=>body+=L(x,y,x+sx*18,y,t.accent,2)+L(x,y,x,y+sy*18,t.accent,2));
 body+=T(px+143,342,'40 × 40 · GitHub avatar',t,15,t.muted,'middle');
 const tx=368;
 body+=C(tx,50,4.5,t.amber)+C(tx+15,50,4.5,t.accent)+C(tx+30,50,4.5,t.cells[2])+T(tx+48,57,'>_',t,21,t.amber)+T(tx+93,57,'@'+config.username,t,22,t.muted)+R(tx+300,39,9,23,t.accent,2,'none','class="cursor"');
 body+=R(1001,31,164,36,t.panel,18,t.line)+C(1020,49,5,t.status,'class="beacon"')+T(1034,55,'UTC+7',t,17,t.muted)+T(1151,55,'VN',t,17,t.accent,'end');
 const cell=25, gridX=tx,gridY=89;
 let mask='',led='';
 [...config.name].forEach((ch,k)=>(glyphs[ch]??glyphs.O).forEach((row,r)=>[...row].forEach((v,c)=>{
  const x=gridX+(k*6+c)*cell,y=gridY+r*cell;
  led+=R(x,y,cell-3,cell-3,v==='1'?t.cells[3]:t.cells[0],3);
  if(v==='1')mask+=R(x,y,cell-3,cell-3,'white',3);
 })));
 defs+='<clipPath id="lit-pixels">'+mask+'</clipPath>';
 body+=G(led,'pixel',.12)+`<g clip-path="url(#lit-pixels)"><rect class="shimmer" x="160" y="80" width="260" height="190" fill="url(#shine)" transform="skewX(-10)"/></g>`;
 body+=G(T(tx,302,config.role.replace('•','·'),t,27,t.ink)+L(tx,316,1165,316,t.line)+T(tx,344,'Vietnam  /  Software & creative intelligence',t,18,t.muted)+T(1165,344,'github.com/sangoonthego ↗',t,16,t.accent,'end'),'enter',.3);
 return frame(W,h,t,body,'SANGO — '+config.role,defs);
}
function focus(t){
 const h=242,gap=14,a=593,b=607;let s=P(0,0,a,h,t)+P(b,0,a,h,t);
 s+=heading('Current focus',t,'terminal','',25,43,a)+heading('Working principles',t,'spark','',b+25,43,a);
 // A small original terminal illustration adds a focal point without overwhelming content.
 s+=R(29,67,169,143,t.panel,10,t.line)+R(42,82,143,112,t.panel2,6,t.line);
 s+=C(54,94,3,t.amber)+C(64,94,3,t.accent)+C(74,94,3,t.cells[2])+L(42,104,185,104,t.line);
 s+=T(53,129,'> research',t,13,t.accent)+T(53,148,'> build',t,13,t.ink)+T(53,167,'> iterate',t,13,t.muted)+R(143,155,7,13,t.accent,1,'none','class="cursor"');
 const focusRows=[['BUILD','Recut'],['EXPLORE','Applied AI'],['ENGINEER','Reliable software']];
 focusRows.forEach(([key,value],i)=>{const y=89+i*47;s+=G(T(221,y,key,t,14,t.accent)+T(221,y+22,value,t,19,t.ink),'enter',.07*i)});
 const steps=[['01','Understand the problem'],['02','Structure the system'],['03','Experiment with evidence'],['04','Iterate what works']];
 steps.forEach(([n,v],i)=>{const y=91+i*40;s+=G(R(b+30,y-16,4,22,i===0?t.amber:i===3?t.status:t.accent,1)+T(b+47,y,n,t,16,i===0?t.amber:t.accent)+T(b+92,y,v,t,21,t.ink),'enter',.09*i)});
 return frame(W,h,t,s,'Current focus and research-driven working principles');
}
function commits(t){
 const rows=data.commits??[],h=Math.max(145,91+rows.length*68);let s=P(0,0,W,h,t)+heading('Recent commits',t,'graph','$ git log · public');
 if(!rows.length)s+=T(40,106,'No public commits available.',t,21,t.muted);
 rows.forEach((c,i)=>{
  const y=91+i*68,x=44;const accent=i===0?t.amber:t.cells[3];if(i<rows.length-1)s+=L(x,y+2,x,y+68,t.cells[1],3);
  const node=R(x-7,y-15,14,14,accent,3,'none',i===0?'class="beacon"':'')+R(x-3,y-11,6,6,t.bg,1);
  const stamp=new Date(c.date).toLocaleString('en-GB',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).replace(',','')+' ICT';
  s+=G(node+T(72,y,c.sha,t,23,accent)+T(213,y,cut(c.repo,37),t,24,t.ink)+T(1167,y,stamp,t,18,t.muted,'end')+T(213,y+29,cut(c.message,75),t,19,t.muted),'enter',.08*i);
 });
 return frame(W,h,t,s,'Recent public authored commits');
}
function stack(t){
 const h=233;let s=P(0,0,W,h,t)+heading('Tech stack',t,'layer');
 for(let i=0;i<8;i++)s+=R(1056+i*14,26,10,10,i===7?t.amber:t.cells[Math.floor(i/2)],2);
 const count=config.stack.length,g=12,w=(W-64-(count-1)*g)/count;
 config.stack.forEach((name,i)=>{const x=32+i*(w+g),cx=x+w/2;
 s+=R(x,70,w,137,t.panel,12,t.line);const d=icons[name];
 s+=G(d?`<g transform="translate(${cx-30} 88) scale(2.5)"><path fill="${t.ink}" d="${esc(d)}"/></g>`:T(cx,133,name.slice(0,2),t,32,t.ink,'middle'),'enter',i*.07);
 s+=T(cx,185,name,t,21,t.ink,'middle');
 });
 return frame(W,h,t,s,'Technology stack: '+config.stack.join(', '));
}
function stats(t){
 const h=330,a=593,b=607;let s=P(0,0,a,h,t)+P(b,0,a,h,t)+heading('GitHub stats',t,'pulse','',25,43,a)+heading('Languages',t,'grid','',b+25,43,a);
 const pairs=[['Commits','commits'],['PRs','prs'],['Issues','issues'],['Stars','stars'],['Repos','repositories']];
 const max=Math.max(1,...pairs.map(([,k])=>data.stats?.[k]??0));
 pairs.forEach(([label,k],i)=>{
  const x=40+i*108,v=data.stats?.[k],n=v==null?0:v>0?Math.max(1,Math.ceil(Math.log1p(v)/Math.log1p(max)*12)):0;
  const filled=[];for(let r=0;r<12;r++)for(let c=0;c<4;c++){
   const xx=x+c*17,yy=248-r*13;
   if(r<n)filled.push(R(xx,yy,15,11,r===n-1&&k==='commits'?t.amber:t.cells[Math.min(4,1+Math.floor(r/3))],2));
   else s+=R(xx,yy,15,11,t.cells[0],2);
  }
  s+=G(filled.join(''),'build',i*.07)+T(x+32,90,v??'—',t,30,k==='commits'?t.amber:t.ink,'middle')+T(x+32,288,label,t,17,t.muted,'middle');
 });
 s+=T(28,316,'Log bars · activity: 365d · stars/repos: public',t,13,t.subtle);
 const lg=data.languages??[],colors=t.languages;
 if(lg.length){
  const raw=lg.map(l=>Math.max(0,l.percent)),round=raw.map(Math.floor);
  let rem=100-round.reduce((a,b)=>a+b,0);
  const order=raw.map((n,i)=>[i,n-round[i]]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<rem&&i<order.length;i++)round[order[i][0]]++;
  let cells=[];round.forEach((n,i)=>{for(let j=0;j<n;j++)cells.push(i)});while(cells.length<100)cells.push(0);
  for(let i=0;i<100;i++)s+=G(R(b+35+(i%10)*23,77+Math.floor(i/10)*23,20,20,colors[cells[i]]??t.cells[1],3),'pixel',i*.004);
  lg.slice(0,6).forEach((l,i)=>{const y=92+i*38;s+=R(b+293,y-15,16,16,colors[i],3)+T(b+321,y,cut(l.name,17),t,17,t.ink)+T(1170,y,l.percent.toFixed(1).replace(/\.0$/,'')+'%',t,18,t.ink,'end')});
 }else s+=T(b+35,100,'Language data unavailable',t,20,t.muted);
 s+=T(b+27,316,cut(data.languageBasis??'Language bytes in public repositories',60),t,13,t.subtle);
 return frame(W,h,t,s,'GitHub statistics and language distribution');
}
export function streaks(days){
 if(!Array.isArray(days)||!days.length)return null;
 let longest=0,run=0;days.forEach(d=>{run=d.count>0?run+1:0;longest=Math.max(longest,run)});
 let current=0,i=days.length-1;if(days[i].count===0)i--;for(;i>=0&&days[i].count>0;i--)current++;
 return {total:days.reduce((n,d)=>n+d.count,0),current,longest,active:days.filter(d=>d.count>0).length};
}
function calendar(t){
 const h=275,days=data.days??[],st=streaks(days);let s=P(0,0,W,h,t)+heading('Contribution streak',t,'calendar','GitHub · last 365 days');
 const x=67,y=91,step=14.2,first=days.length?new Date(days[0].date+'T00:00:00Z').getUTCDay():0,max=Math.max(1,...days.map(d=>d.count));let lastMonth='',lastLabelCol=-4;
 days.forEach((d,i)=>{
  const n=i+first,col=Math.floor(n/7),row=n%7,level=d.count===0?0:Math.min(4,Math.max(1,Math.ceil(d.count/max*4)));
  if(d.date.slice(5,7)!==lastMonth){lastMonth=d.date.slice(5,7);if(col<51&&col-lastLabelCol>=3&&!(i===0&&Number(d.date.slice(8,10))>20)){lastLabelCol=col;s+=T(x+col*step,78,new Date(d.date+'T00:00:00Z').toLocaleString('en-US',{month:'short',timeZone:'UTC'}),t,13,t.subtle);}}
  s+=G(R(x+col*step,y+row*17,12,14,t.cells[level],2),'pixel',col*.006);
 });
 if(!st)s+=T(420,156,'Public calendar unavailable',t,22,t.muted,'middle');
 ['Sun','Wed','Sat'].forEach((v,i)=>s+=T(23,y+11+i*51,v,t,12,t.subtle));
 s+=L(851,78,851,225,t.line);
 const values=[['Contributions',st?.total],['Current streak',st?st.current+'d':null],['Longest streak',st?st.longest+'d':null]];
 values.forEach(([l,v],i)=>{const yy=103+i*49;s+=T(877,yy,l,t,18,t.muted)+T(1168,yy,v??'—',t,26,i===0?t.ink:t.accent,'end')});
 s+=T(66,241,'Less',t,14,t.muted);t.cells.forEach((p,i)=>s+=R(115+i*19,229,15,15,p,2));s+=T(216,241,'More',t,14,t.muted)+T(1168,249,days.length?days[0].date+' — '+days.at(-1).date:'',t,13,t.subtle,'end');
 return frame(W,h,t,s,'Contribution calendar and streaks');
}
function rhythm(t){
 const h=277,days=data.days??[],st=streaks(days);let s=P(0,0,W,h,t)+heading('Coding rhythm',t,'pulse',st?'Active '+st.active+'/'+days.length+' days · '+(st.total/days.length).toFixed(1)+'/day':'');
 const weekday=Array(7).fill(0),months=new Map();
 days.forEach(d=>{const dt=new Date(d.date+'T00:00:00Z'),idx=(dt.getUTCDay()+6)%7;weekday[idx]+=d.count;const k=d.date.slice(0,7);months.set(k,(months.get(k)||0)+d.count)});
 s+=T(32,87,'CONTRIBUTIONS BY WEEKDAY',t,15,t.accent)+T(552,87,'MONTHLY MOMENTUM',t,15,t.accent)+L(525,81,525,250,t.line);
 const wm=Math.max(1,...weekday),mm=Math.max(1,...months.values());
 weekday.forEach((v,i)=>{const xx=40+i*67,hh=v?Math.max(5,v/wm*115):0; s+=R(xx,110,42,115,t.panel,4,t.line)+G(R(xx,225-hh,42,hh,v===wm?t.amber:t.cells[3],4),'build',i*.07)+T(xx+21,104,v,t,14,t.muted,'middle')+T(xx+21,249,['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],t,13,t.muted,'middle')});
 const list=[...months.entries()].slice(-12); const colW=608/Math.max(list.length,1);
 list.forEach(([k,v],i)=>{const x=551+i*colW,hh=v?Math.max(5,v/mm*110):0; s+=G(R(x,225-hh,Math.min(36,colW-8),hh,v===mm?t.amber:t.cells[3],4),'build',i*.035)+T(x+Math.min(36,colW-8)/2,218-hh,v,t,12,t.muted,'middle')+T(x+Math.min(36,colW-8)/2,248,new Date(k+'-01T00:00:00Z').toLocaleString('en-US',{month:'short',timeZone:'UTC'}),t,12,t.muted,'middle');});
 return frame(W,h,t,s,'Coding rhythm, derived from the public contribution calendar');
}
function spotlight(t){
 const list=(data.spotlight??[]).slice(0,4),h=75+Math.max(1,list.length)*52;let s=P(0,0,W,h,t)+heading('Pull request spotlight',t,'graph','Public PRs · recent');
 list.forEach((p,i)=>{const y=94+i*52;const color=p.state==='MERGED'?t.status:p.state==='OPEN'?t.amber:t.muted;
 s+=G(C(40,y-6,5,color)+T(58,y,cut(p.repo.split('/').at(-1),26),t,20,t.accent)+T(325,y,'#'+p.number+' '+cut(p.title,53),t,19,t.ink)+T(1166,y,p.state,t,15,color,'end'),'enter',.08*i);
 if(i<list.length-1)s+=L(30,y+18,1170,y+18,t.line);
 });if(!list.length)s+=T(36,102,'No public PR data available.',t,20,t.muted);
 return frame(W,h,t,s,'Recent public pull requests');
}
const wrap=(str,limit)=>{let a='',lines=[];for(const word of str.split(' ')){if(a&&a.length+word.length+1>limit){lines.push(a);a=word}else a+=(a?' ':'')+word}if(a)lines.push(a);return lines};
function projectCard(t,p,i){
 const w=590,h=244;
 let s=P(0,0,w,h,t)+R(24,25,55,55,t.panel,9,t.line);
 s+=sprite(39,40,t,['spark','pulse','graph','terminal'][i%4])+T(96,48,p.name,t,28,t.ink)+T(w-27,49,p.kind,t,13,t.accent,'end');
 const ls=wrap(p.description,44);ls.slice(0,3).forEach((v,j)=>s+=T(27,107+j*27,v,t,19,t.muted));
 s+=L(27,175,w-27,175,t.line)+T(27,203,cut(p.stack,44),t,16,t.ink)+T(27,228,p.status,t,15,t.status)+T(w-27,228,p.url?'View '+p.linkLabel.toLowerCase()+' ↗':'',t,15,t.accent,'end');
 return frame(w,h,t,G(s,'enter',.05*i),p.name+' — '+p.description);
}
function footer(t){
 let s=P(0,0,W,93,t)+T(30,38,'>_  '+config.focus,t,22,t.ink)+T(30,65,'Public snapshot '+data.updated,t,15,t.muted);
 const eq=[10,16,22,27,18];eq.forEach((h,i)=>s+=G(R(1087+i*16,63-h,10,h,i===4?t.amber:t.accent,2),'equalizer',i*.13));
 return frame(W,93,t,s,'Research, structure, experiment, iterate');
}
const all={header,focus,commits,stack,stats,rhythm,spotlight,contributions:calendar,footer};
for(const [theme,t] of Object.entries(themes)){
 for(const [name,fn] of Object.entries(all))fs.writeFileSync(path.join(out,name+'-'+theme+'.svg'),fn(t));
 config.projects.forEach((p,i)=>fs.writeFileSync(path.join(out,'project-'+(i+1)+'-'+theme+'.svg'),projectCard(t,p,i)));
 // Legacy combined project card remains renderable for users who linked the first revision.
 let s='';config.projects.forEach((p,i)=>{const card=projectCard(t,p,i);s+=`<svg x="${(i%2)*610}" y="${Math.floor(i/2)*257}" width="590" height="244" viewBox="0 0 590 244">${card.slice(card.indexOf('<title>'),card.lastIndexOf('</svg>'))}</svg>`});
 fs.writeFileSync(path.join(out,'projects-'+theme+'.svg'),frame(W,Math.ceil(config.projects.length/2)*257,t,s,'Selected projects'));
}
const alts={header:config.name+' — '+config.role,focus:'Current focus: Recut, applied AI, reliable software. Working principles: understand, structure, experiment, iterate.',commits:'Recent public commits: '+(data.commits??[]).map(c=>c.repo+' '+c.sha+' '+c.message).join('; '),stack:'Tech stack: '+config.stack.join(', '),stats:'GitHub stats: '+Object.entries(data.stats??{}).map(([k,v])=>k+' '+(v??'unavailable')).join(', ')+'; languages: '+(data.languages?.map(x=>x.name+' '+x.percent+'%').join(', ')||'unavailable'),rhythm:'Coding rhythm derived from calendar dates',spotlight:'Public pull requests: '+(data.spotlight??[]).map(p=>p.repo+' #'+p.number+' '+p.title+' '+p.state).join('; '),contributions:'Contribution streak: '+(data.days?JSON.stringify(streaks(data.days)):'unavailable'),footer:config.focus};
config.projects.forEach((p,i)=>alts['project-'+(i+1)]=p.name+' — '+p.description+' · '+p.stack+' · '+p.status);
const picture=(n,width=100,url)=>{const img=`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img width="${width}%" src="profile/cards/${n}-light.svg" alt="${esc(alts[n])}"></picture>`;return url?`<a href="${esc(url)}">${img}</a>`:img};
const row=ps=>'<p align="center">'+ps.join('\n')+'</p>';
const parts=[row([picture('header',100,'https://github.com/'+config.username)]),...['focus','commits','stack','stats','rhythm','spotlight','contributions'].map(n=>row([picture(n)])),'## Selected projects'];
for(let i=0;i<config.projects.length;i+=2){parts.push(row(config.projects.slice(i,i+2).map((p,j)=>picture('project-'+(i+j+1),49,p.url))))}
parts.push(row([picture('footer')]));
fs.writeFileSync(path.join(dir,'..','README.md'),`<!-- Generated by profile/render.mjs; edit profile/config.json instead. -->\n\n${parts.join('\n\n')}\n\n### About\n\nI'm interested in **product thinking**, **AI systems**, **creative tools**, and **human–AI collaboration**.\n\nI explore real-world problems through **research → structure → experimentation → iteration**.\n\n### Contact\n\n- Email: **knkidngoc@gmail.com**\n- LinkedIn: [ntngoc2002](https://www.linkedin.com/in/ntngoc2002/)\n- Instagram: [_sango.dono_](https://www.instagram.com/_sango.dono_)\n- Facebook: [tuanngoc.nguyen.52056](https://www.facebook.com/tuanngoc.nguyen.52056)\n\n<sub>Public GitHub data · Last snapshot: ${esc(data.updated)} · [Source](profile/)</sub>\n`);
console.log('Rendered',Object.keys(all).length+config.projects.length,'cards per theme.');
