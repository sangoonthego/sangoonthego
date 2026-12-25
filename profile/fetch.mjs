import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const config=JSON.parse(await fs.readFile(path.join(dir,'config.json'),'utf8'));
const login=config.username;
if(!/^[a-z0-9-]+$/i.test(login))throw Error('Invalid GitHub username');
const headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'sango-profile-dashboard'};
if(process.env.GITHUB_TOKEN)headers.Authorization='Bearer '+process.env.GITHUB_TOKEN;
let previous=JSON.parse(await fs.readFile(path.join(dir,'data.json'),'utf8'));
async function api(endpoint,options={}){
 const response=await fetch('https://api.github.com'+endpoint,{...options,headers:{...headers,...options.headers},signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error('GitHub API '+response.status+' for '+endpoint.split('?')[0]);
 return response.json();
}
async function paginate(endpoint){
 const results=[];for(let page=1;page<=20;page++){const rows=await api(endpoint+(endpoint.includes('?')?'&':'?')+'per_page=100&page='+page);if(!Array.isArray(rows))throw Error('Expected list');results.push(...rows);if(rows.length<100)return results;}
 throw Error('Pagination limit reached; refusing to publish partial counts');
}
async function mapLimit(list,limit,fn){const result=[];for(let i=0;i<list.length;i+=limit)result.push(...await Promise.all(list.slice(i,i+limit).map(fn)));return result;}
const snapshot={...previous,stats:{...previous.stats}};
const date=new Date().toISOString().slice(0,10);
const repos=(await paginate('/users/'+login+'/repos?type=owner&sort=pushed')).filter(r=>r.private===false&&r.owner?.login?.toLowerCase()===login.toLowerCase());
snapshot.stats.repositories=repos.length;
snapshot.stats.stars=repos.reduce((total,r)=>total+r.stargazers_count,0);
let publicRepos=repos.filter(r=>!r.fork&&r.name!==login);
const commits=await mapLimit(publicRepos.slice(0,40),4,async r=>{
 try{
  const rows=await api('/repos/'+r.full_name+'/commits?author='+encodeURIComponent(login)+'&per_page=6');
  return rows.filter(c=>c.author?.login?.toLowerCase()===login.toLowerCase()).map(c=>({sha:c.sha.slice(0,7),repo:r.name,message:c.commit.message.split('\n')[0],date:c.commit.author.date}));
 }catch(error){if(String(error).includes('409'))return [];console.warn('Commit refresh failed: '+r.name);return null;}
});
if(!commits.includes(null))snapshot.commits=commits.flat().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
const languages=await mapLimit(publicRepos,4,async r=>{
 try{return await api('/repos/'+r.full_name+'/languages');}
 catch{console.warn('Language refresh failed: '+r.name);return null;}
});
if(!languages.includes(null)){
 const totals={};for(const item of languages)for(const [name,bytes] of Object.entries(item))if(typeof bytes==='number'&&bytes>0)totals[name]=(totals[name]||0)+bytes;
 const sorted=Object.entries(totals).sort((a,b)=>b[1]-a[1]);const sum=sorted.reduce((n,[,bytes])=>n+bytes,0);
 const top=sorted.slice(0,5);if(sorted.length>5)top.push(['Other',sorted.slice(5).reduce((n,[,bytes])=>n+bytes,0)]);
 snapshot.languageBasis='Language bytes in own public repos';
 snapshot.languages=sum?top.map(([name,bytes])=>({name,percent:Math.round(bytes/sum*1000)/10})):[];
 if(snapshot.languages.length)snapshot.languages[0].percent=Math.round((snapshot.languages[0].percent+100-snapshot.languages.reduce((n,l)=>n+l.percent,0))*10)/10;
}
try{
 const gql=await api('/graphql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query($login:String!){user(login:$login){contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}',variables:{login}})});
 if(gql.errors?.length)throw Error('Contribution query unavailable');
 const c=gql.data?.user?.contributionsCollection;
 if(!c)throw Error('Missing contribution collection');
 // GitHub returns contributions visible to the scoped workflow token. No private repo names or commits are stored.
 snapshot.stats.commits=c.totalCommitContributions;
 snapshot.stats.prs=c.totalPullRequestContributions;
 snapshot.stats.issues=c.totalIssueContributions;
 snapshot.statsBasis='GitHub contribution API · last year';
 const days=c.contributionCalendar.weeks.flatMap(w=>w.contributionDays).map(d=>({date:d.date,count:d.contributionCount})).sort((a,b)=>a.date.localeCompare(b.date)).filter(d=>d.date<=date);
 if(days.length){snapshot.days=days.slice(-365);snapshot.calendarBasis='Public contribution calendar';}
}catch(error){console.warn('Contribution data unavailable; preserving previous values. '+error.message);}
try{
 const since=new Date(Date.now()-365*864e5).toISOString().slice(0,10);
 const q='author:'+login+' is:pr is:public created:>='+since;
 const prs=await api('/search/issues?q='+encodeURIComponent(q)+'&sort=updated&order=desc&per_page=8');
 snapshot.spotlight=(prs.items??[]).filter(p=>p.repository_url?.startsWith('https://api.github.com/repos/')&&!p.repository_url.endsWith('/'+login+'/'+login)).slice(0,4).map(p=>({repo:p.repository_url.split('/repos/')[1],title:p.title,number:p.number,state:p.pull_request?.merged_at?'MERGED':p.state.toUpperCase(),url:p.html_url}));
}catch(error){console.warn('Public PR spotlight unavailable; retaining previous snapshot. '+error.message);}
snapshot.updated=date;
await fs.writeFile(path.join(dir,'data.json'),JSON.stringify(snapshot,null,2)+'\n');
console.log('Updated public profile snapshot');
